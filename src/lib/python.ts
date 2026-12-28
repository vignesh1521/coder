export type TestResult = {
  call: string;
  expected: string;
  actual: string | null;
  error: string | null;
  passed: boolean;
  printed_instead: boolean;
};
export type RunResult = { error: string | null; results: TestResult[]; output: string };

const LOAD_LIMIT_MS = 90_000;
const RUN_LIMIT_MS = 8_000;

type Reply =
  | { type: "ready" }
  | { type: "result"; result: RunResult }
  | { type: "failed"; message: string };

/** Owns one Python worker. Call `warmUp` early, `run` as needed, `dispose` at the end. */
export class PythonRunner {
  private worker: Worker | null = null;
  private ready: Promise<Worker> | null = null;

  warmUp(): Promise<Worker> {
    if (this.ready) return this.ready;
    const worker = new Worker("/py-worker.mjs", { type: "module" });
    this.worker = worker;
    this.ready = nextReply(worker, LOAD_LIMIT_MS, "Python took too long to load.").then((reply) => {
      if (reply.type === "failed") throw new Error(reply.message);
      return worker;
    });
    this.ready.catch(() => {
      if (this.worker === worker) this.dispose();
    });
    return this.ready;
  }

  async run(source: string, tests: string[][]): Promise<RunResult> {
    const worker = await this.warmUp();
    const reply = nextReply(
      worker,
      RUN_LIMIT_MS,
      "Your code ran for too long. Check for a loop that never ends.",
    );
    worker.postMessage({ source, tests: JSON.stringify(tests) });
    try {
      const message = await reply;
      if (message.type !== "result") {
        throw new Error(message.type === "failed" ? message.message : "Python did not respond.");
      }
      return message.result;
    } catch (e) {
      // The worker may still be stuck, so replace it.
      this.dispose();
      void this.warmUp().catch(() => {});
      throw e;
    }
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }
}

function nextReply(worker: Worker, limit: number, timeoutMessage: string): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const done = () => {
      clearTimeout(timer);
      worker.removeEventListener("message", onMessage);
      worker.removeEventListener("error", onError);
    };
    const onMessage = (e: MessageEvent<Reply>) => {
      done();
      resolve(e.data);
    };
    const onError = () => {
      done();
      reject(new Error("Python could not load. Check your internet connection."));
    };
    const timer = setTimeout(() => {
      done();
      reject(new Error(timeoutMessage));
    }, limit);
    worker.addEventListener("message", onMessage);
    worker.addEventListener("error", onError);
  });
}
