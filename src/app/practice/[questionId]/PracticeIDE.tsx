"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useEffect } from "react";
import { runCode, type ProblemType } from "@/lib/python-runner";
import type { PracticeQuestion } from "@/lib/content/practice-types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-slate-900 text-slate-400">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400 mx-auto mb-2"></div>
        <div>Loading editor...</div>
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

export default function PracticeIDE({ question }: Props) {
  const [code, setCode] = useState(question.starterCode);
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [running, setRunning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showQuestion, setShowQuestion] = useState(true);
  const [questionPosition, setQuestionPosition] = useState({ x: 0, y: 20 });
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [questionHeight, setQuestionHeight] = useState(300);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Set initial position on client side and detect mobile
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarWidth(window.innerWidth);
        setQuestionHeight(200);
      } else {
        setQuestionPosition({ x: window.innerWidth - 420, y: 20 });
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSidebarResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarWidth;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = startX - e.clientX; // Reversed: positive when dragging left
      const newWidth = startWidth + deltaX; // Dragging left increases width, right decreases width
      setSidebarWidth(Math.max(240, Math.min(768, newWidth)));
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [sidebarWidth]);

  const handleQuestionResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = questionHeight;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = e.clientY - startY;
      const newHeight = startHeight + deltaY;
      setQuestionHeight(Math.max(128, Math.min(600, newHeight)));
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [questionHeight]);

  const appendOutput = useCallback((lines: OutputLine[]) => {
    setOutput((prev) => [...prev, ...lines]);
  }, []);

  const handleRun = useCallback(async () => {
    setOutput([]);
    setRunning(true);
    const stdin = question.testCases[0]?.input ?? "";
    try {
      const result = await runCode(code, stdin, question.categoryId as ProblemType);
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
      
      // For OOP problems, show success message if no errors
      if (question.categoryId === "python" && !result.error && !result.stderr) {
        appendOutput([{ type: "result", text: "Code executed successfully (no output expected for OOP problems)" }]);
      }
    } catch (err) {
      appendOutput([
        { type: "error", text: err instanceof Error ? err.message : String(err) },
      ]);
    } finally {
      setRunning(false);
    }
  }, [code, question.testCases, question.categoryId, appendOutput]);

  const handleSubmit = useCallback(async () => {
    setOutput([]);
    setRunning(true);
    const results: OutputLine[] = [];
    let passed = 0;
    for (let i = 0; i < question.testCases.length; i++) {
      const tc = question.testCases[i];
      try {
        const result = await runCode(code, tc.input, question.categoryId as ProblemType);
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

  // Fullscreen mode
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 bg-slate-900 text-white flex flex-col z-50">
        {/* Top Toolbar */}
        <div className="flex items-center justify-between bg-slate-800 border-b border-slate-700 px-2 sm:px-4 py-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <h1 className="text-xs sm:text-sm font-medium text-slate-300 truncate">
              {isMobile ? question.title : `${question.title} - Python IDE`}
            </h1>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="rounded-md bg-slate-700 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-600"
            >
              {isMobile ? "Exit" : "Exit Fullscreen"}
            </button>
            <button
              type="button"
              onClick={() => setShowQuestion(!showQuestion)}
              className="rounded-md bg-slate-700 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-600"
            >
              {showQuestion ? "Hide" : "Show"} {isMobile ? "" : "Problem"}
            </button>
            <button
              type="button"
              onClick={handleRun}
              disabled={running}
              className="rounded-md bg-emerald-600 px-2 sm:px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1"
            >
              {running ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent"></div>
                  {!isMobile && "Running..."}
                </>
              ) : (
                <>▶ {isMobile ? "" : "Run"}</>
              )}
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={running}
              className="rounded-md bg-blue-600 px-2 sm:px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md bg-slate-700 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-600"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className={`flex-1 ${isMobile ? 'flex flex-col' : 'flex'}`}>
          {/* Code Editor */}
          <div className={`${isMobile ? 'flex-1' : 'flex-1'} flex flex-col min-w-0`}>
            <div className="bg-slate-800 border-b border-slate-700 px-2 sm:px-4 py-2">
              <span className="text-xs text-slate-400">main.py</span>
            </div>
            <div className="flex-1">
              <MonacoEditor
                height="100%"
                defaultLanguage="python"
                value={code}
                onChange={(v) => setCode(v ?? "")}
                theme="vs-dark"
                options={{
                  minimap: { enabled: !isMobile },
                  fontSize: isMobile ? 12 : 14,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  wordWrap: "on",
                  lineNumbers: "on",
                  folding: true,
                  bracketPairColorization: { enabled: true },
                  glyphMargin: !isMobile,
                  lineDecorationsWidth: isMobile ? 0 : undefined,
                  lineNumbersMinChars: isMobile ? 3 : undefined,
                }}
              />
            </div>
          </div>

          {/* Resize Handle - Between Editor and Sidebar (Desktop only) */}
          {!isMobile && (
            <div 
              className="w-1 bg-slate-600 hover:bg-slate-400 cursor-ew-resize shrink-0 transition-colors"
              onMouseDown={handleSidebarResize}
            />
          )}

          {/* Right Sidebar - Split between Question and Console */}
          <div 
            className={`bg-slate-800 flex flex-col overflow-hidden shrink-0 ${
              isMobile ? 'border-t border-slate-700' : ''
            }`}
            style={{ 
              width: isMobile ? '100%' : sidebarWidth,
              height: isMobile ? '40%' : 'auto'
            }}
          >
            
            {/* Question Panel */}
            {showQuestion && (
              <div 
                className="bg-slate-700 border-b border-slate-600 flex flex-col overflow-hidden relative"
                style={{ 
                  height: isMobile ? 'auto' : questionHeight,
                  maxHeight: isMobile ? '50%' : undefined
                }}
              >
                {/* Question Header */}
                <div className="bg-slate-600 border-b border-slate-500 px-2 sm:px-4 py-2 flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-xs sm:text-sm text-white truncate">{question.title}</h3>
                    <p className="text-xs text-slate-300 capitalize">{question.difficulty}</p>
                  </div>
                  <button
                    onClick={() => setShowQuestion(false)}
                    className="text-slate-400 hover:text-slate-200 text-lg leading-none ml-2 shrink-0"
                  >
                    ×
                  </button>
                </div>
                
                {/* Question Resize Handle (Desktop only) */}
                {!isMobile && (
                  <div 
                    className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize bg-slate-600 hover:bg-slate-400 z-10 opacity-50 hover:opacity-100 transition-opacity"
                    onMouseDown={handleQuestionResize}
                  />
                )}
                
                {/* Question Content */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden bg-white text-slate-900">
                  <div className="p-2 sm:p-4">
                    <div className="prose prose-sm max-w-none">
                      <div className="whitespace-pre-wrap text-xs sm:text-sm leading-relaxed">
                        {question.description}
                      </div>
                      
                      {question.testCases.length > 0 && (
                        <div className="mt-6 pt-4 border-t border-slate-200">
                          <h4 className="font-medium text-sm mb-3">Test Cases</h4>
                          {question.testCases.slice(0, 2).map((tc, i) => (
                            <div key={i} className="mb-3">
                              <div className="bg-slate-50 border border-slate-200 p-3 rounded">
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                  <div>
                                    <div className="font-medium text-slate-700 mb-1">Input:</div>
                                    <div className="font-mono bg-white p-2 rounded border text-slate-600 break-all">
                                      {tc.input || "(empty)"}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="font-medium text-slate-700 mb-1">Expected Output:</div>
                                    <div className="font-mono bg-white p-2 rounded border text-slate-600 break-all">
                                      {tc.expectedOutput || "(empty)"}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Console Panel */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="bg-slate-700 border-b border-slate-600 px-2 sm:px-4 py-2">
                <span className="text-xs font-medium text-slate-300">CONSOLE</span>
              </div>
              <div className="flex-1 p-2 sm:p-4 overflow-y-auto overflow-x-auto bg-slate-800">
                {output.length === 0 ? (
                  <div className="text-slate-500 text-xs sm:text-sm">
                    Run your code to see output here...
                  </div>
                ) : (
                  <div className="space-y-1">
                    {output.map((line, i) => {
                      const isFail =
                        line.type === "result" &&
                        (line.text.includes("Failed") || line.text.includes("Error"));
                      return (
                        <div
                          key={i}
                          className={`text-xs sm:text-sm font-mono break-words ${
                            line.type === "stderr"
                              ? "text-red-400"
                              : line.type === "error"
                                ? "text-red-300"
                                : line.type === "result"
                                  ? isFail
                                    ? "text-red-400"
                                    : "text-emerald-400"
                                  : "text-slate-300"
                          }`}
                        >
                          {line.text}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Normal mode - original layout
  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 p-2">
        <div className="flex items-center gap-2">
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
        
        <button
          type="button"
          onClick={() => {
            setIsFullscreen(true);
            setShowQuestion(false);
          }}
          className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200 flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
          Fullscreen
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
