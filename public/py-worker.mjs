// Runs Python in the learner's browser, off the main thread, so an endless
// loop can be stopped by terminating this worker.
import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

let run;
try {
  const [pyodide, harness] = await Promise.all([
    loadPyodide(),
    fetch("/harness.py").then((r) => {
      if (!r.ok) throw new Error("Could not load the test runner.");
      return r.text();
    }),
  ]);
  pyodide.runPython(harness);
  run = pyodide.globals.get("run");
  self.onmessage = ({ data }) => {
    try {
      self.postMessage({ type: "result", result: JSON.parse(run(data.source, data.tests)) });
    } catch (e) {
      self.postMessage({ type: "failed", message: String(e?.message ?? e) });
    }
  };
  self.postMessage({ type: "ready" });
} catch (e) {
  self.postMessage({ type: "failed", message: String(e?.message ?? e) });
}
