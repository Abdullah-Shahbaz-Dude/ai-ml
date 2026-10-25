"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useEffect } from "react";
import { runCode, type ProblemType } from "@/lib/python-runner";
import type { PracticeQuestion } from "@/lib/content/practice-types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-96 items-center justify-center bg-slate-900 text-slate-400 rounded-b-2xl">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-400 mx-auto mb-2" />
        <div className="text-xs font-mono">Initializing Monaco Python Environment...</div>
      </div>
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

type TestCaseResult = {
  index: number;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  passed?: boolean;
  error?: string;
  stderr?: string;
};

export default function PracticeIDE({ question }: Props) {
  const [code, setCode] = useState(question.starterCode);
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [running, setRunning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<"tests" | "console">("tests");
  const [selectedCaseIndex, setSelectedCaseIndex] = useState(0);
  const [testResults, setTestResults] = useState<TestCaseResult[]>(() =>
    question.testCases.map((tc, i) => ({
      index: i,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
    }))
  );
  const [isAllPassed, setIsAllPassed] = useState(false);
  const [hasRunTests, setHasRunTests] = useState(false);
  const [isAlreadySolved, setIsAlreadySolved] = useState(false);
  const [editorTheme, setEditorTheme] = useState<"vs-dark" | "vs-light">("vs-dark");

  // Check if solved on initial load
  useEffect(() => {
    try {
      const stored = localStorage.getItem("aiml_practice_completed");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.includes(question.id)) {
          setIsAlreadySolved(true);
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [question.id]);

  const appendOutput = useCallback((lines: OutputLine[]) => {
    setOutput((prev) => [...prev, ...lines]);
  }, []);

  // Run Code against Case 1 / Stdin
  const handleRun = useCallback(async () => {
    setOutput([]);
    setRunning(true);
    setActiveTab("console");
    const stdin = question.testCases[0]?.input ?? "";

    appendOutput([
      {
        type: "result",
        text: `--- Running Python with Pyodide (Test Case 1 stdin) ---`,
      },
    ]);

    try {
      const result = await runCode(
        code,
        stdin,
        question.categoryId as ProblemType
      );
      if (result.timedOut) {
        appendOutput([{ type: "error", text: "Execution timed out (15s limit)." }]);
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

      if (question.categoryId === "python" && !result.error && !result.stderr) {
        appendOutput([
          {
            type: "result",
            text: "✓ Classes compiled and executed cleanly without unhandled exceptions.",
          },
        ]);
      }
    } catch (err) {
      appendOutput([
        { type: "error", text: err instanceof Error ? err.message : String(err) },
      ]);
    } finally {
      setRunning(false);
    }
  }, [code, question.testCases, question.categoryId, appendOutput]);

  // Submit Solution against all test cases
  const handleSubmit = useCallback(async () => {
    setOutput([]);
    setRunning(true);
    setActiveTab("tests");
    setHasRunTests(true);

    const updatedResults: TestCaseResult[] = [];
    let passedCount = 0;
    const isPythonOOP = question.categoryId === "python";

    for (let i = 0; i < question.testCases.length; i++) {
      const tc = question.testCases[i];
      try {
        const result = await runCode(
          code,
          tc.input,
          question.categoryId as ProblemType
        );
        const actual = result.stdout.trim();
        const expected = tc.expectedOutput.trim();

        const ok =
          !result.error && (isPythonOOP ? true : actual === expected);

        if (ok) passedCount++;

        updatedResults.push({
          index: i,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: actual,
          passed: ok,
          error: result.error,
          stderr: result.stderr,
        });

        // Also stream to console log
        if (result.stdout) {
          result.stdout.split("\n").forEach((line) => {
            appendOutput([{ type: "stdout", text: `[Case ${i + 1}] ${line}` }]);
          });
        }
        if (result.stderr) {
          result.stderr.split("\n").forEach((line) => {
            appendOutput([{ type: "stderr", text: `[Case ${i + 1}] ${line}` }]);
          });
        }
        if (result.error) {
          appendOutput([{ type: "error", text: `[Case ${i + 1}] ${result.error}` }]);
        }
      } catch (err) {
        updatedResults.push({
          index: i,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          passed: false,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    setTestResults(updatedResults);
    const allPassed =
      question.testCases.length > 0 &&
      passedCount === question.testCases.length;

    setIsAllPassed(allPassed);

    if (allPassed) {
      setIsAlreadySolved(true);
      try {
        const stored = localStorage.getItem("aiml_practice_completed");
        const list: string[] = stored ? JSON.parse(stored) : [];
        if (!list.includes(question.id)) {
          list.push(question.id);
          localStorage.setItem("aiml_practice_completed", JSON.stringify(list));
          window.dispatchEvent(new Event("aiml_practice_completed_updated"));
        }
      } catch {
        // Ignore localStorage error
      }
    }

    setRunning(false);
  }, [code, question, appendOutput]);

  const handleReset = useCallback(() => {
    setCode(question.starterCode);
    setOutput([]);
    setHasRunTests(false);
    setIsAllPassed(false);
    setTestResults(
      question.testCases.map((tc, i) => ({
        index: i,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
      }))
    );
  }, [question.starterCode, question.testCases]);

  const activeResult = testResults[selectedCaseIndex] ?? testResults[0];

  return (
    <div
      className={`h-full flex flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-xl overflow-hidden ${
        isFullscreen ? "fixed inset-0 z-50 rounded-none border-none" : ""
      }`}
    >
      {/* IDE Top Toolbar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-2.5 gap-2">
        <div className="flex items-center gap-3">
          {/* File Name Pill */}
          <div className="flex items-center gap-2 rounded-lg bg-slate-900 border border-slate-800 px-3 py-1 text-xs font-mono text-teal-400 font-semibold">
            <svg
              className="w-3.5 h-3.5 text-teal-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>solution.py</span>
          </div>

          {/* Pyodide Runtime Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Pyodide v0.26.4 WASM</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Reset Button */}
          <button
            type="button"
            onClick={handleReset}
            disabled={running}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition disabled:opacity-50"
            title="Reset code to starter template"
          >
            Reset
          </button>

          {/* Run Code Button */}
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition disabled:opacity-50 flex items-center gap-1.5"
            title="Execute against sample test input"
          >
            {running && activeTab === "console" ? (
              <div className="animate-spin rounded-full h-3 w-3 border-2 border-slate-400 border-t-transparent" />
            ) : (
              <svg className="w-3 h-3 text-slate-300" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
            <span>Run Code</span>
          </button>

          {/* Submit Solution Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={running}
            className="rounded-lg border border-teal-500/40 bg-teal-500 hover:bg-teal-400 text-slate-950 px-3.5 py-1.5 text-xs font-bold transition shadow-sm disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            title="Run against all test cases"
          >
            {running && activeTab === "tests" ? (
              <div className="animate-spin rounded-full h-3 w-3 border-2 border-slate-950 border-t-transparent" />
            ) : (
              <svg className="w-3 h-3 text-slate-950" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              </svg>
            )}
            <span>Submit Solution</span>
          </button>

          {/* Theme Switcher Toggle */}
          <button
            type="button"
            onClick={() =>
              setEditorTheme((prev) => (prev === "vs-dark" ? "vs-light" : "vs-dark"))
            }
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white transition cursor-pointer"
            title={
              editorTheme === "vs-dark"
                ? "Switch to Light Theme"
                : "Switch to Dark Theme"
            }
            aria-label="Toggle Editor Theme"
          >
            {editorTheme === "vs-dark" ? (
              <svg
                className="w-3.5 h-3.5 text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              <svg
                className="w-3.5 h-3.5 text-slate-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white transition cursor-pointer"
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Editor Section */}
      <div className="relative flex-1 min-h-[220px]">
        <MonacoEditor
          height="100%"
          defaultLanguage="python"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          theme={editorTheme}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: "on",
            bracketPairColorization: { enabled: true },
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>

      {/* Bottom Output & Test Runner Drawer */}
      <div className="border-t border-slate-800 bg-slate-950 flex flex-col">
        {/* Tab Headers */}
        <div className="flex items-center justify-between px-4 border-b border-slate-800/80">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("tests")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "tests"
                  ? "border-teal-400 text-teal-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <span>Test Cases</span>
              <span className="rounded-full bg-slate-800 px-1.5 py-0.2 text-[10px] text-slate-300">
                {question.testCases.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("console")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "console"
                  ? "border-teal-400 text-teal-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <span>Console Logs</span>
              {output.length > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              )}
            </button>
          </div>

          {/* Solved Status Indicator */}
          {isAlreadySolved && (
            <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Solved</span>
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div className="p-4 min-h-[170px] max-h-[260px] overflow-y-auto">
          {activeTab === "tests" ? (
            <div className="space-y-3">
              {/* Passed Celebration Banner */}
              {isAllPassed && (
                <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-3 text-xs text-teal-300 flex items-center justify-between animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🎉</span>
                    <span className="font-bold text-white">
                      All {question.testCases.length} test cases passed!
                    </span>
                    <span className="text-teal-300/80">
                      Challenge solved and saved to your progress.
                    </span>
                  </div>
                </div>
              )}

              {/* Test Case Subtabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                {testResults.map((tc, idx) => {
                  const isSelected = selectedCaseIndex === idx;
                  let statusDot = "bg-slate-600";
                  if (hasRunTests && tc.passed !== undefined) {
                    statusDot = tc.passed ? "bg-emerald-400" : "bg-rose-500";
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedCaseIndex(idx)}
                      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-mono transition ${
                        isSelected
                          ? "bg-slate-800 text-white border border-slate-700 shadow-xs font-semibold"
                          : "bg-slate-900/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                      <span>Case {idx + 1}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Test Case Details */}
              {activeResult && (
                <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3 space-y-2.5 text-xs font-mono">
                  {/* Status row */}
                  {hasRunTests && activeResult.passed !== undefined && (
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                      <span className="text-slate-400">Status:</span>
                      {activeResult.passed ? (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          ✓ Passed
                        </span>
                      ) : (
                        <span className="text-rose-400 font-semibold flex items-center gap-1">
                          ✗ Failed
                        </span>
                      )}
                    </div>
                  )}

                  {/* Input */}
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                      Input (stdin)
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2 text-slate-300 overflow-x-auto whitespace-pre-wrap">
                      {activeResult.input.trim() || "(empty string)"}
                    </div>
                  </div>

                  {/* Expected Output */}
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                      Expected Output (stdout)
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2 text-emerald-400 overflow-x-auto whitespace-pre-wrap">
                      {activeResult.expectedOutput.trim() || "(no output expected)"}
                    </div>
                  </div>

                  {/* Actual Output (if run) */}
                  {hasRunTests && activeResult.actualOutput !== undefined && (
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                        Your Output (stdout)
                      </div>
                      <div
                        className={`rounded-lg p-2 overflow-x-auto whitespace-pre-wrap ${
                          activeResult.passed
                            ? "bg-slate-950 text-emerald-300 border border-emerald-500/30"
                            : "bg-slate-950 text-rose-300 border border-rose-500/30"
                        }`}
                      >
                        {activeResult.actualOutput || "(empty output)"}
                      </div>
                    </div>
                  )}

                  {/* Error if present */}
                  {activeResult.error && (
                    <div>
                      <div className="text-[10px] uppercase font-bold text-rose-400 tracking-wider mb-1">
                        Execution Error
                      </div>
                      <div className="rounded-lg bg-rose-950/40 border border-rose-800/40 p-2 text-rose-300 whitespace-pre-wrap">
                        {activeResult.error}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Console Output */
            <div className="font-mono text-xs space-y-1">
              {output.length === 0 ? (
                <div className="text-slate-500 py-4 text-center">
                  Click &ldquo;Run Code&rdquo; or &ldquo;Submit Solution&rdquo; to execute your Python script.
                </div>
              ) : (
                output.map((line, idx) => {
                  let color = "text-slate-300";
                  if (line.type === "stderr") color = "text-amber-400";
                  if (line.type === "error") color = "text-rose-400 font-semibold";
                  if (line.type === "result") color = "text-teal-400 font-semibold";

                  return (
                    <div key={idx} className={`${color} whitespace-pre-wrap break-all`}>
                      {line.text}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
