"use client";

import React, { useState } from "react";
import { Play, Trash2, Terminal, AlertCircle, CheckCircle, Clock, Cpu } from "lucide-react";
import { Button } from "./ui/button";
import { ExecutionResult } from "@/types";

interface ConsolePanelProps {
  onRun: (stdin: string) => void;
  isRunning: boolean;
  result: ExecutionResult | null;
  onClear: () => void;
  disabled?: boolean;
  disabledReason?: string;
  sampleTestCase?: { input: string; expectedOutput: string };
  sampleMatch?: {
    type: "success" | "error";
    title: string;
    message: string;
    expected: string;
    actual: string;
  } | null;
  activeTab?: "input" | "output";
  onTabChange?: (tab: "input" | "output") => void;
  customInput?: string;
  onCustomInputChange?: (val: string) => void;
}

export function ConsolePanel({
  onRun,
  isRunning,
  result,
  onClear,
  disabled = false,
  disabledReason,
  sampleTestCase,
  sampleMatch,
  activeTab: externalActiveTab,
  onTabChange,
  customInput: externalCustomInput,
  onCustomInputChange,
}: ConsolePanelProps) {
  const [internalActiveTab, setInternalActiveTab] = useState<"input" | "output">("output");
  const [internalCustomInput, setInternalCustomInput] = useState<string>("");

  const currentTab = externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;
  const setTab = onTabChange || setInternalActiveTab;

  const currentInput = externalCustomInput !== undefined ? externalCustomInput : internalCustomInput;
  const setInput = onCustomInputChange || setInternalCustomInput;

  const handleRunClick = () => {
    if (disabled) return;
    setTab("output");
    // If user provided custom stdin, use it; otherwise automatically supply sample input!
    const effectiveInput = currentInput && currentInput.trim().length > 0
      ? currentInput
      : (sampleTestCase?.input || "");
    onRun(effectiveInput);
  };

  const getStatusBadge = () => {
    if (isRunning) {
      return (
        <span className="flex items-center gap-1.5 text-xs text-[#ffd700] bg-[#c5a059]/15 px-2.5 py-0.5 rounded border border-[#ffd700]/40 animate-pulse font-cinzel font-bold">
          <Clock className="w-3.5 h-3.5 animate-spin" /> Compiling &amp; Executing...
        </span>
      );
    }
    if (!result) {
      return (
        <span className="text-xs text-slate-400 font-mono">Idle - Ready to execute</span>
      );
    }

    switch (result.status) {
      case "success":
        return (
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded border border-emerald-500/40 font-mono">
            <CheckCircle className="w-3.5 h-3.5" /> Completed (Exit 0)
          </span>
        );
      case "compilation_error":
        return (
          <span className="flex items-center gap-1.5 text-xs text-rose-300 bg-rose-950/60 px-2.5 py-0.5 rounded border border-rose-600/50 font-mono">
            <AlertCircle className="w-3.5 h-3.5" /> Compilation Error
          </span>
        );
      case "runtime_error":
        return (
          <span className="flex items-center gap-1.5 text-xs text-orange-300 bg-orange-950/60 px-2.5 py-0.5 rounded border border-orange-600/50 font-mono">
            <AlertCircle className="w-3.5 h-3.5" /> Runtime Error (Exit {result.exitCode})
          </span>
        );
      case "timed_out":
        return (
          <span className="flex items-center gap-1.5 text-xs text-rose-300 bg-rose-950/60 px-2.5 py-0.5 rounded border border-rose-600/50 font-mono">
            <Clock className="w-3.5 h-3.5" /> Execution Timed Out
          </span>
        );
      case "provider_unavailable":
        return (
          <span className="flex items-center gap-1.5 text-xs text-amber-300 bg-amber-950/60 px-2.5 py-0.5 rounded border border-amber-600/50 font-mono">
            <AlertCircle className="w-3.5 h-3.5" /> Provider Unavailable / Rate Limited
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#06070a] border border-[#c5a059]/30 rounded-xl overflow-hidden shadow-2xl">
      {/* Console Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#0c0e15] border-b border-[#c5a059]/30">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#ffd700]" />
          <div className="flex rounded-lg bg-[#06070a] p-0.5 border border-[#c5a059]/30">
            <button
              type="button"
              onClick={() => setTab("output")}
              className={`px-3 py-1 text-xs font-cinzel font-bold tracking-wider rounded-md transition-all ${
                currentTab === "output"
                  ? "bg-[#131722] text-[#ffd700] shadow-sm border border-[#c5a059]/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Program Output
            </button>
            <button
              type="button"
              onClick={() => setTab("input")}
              className={`px-3 py-1 text-xs font-cinzel font-bold tracking-wider rounded-md transition-all ${
                currentTab === "input"
                  ? "bg-[#131722] text-[#ffd700] shadow-sm border border-[#c5a059]/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Custom Stdin
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {getStatusBadge()}

          {result?.executionTimeMs !== undefined && (
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline-flex items-center gap-1">
              <Cpu className="w-3 h-3 text-[#ffd700]" />
              {result.executionTimeMs}ms
            </span>
          )}

          <Button
            type="button"
            variant="cyan"
            size="sm"
            onClick={handleRunClick}
            disabled={isRunning || disabled}
            title={disabled ? (disabledReason || "Run is disabled by administrator") : "Run Code"}
            className={`shadow-[#ffd700]/20 ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <Play className="w-3.5 h-3.5 mr-1.5 fill-current" /> {disabled ? "Run Disabled" : "Run Code"}
          </Button>

          <button
            type="button"
            onClick={onClear}
            title="Clear Console"
            className="p-1 rounded text-slate-400 hover:text-[#ffd700] hover:bg-[#c5a059]/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-3 font-mono text-xs overflow-auto bg-[#06070a]/90">
        {currentTab === "input" ? (
          <div className="h-full flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[#e7ca7a] text-[11px] font-cinzel font-bold">
                Enter custom standard input (stdin) to pass to your program:
              </label>
              {sampleTestCase?.input && (
                <button
                  type="button"
                  onClick={() => setInput(sampleTestCase.input)}
                  className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono underline"
                >
                  Use Sample Input ({sampleTestCase.input.length > 20 ? sampleTestCase.input.substring(0, 20) + "..." : sampleTestCase.input})
                </button>
              )}
            </div>
            <textarea
              value={currentInput}
              onChange={(e) => setInput(e.target.value)}
              placeholder={sampleTestCase?.input ? `Sample test case input: ${sampleTestCase.input}` : "e.g. 2\n5\n1 -2 3 -1 2"}
              className="flex-1 w-full bg-[#0c0e15] border border-[#c5a059]/40 rounded-lg p-3 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-[#ffd700] font-mono resize-none leading-relaxed"
            />
          </div>
        ) : (
          <div className="h-full">
            {isRunning ? (
              <div className="h-full flex items-center justify-center text-slate-400 gap-2 font-cinzel">
                <Clock className="w-4 h-4 animate-spin text-[#ffd700]" />
                <span>Executing code via OnlineCompiler engine...</span>
              </div>
            ) : result ? (
              <div className="space-y-3">
                {/* Sample Test Case Match Banner */}
                {sampleMatch && (
                  <div
                    className={`p-3 rounded-xl border text-xs flex flex-col gap-1.5 font-mono shadow-md ${
                      sampleMatch.type === "success"
                        ? "bg-emerald-950/60 border-emerald-500/60 text-emerald-200"
                        : "bg-rose-950/60 border-rose-500/60 text-rose-200"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <div className="flex items-center gap-2">
                        {sampleMatch.type === "success" ? (
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-400" />
                        )}
                        <span className="font-cinzel tracking-wider text-xs uppercase">
                          {sampleMatch.title}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          sampleMatch.type === "success"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                        }`}
                      >
                        {sampleMatch.type === "success" ? "OUTPUT MATCH" : "OUTPUT NOT MATCH"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1 text-[11px] pt-1.5 border-t border-slate-800">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase">Expected Output:</span>
                        <pre className="bg-[#0c0e15] p-1.5 rounded text-emerald-400 whitespace-pre-wrap mt-0.5">
                          {sampleMatch.expected || "[Empty]"}
                        </pre>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase">Your Program Output:</span>
                        <pre
                          className={`p-1.5 rounded whitespace-pre-wrap mt-0.5 ${
                            sampleMatch.type === "success"
                              ? "bg-[#0c0e15] text-emerald-300"
                              : "bg-[#0c0e15] text-rose-300"
                          }`}
                        >
                          {sampleMatch.actual || "[Empty / Error]"}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {result.compileOutput && (
                  <div>
                    <span className="text-amber-300 font-bold block mb-1 font-mono">Compiler Output:</span>
                    <pre className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-700/50 text-amber-200 whitespace-pre-wrap">
                      {result.compileOutput}
                    </pre>
                  </div>
                )}

                {result.stderr && (
                  <div>
                    <span className="text-rose-400 font-bold block mb-1 font-mono">Standard Error / Stack Trace:</span>
                    <pre className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-700/50 text-rose-300 whitespace-pre-wrap">
                      {result.stderr}
                    </pre>
                    {result.stderr.includes("NoSuchElementException") && (
                      <div className="mt-2.5 p-3 rounded-lg bg-amber-950/40 border border-amber-500/50 text-amber-200 text-xs font-sans flex items-start gap-2.5 shadow-md">
                        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-semibold text-amber-300">
                            Input Error (java.util.NoSuchElementException)
                          </p>
                          <p className="text-slate-300 leading-relaxed text-[11px]">
                            Your code called <code className="bg-black/50 text-amber-300 px-1 py-0.5 rounded font-mono">Scanner.nextInt()</code> or <code className="bg-black/50 text-amber-300 px-1 py-0.5 rounded font-mono">sc.next()</code>, but no input was provided in standard input (STDIN).
                          </p>
                          <p className="text-slate-300 leading-relaxed text-[11px]">
                            1. Click the <strong className="text-[#ffd700]">Custom Stdin</strong> tab above and supply your test input numbers.
                          </p>
                          <p className="text-slate-300 leading-relaxed text-[11px]">
                            2. Do <strong className="text-rose-400">NOT</strong> use prompts like <code className="bg-black/50 text-rose-300 px-1 py-0.5 rounded font-mono">System.out.print(&quot;Enter the number : &quot;)</code> in competitive programming — read directly from <code className="bg-black/50 text-emerald-300 px-1 py-0.5 rounded font-mono">sc.nextInt()</code>.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {result.stdout ? (
                  <div>
                    <span className="text-[#ffd700] font-bold block mb-1 font-mono">Standard Output:</span>
                    <pre className="p-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/30 text-slate-100 whitespace-pre-wrap">
                      {result.stdout}
                    </pre>
                  </div>
                ) : !result.stderr && !result.compileOutput ? (
                  <div className="text-slate-500 italic">Program finished with no output.</div>
                ) : null}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-1.5 select-none font-sans">
                <Terminal className="w-8 h-8 stroke-1 text-[#c5a059]/60" />
                <p>Run your code to examine output or compilation logs.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
