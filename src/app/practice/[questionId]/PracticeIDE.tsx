"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { runCode } from "@/lib/pyodide-runner";
import type { PracticeQuestion } from "@/lib/content/practice-types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500">
      Loading editor...
    </div>
  ),
});

type Props = {
  question: PracticeQuestion;
};

type OutputLine = {
  type: "stdout" | "stderr" | "error" | "result";
  text: string;
};

export default function PracticeIDE({ question }: Props) {
  const [code, setCode] = useState(question.starterCode);
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [running, setRunning] = useState(false);

  const appendOutput = useCallback((lines: OutputLine[]) => {
    setOutput((prev) => [...prev, ...lines]);
  }, []);

  const handleRun = useCallback(async () => {
    setOutput([]);
    setRunning(true);
    const stdin = question.testCases[0]?.input ?? "";
    try {
      const result = await runCode(code, stdin);
      if (result.timedOut) {
        appendOutput([{ type: "error", text: "Execution timed out." }]);
      } else if (result.error) {
        appendOutput([{ type: "error", text: result.error }]);
      }
      if (result.stdout) {
        result.stdout.split("\n").forEach((line) => {
          appendOutput([{ type: "stdout", text: line }]);
        });
      }
      if (result.stderr) {
        result.stderr.split("\n").forEach((line) => {
          appendOutput([{ type: "stderr", text: line }]);
        });
      }
    } catch (err) {
      appendOutput([
        { type: "error", text: err instanceof Error ? err.message : String(err) },
      ]);
    } finally {
      setRunning(false);
    }
  }, [code, question.testCases, appendOutput]);

  const handleSubmit = useCallback(async () => {
    setOutput([]);
    setRunning(true);
    const results: OutputLine[] = [];
    let passed = 0;
    for (let i = 0; i < question.testCases.length; i++) {
      const tc = question.testCases[i];
      try {
        const result = await runCode(code, tc.input);
        const actual = result.stdout.trim();
        const expected = tc.expectedOutput.trim();
        const ok = actual === expected;
        if (ok) {
          passed++;
          results.push({ type: "result", text: `Test ${i + 1}: Passed` });
        } else {
          results.push({
            type: "result",
            text: `Test ${i + 1}: Failed — expected "${expected}", got "${actual}"`,
          });
        }
        if (result.stderr) {
          result.stderr.split("\n").forEach((line) => {
            results.push({ type: "stderr", text: line });
          });
        }
        if (result.error) {
          results.push({ type: "error", text: result.error });
        }
      } catch (err) {
        results.push({
          type: "result",
          text: `Test ${i + 1}: Error — ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    }
    results.push({
      type: "result",
      text: `--- ${passed}/${question.testCases.length} passed ---`,
    });
    setOutput(results);
    setRunning(false);
  }, [code, question.testCases]);

  const handleReset = useCallback(() => {
    setCode(question.starterCode);
    setOutput([]);
  }, [question.starterCode]);

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 p-2">
        <button
          type="button"
          onClick={handleRun}
          disabled={running}
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
        >
          Run
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={running}
          className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50"
        >
          Submit
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
        >
          Reset
        </button>
      </div>
      <div className="min-h-[240px] flex-1">
        <MonacoEditor
          height="240px"
          defaultLanguage="python"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
          }}
        />
      </div>
      <div className="border-t border-slate-200 bg-slate-50 p-3">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Output
        </p>
        <div className="max-h-48 overflow-auto rounded border border-slate-200 bg-slate-900 p-2 font-mono text-xs text-slate-100">
          {output.length === 0 ? (
            <span className="text-slate-500">Run or submit to see output.</span>
          ) : (
            output.map((line, i) => {
              const isFail =
                line.type === "result" &&
                (line.text.includes("Failed") || line.text.includes("Error"));
              return (
                <div
                  key={i}
                  className={
                    line.type === "stderr"
                      ? "text-red-400"
                      : line.type === "error"
                        ? "text-red-300"
                        : line.type === "result"
                          ? isFail
                            ? "text-red-400"
                            : "text-emerald-300"
                          : ""
                  }
                >
                  {line.text}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
