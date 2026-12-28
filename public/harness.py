"""Runs a learner's code against a question's tests. Used by py-worker.mjs and tests/."""
import contextlib
import io
import json
import traceback

MAX_OUTPUT = 10_000


def _explain(error):
    """Error text with only the learner's own lines in the traceback."""
    if isinstance(error, SyntaxError):
        return "".join(traceback.format_exception_only(error)).strip()
    frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename == "your_code.py"]
    where = f"Line {frames[-1].lineno}: " if frames else ""
    return where + "".join(traceback.format_exception_only(error)).strip()


def _same(actual, expected):
    # In Python True == 1, but a learner should return the right kind of value.
    if isinstance(actual, bool) != isinstance(expected, bool):
        return False
    return actual == expected


def run(source, tests_json):
    output = io.StringIO()
    results = []
    error = None
    namespace = {"__name__": "__main__"}
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        try:
            exec(compile(source, "your_code.py", "exec"), namespace)
        except (Exception, SystemExit) as e:
            error = _explain(e)
        else:
            for call, expected in json.loads(tests_json):
                result = {"call": call, "expected": expected, "actual": None, "error": None, "passed": False,
                          "printed_instead": False}
                before = output.tell()
                try:
                    actual = eval(call, namespace)
                    result["actual"] = repr(actual)[:500]
                    result["passed"] = bool(_same(actual, eval(expected, {})))
                    # The usual beginner mix-up: print the answer, return nothing.
                    result["printed_instead"] = (
                        not result["passed"] and actual is None and output.tell() > before
                    )
                except (Exception, SystemExit) as e:
                    result["error"] = _explain(e)
                results.append(result)
    return json.dumps({"error": error, "results": results, "output": output.getvalue()[:MAX_OUTPUT]})
