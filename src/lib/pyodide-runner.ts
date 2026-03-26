/**
 * Client-side Python execution via Pyodide (browser only).
 * Load Pyodide from CDN, then run code with optional stdin and capture stdout/stderr.
 */

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
const DEFAULT_TIMEOUT_MS = 10_000;

export type RunResult = {
  stdout: string;
  stderr: string;
  error?: string;
  timedOut?: boolean;
};

type PyodideInstance = {
  setStdin: (handler: unknown) => void;
  setStdout: (opts: { batched: (s: string) => void }) => void;
  setStderr: (opts: { batched: (s: string) => void }) => void;
  runPythonAsync: (code: string) => Promise<void>;
};

let pyodidePromise: Promise<PyodideInstance> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === "undefined") {
      reject(new Error("Pyodide runs only in the browser"));
      return;
    }
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

type GlobalWithPyodide = { loadPyodide?: (opts?: object) => Promise<PyodideInstance> };

function getLoadPyodide(): (opts?: { stdout?: (s: string) => void; stderr?: (s: string) => void }) => Promise<PyodideInstance> {
  const g = (typeof globalThis !== "undefined" ? globalThis : window) as unknown as GlobalWithPyodide;
  if (!g.loadPyodide) throw new Error("Pyodide not loaded. Load the script first.");
  return g.loadPyodide;
}

export async function getPyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    try {
      await loadScript(PYODIDE_CDN);
      const loadPyodide = getLoadPyodide();
      const pyodide = await loadPyodide();
      return pyodide as PyodideInstance;
    } catch (error) {
      // Reset promise on error so we can retry
      pyodidePromise = null;
      throw error;
    }
  })();
  return pyodidePromise;
}

/**
 * Stdin handler that feeds lines from a string (e.g. test input).
 * Each call to stdin() returns the next line; lines should include newline for input().
 */
function createStdinHandler(stdinStr: string): { stdin: () => string | undefined; isatty: boolean } {
  const lines = stdinStr.split("\n");
  let index = 0;
  return {
    stdin() {
      if (index >= lines.length) return undefined;
      const line = lines[index++];
      return line.includes("\n") ? line : line + "\n";
    },
    isatty: false,
  };
}

export async function runCode(
  code: string,
  stdin = "",
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<RunResult> {
  try {
    const pyodide = await getPyodide();

    let stdout = "";
    let stderr = "";

    pyodide.setStdout({ batched: (s: string) => { stdout += s + "\n"; } });
    pyodide.setStderr({ batched: (s: string) => { stderr += s + "\n"; } });
    pyodide.setStdin(createStdinHandler(stdin));

    const run = () => pyodide.runPythonAsync(code);

    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Execution timed out")), timeoutMs);
    });

    try {
      await Promise.race([run(), timeout]);
      return { stdout: stdout.trimEnd(), stderr: stderr.trimEnd() };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isTimeout = message.includes("timed out");
      return {
        stdout: stdout.trimEnd(),
        stderr: stderr.trimEnd(),
        error: message,
        timedOut: isTimeout,
      };
    }
  } catch (err) {
    // Handle Pyodide loading errors
    const message = err instanceof Error ? err.message : String(err);
    return {
      stdout: "",
      stderr: "",
      error: `Failed to initialize Python environment: ${message}`,
      timedOut: false,
    };
  }
}
