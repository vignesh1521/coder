"use client";

import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import CodeMirror from "@uiw/react-codemirror";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SignedIn } from "@/components/auth";
import { topicColor, TopicTile } from "@/components/topic";
import { loadProgress, MAX_CODE_LENGTH, saveProgress, type Progress } from "@/lib/progress";
import { PythonRunner, type RunResult } from "@/lib/python";
import type { Question } from "@/lib/questions";

const extensions = [python(), indentUnit.of("    ")];
type Props = { question: Question; nextId?: string };

export function Practice(props: Props) {
  return (
    <SignedIn>{(user) => <Loader key={user.uid} uid={user.uid} {...props} />}</SignedIn>
  );
}

/** Fetches saved work first, so the editor never overwrites it with starter code. */
function Loader({ uid, ...props }: Props & { uid: string }) {
  const [saved, setSaved] = useState<Progress | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const id = props.question.id;

  useEffect(() => {
    let current = true;
    loadProgress(uid, id).then(
      (p) => current && setSaved(p),
      () => current && setFailed(true),
    );
    return () => { current = false; };
  }, [uid, id]);

  if (failed) {
    return (
      <main className="home">
        <p className="message bad" role="alert">
          This question couldn&apos;t load your saved work. Check your connection and refresh the page.
        </p>
      </main>
    );
  }
  if (saved === undefined) return <p className="loading" role="status">Opening question…</p>;
  return <Workspace uid={uid} saved={saved} {...props} />;
}

function Workspace({ uid, saved, question, nextId }: Props & { uid: string; saved: Progress | null }) {
  const [code, setCode] = useState(saved?.code ?? question.starter);
  const [status, setStatus] = useState<Progress["status"]>(saved?.status ?? "started");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [problem, setProblem] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  const runner = useRef<PythonRunner | null>(null);

  const save = useCallback(
    (code: string, status: Progress["status"]) => {
      if (code.length > MAX_CODE_LENGTH) return setSaveFailed(true);
      saveProgress(uid, question.id, { code, status }).then(
        () => setSaveFailed(false),
        () => setSaveFailed(true),
      );
    },
    [uid, question.id],
  );

  // Opening a question puts it at the top of the recent list.
  const opening = useRef({ code, status });
  useEffect(() => save(opening.current.code, opening.current.status), [save]);

  // Save edits shortly after typing stops.
  const lastSaved = useRef(code);
  useEffect(() => {
    if (code === lastSaved.current) return;
    const timer = setTimeout(() => {
      lastSaved.current = code;
      save(code, status);
    }, 1500);
    return () => clearTimeout(timer);
  }, [code, status, save]);

  // Leaving before that timer fires must not lose the last edits.
  const latest = useRef({ code, status });
  useEffect(() => { latest.current = { code, status }; }, [code, status]);
  useEffect(() => () => {
    const { code, status } = latest.current;
    if (code !== lastSaved.current) save(code, status);
  }, [save]);

  useEffect(() => {
    const python = new PythonRunner();
    runner.current = python;
    python.warmUp().catch(() => {}); // A failure is reported when the learner presses Run.
    return () => python.dispose();
  }, []);

  async function run() {
    if (!runner.current || running) return;
    setRunning(true);
    setProblem("");
    setResult(null);
    lastSaved.current = code;
    let newStatus = status;
    try {
      const outcome = await runner.current.run(code, question.tests);
      setResult(outcome);
      if (!outcome.error && outcome.results.every((r) => r.passed)) newStatus = "solved";
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "Python could not run your code.");
    }
    setStatus(newStatus);
    save(code, newStatus);
    setRunning(false);
  }

  const passed = result?.results.filter((r) => r.passed).length ?? 0;
  const allPassed = Boolean(result && !result.error && passed === result.results.length);

  return (
    <main className="practice" style={topicColor(question.topic)}>
      <section className="brief">
        <Link href="/">All questions</Link>
        <p className="label"><TopicTile topic={question.topic} />{question.topic}{status === "solved" && <em>Solved</em>}</p>
        <h1>{question.title}</h1>
        <p className="prompt">{question.prompt}</p>
        <h2>Example</h2>
        <pre><code>{question.tests[0][0]}{"\n"}→ {question.tests[0][1]}</code></pre>
        <details>
          <summary>Show a hint</summary>
          <p>{question.hint}</p>
        </details>
      </section>

      <section className="work">
        <div className="editor">
          <CodeMirror value={code} onChange={setCode} theme="dark" height="320px"
            extensions={extensions} aria-label="Your Python code" />
        </div>
        <div className="actions">
          <button className="primary" onClick={run} disabled={running}>
            {running ? "Running…" : "Run code"}
          </button>
          <button disabled={running} onClick={() => { setCode(question.starter); setResult(null); setProblem(""); }}>
            Start over
          </button>
          {nextId && <Link className={allPassed ? "button" : ""} href={`/questions/${nextId}`}>Next question</Link>}
        </div>
        {saveFailed && <p className="message bad" role="alert">Your latest changes aren&apos;t saved. Check your connection.</p>}

        <div aria-live="polite">
          {running && <p>Running your code. The first run can take a few seconds while Python loads.</p>}
          {problem && <p className="message bad">{problem}</p>}
          {result?.error && <pre className="message bad">{result.error}</pre>}
          {result && !result.error && (
            <>
              <p className={`message ${allPassed ? "good" : "bad"}`}>
                {allPassed ? "All tests passed. Well done!" : `${passed} of ${result.results.length} tests passed.`}
              </p>
              {result.results.some((r) => r.printed_instead) && (
                <p className="message tip">
                  <strong>Tip:</strong> your function printed a value but didn&apos;t return one. Use{" "}
                  <code>return</code> instead of <code>print</code>.
                </p>
              )}
              <ul className="results">
                {result.results.map((r) => (
                  <li key={r.call} className={r.passed ? "pass" : "fail"}>
                    <strong>{r.passed ? "Passed" : "Failed"}</strong>
                    <code>{r.call}</code>
                    {!r.passed && (
                      <span>
                        Expected <code>{r.expected}</code>{" "}
                        {r.error ? <>but got an error: <code>{r.error}</code></> : <>but got <code>{r.actual}</code></>}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
          {result?.output && (<><h2>Printed output</h2><pre className="output">{result.output}</pre></>)}
        </div>
      </section>
    </main>
  );
}
