/**
 * Enhanced Python execution with dual environment support:
 * 1. Math/ML problems: Full I/O with numpy, math libraries
 * 2. OOP problems: Statement-only execution (no output expected)
 */

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
const DEFAULT_TIMEOUT_MS = 15_000;

export type RunResult = {
  stdout: string;
  stderr: string;
  error?: string;
  timedOut?: boolean;
};

export type ProblemType = "math-for-ai" | "machine-learning" | "deep-learning" | "python";

type PyodideInstance = {
  setStdin: (handler: unknown) => void;
  setStdout: (opts: { batched: (s: string) => void }) => void;
  setStderr: (opts: { batched: (s: string) => void }) => void;
  runPythonAsync: (code: string) => Promise<void>;
  loadPackage: (packages: string[]) => Promise<void>;
};

let pyodidePromise: Promise<PyodideInstance> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === "undefined") {
      reject(new Error("Python runs only in the browser"));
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

type GlobalWithPyodide = { 
  loadPyodide?: (opts?: object) => Promise<PyodideInstance> 
};

function getLoadPyodide(): (opts?: object) => Promise<PyodideInstance> {
  const g = (typeof globalThis !== "undefined" ? globalThis : window) as unknown as GlobalWithPyodide;
  if (!g.loadPyodide) throw new Error("Pyodide not loaded. Load the script first.");
  return g.loadPyodide;
}

async function getPyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;
  
  pyodidePromise = (async () => {
    try {
      await loadScript(PYODIDE_CDN);
      const loadPyodide = getLoadPyodide();
      const pyodide = await loadPyodide();
      
      // Load common packages for math/ML problems
      await pyodide.loadPackage(["numpy", "scipy"]);
      
      return pyodide as PyodideInstance;
    } catch (error) {
      pyodidePromise = null;
      throw error;
    }
  })();
  
  return pyodidePromise;
}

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

function isProblemWithOutput(categoryId: string): boolean {
  return ["math-for-ai", "machine-learning", "deep-learning"].includes(categoryId);
}

export async function runCode(
  code: string,
  stdin = "",
  categoryId: ProblemType = "python",
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<RunResult> {
  try {
    const pyodide = await getPyodide();
    
    let stdout = "";
    let stderr = "";

    pyodide.setStdout({ batched: (s: string) => { stdout += s + "\n"; } });
    pyodide.setStderr({ batched: (s: string) => { stderr += s + "\n"; } });
    pyodide.setStdin(createStdinHandler(stdin));

    const run = async () => {
      // For OOP problems, we wrap the code to catch any potential output
      if (!isProblemWithOutput(categoryId)) {
        const wrappedCode = `
import sys
from io import StringIO

# Capture any accidental output
old_stdout = sys.stdout
sys.stdout = StringIO()

try:
${code.split('\n').map(line => '    ' + line).join('\n')}
    
    # For OOP problems, we expect no output
    captured = sys.stdout.getvalue()
    if captured.strip():
        print(f"Warning: Unexpected output detected: {captured.strip()}", file=sys.stderr)
finally:
    sys.stdout = old_stdout
`;
        await pyodide.runPythonAsync(wrappedCode);
      } else {
        // For math/ML problems, run code normally with I/O
        await pyodide.runPythonAsync(code);
      }
    };

    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Execution timed out")), timeoutMs);
    });

    await Promise.race([run(), timeout]);
    
    return { 
      stdout: stdout.trimEnd(), 
      stderr: stderr.trimEnd() 
    };
    
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const isTimeout = message.includes("timed out");
    
    return {
      stdout: "",
      stderr: "",
      error: isTimeout ? "Code execution timed out" : `Python error: ${message}`,
      timedOut: isTimeout,
    };
  }
}

// runCode is already exported above
