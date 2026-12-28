"""Run with: python3 -m unittest discover tests"""
import inspect
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / "public"), str(ROOT / "tests")]
import harness  # noqa: E402
import solutions  # noqa: E402

QUESTIONS = json.loads((ROOT / "src/lib/questions.json").read_text())


def run(source, question):
    return json.loads(harness.run(source, json.dumps(question["tests"])))


class Questions(unittest.TestCase):
    def test_ids_are_unique(self):
        names = [q["fn"] for q in QUESTIONS]
        self.assertEqual(len(names), len(set(names)))

    def test_solutions_pass_and_starters_fail(self):
        for q in QUESTIONS:
            with self.subTest(q["fn"]):
                solved = run(inspect.getsource(getattr(solutions, q["fn"])), q)
                self.assertIsNone(solved["error"])
                self.assertTrue(all(r["passed"] for r in solved["results"]), solved)
                starter = run(f"def {q['fn']}({q['params']}):\n    pass\n", q)
                self.assertFalse(any(r["passed"] for r in starter["results"]))


class Harness(unittest.TestCase):
    Q = {"tests": [["f(1)", "True"]]}

    def test_syntax_error(self):
        self.assertIn("SyntaxError", run("def f(:", self.Q)["error"])

    def test_runtime_error_names_line(self):
        self.assertIn("Line 2: ZeroDivisionError", run("def f(n):\n    return n / 0", self.Q)["results"][0]["error"])

    def test_one_is_not_true(self):
        self.assertFalse(run("def f(n): return 1", self.Q)["results"][0]["passed"])

    def test_print_is_captured(self):
        self.assertEqual(run("print('hey')\ndef f(n): return True", self.Q)["output"], "hey\n")

    def test_tip_only_when_printing_instead_of_returning(self):
        def tip(source):
            return run(source, self.Q)["results"][0]["printed_instead"]

        self.assertTrue(tip("def f(n): print(True)"))
        self.assertFalse(tip("def f(n): pass"))
        self.assertFalse(tip("print('hi')\ndef f(n): pass"))
        self.assertFalse(tip("def f(n):\n    print(n)\n    return False"))
        self.assertFalse(tip("def f(n):\n    print(n)\n    return True"))


if __name__ == "__main__":
    unittest.main()
