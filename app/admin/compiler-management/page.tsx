"use client";

import React, { useEffect, useState } from "react";
import {
  Cpu,
  Save,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Clock,
  Loader2,
  Zap,
  Sparkles,
  HelpCircle,
  ExternalLink,
  Code2,
  ShieldCheck,
  Terminal,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";
import { CompilerConfig } from "@/types";

export default function CompilerManagementPage() {
  const [config, setConfig] = useState<CompilerConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Live Diagnostic Testing state
  const [testResult, setTestResult] = useState<{
    lang: string;
    output: string;
    time: number;
    exitCode: number;
    status: string;
  } | null>(null);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [customStdin, setCustomStdin] = useState<string>("5 10");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config?.compiler) {
          setConfig(data.config.compiler);
        }
      })
      .catch((e) => console.error("Failed to load compiler config:", e))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    if (!config) return;
    setIsSaving(true);
    setSaveSuccess(null);
    try {
      // 1. Update compiler configuration
      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "compiler",
          data: config,
          reason: `Admin updated compiler settings (Concurrency: ${config.maxConcurrency}, Timeout: ${config.executionTimeoutMs}ms)`,
        }),
      });

      // 2. Synchronize compiler feature switches
      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "features",
          data: {
            cppCompiler: config.cppEnabled,
            javaCompiler: config.javaEnabled,
          },
          reason: "Auto-synced compiler language feature flags with compiler settings",
        }),
      });

      setSaveSuccess("OnlineCompiler.io configuration successfully saved and synchronized!");
      setTimeout(() => setSaveSuccess(null), 3500);
    } catch (e: any) {
      modalAlert(e.message || "Failed to save compiler settings.", "Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const runTestExecution = async (lang: "cpp" | "java") => {
    setIsTesting(true);
    setTestResult(null);

    const testCode =
      lang === "cpp"
        ? `#include <iostream>\nusing namespace std;\nint main() {\n    int a = 0, b = 0;\n    if (cin >> a >> b) {\n        cout << "ONLINECOMPILER C++ (GCC 15) OK: Sum=" << (a + b) << endl;\n    } else {\n        cout << "ONLINECOMPILER C++ (GCC 15) ACTIVE: Ready" << endl;\n    }\n    return 0;\n}`
        : `import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextInt()) {\n            int a = sc.nextInt();\n            int b = sc.hasNextInt() ? sc.nextInt() : 0;\n            System.out.println("ONLINECOMPILER JAVA (OPENJDK 25) OK: Sum=" + (a + b));\n        } else {\n            System.out.println("ONLINECOMPILER JAVA (OPENJDK 25) ACTIVE: Ready");\n        }\n    }\n}`;

    try {
      const res = await fetch("/api/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: "ADMIN-DIAGNOSTIC",
          language: lang,
          sourceCode: testCode,
          stdin: customStdin,
          isFinalEvaluation: true,
        }),
      });

      const data = await res.json();
      if (data.result) {
        setTestResult({
          lang: lang.toUpperCase(),
          output: data.result.stdout || data.result.stderr || "(No terminal output)",
          time: data.result.executionTimeMs || 0,
          exitCode: data.result.exitCode ?? 0,
          status: data.result.status || "success",
        });
      } else {
        throw new Error(data.error || "Compilation provider returned no result");
      }
    } catch (e: any) {
      modalAlert("Diagnostic execution failed: " + e.message, "Diagnostic Failed", "error");
    } finally {
      setIsTesting(false);
    }
  };

  if (isLoading || !config) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#c5a059]/30 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#ffd700] font-cinzel tracking-wider flex items-center gap-2.5">
            <Cpu className="w-6 h-6 text-[#ffd700]" />
            <span>OnlineCompiler.io Usage &amp; Engine</span>
          </h1>
          <p className="text-xs text-slate-300 font-sans mt-1">
            Supervise the Piston remote execution engine, C++ (GCC 15) and Java (OpenJDK 25) sandboxes, concurrency limits, and live diagnostics.
          </p>
        </div>

        <Button
          variant="cyan"
          size="sm"
          onClick={handleSave}
          disabled={isSaving}
          className="!bg-[#ffd700] hover:!bg-[#e6c200] !text-[#06070a] font-cinzel font-bold shadow-[0_0_20px_rgba(255,215,0,0.4)] px-5 py-2.5"
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Save className="w-4 h-4 mr-1.5" />}
          <span>SAVE COMPILER CONFIG</span>
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-sans font-medium">{saveSuccess}</span>
        </div>
      )}

      {/* HOW ONLINECOMPILER.IO IS USED IN CODATHON (COMPREHENSIVE GUIDE) */}
      <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-5 shadow-xl">
        <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#ffd700]" />
            <span>How OnlineCompiler.io is Used in Codathon</span>
          </h2>
          <span className="text-[11px] font-mono text-[#c5a059] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Isolated Linux Containers</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
          {/* Card 1 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                1
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Candidate "Run Code" with Custom Stdin
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              When candidates write C++ or Java and click <strong>RUN CODE</strong> in the arena, their source is securely transmitted to <code className="text-[#ffd700] font-mono">api.onlinecompiler.io</code>. It compiles and runs in an ephemeral container, capturing stdout, stderr, execution wall-time, and memory usage.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                2
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Batch Evaluation of Hidden Test Cases
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Upon final submission, the server dispatches each hidden test case against the candidate's solution through OnlineCompiler.io. Answers are compared against exact expected outputs to calculate accuracy, edge-case coverage, and tournament ranking.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                3
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Infinite Loop &amp; Memory Safety
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              If a participant writes an infinite loop or excessive recursion, the engine enforces strict <code className="text-[#ffd700] font-mono">SIGKILL</code> and <code className="text-[#ffd700] font-mono">SIGXCPU</code> signals at the configured execution timeout (e.g. 8000ms), preventing server freeze or denial-of-service.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#ffd700]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                4
              </span>
              <h3 className="font-cinzel font-bold text-white text-xs">
                Concurrency Queuing &amp; Rate Limits
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Codathon features an internal FIFO execution queue (<code className="text-[#ffd700] font-mono">execution-queue</code>) that throttles bursts across teams, ensuring calls stay well within your OnlineCompiler API plan limits.
            </p>
          </div>
        </div>
      </div>

      {/* LIVE DIAGNOSTIC & BENCHMARK TEST RUNNER */}
      <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-5 shadow-xl">
        <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#ffd700]" />
            <span>Live Compiler Benchmark &amp; Health Diagnostic</span>
          </h2>
          <span className="text-[11px] font-mono text-[#c5a059]">Interactive Engine Runner</span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
              Custom Stdin for Diagnostic Run:
            </label>
            <input
              type="text"
              value={customStdin}
              onChange={(e) => setCustomStdin(e.target.value)}
              placeholder="e.g. 5 10"
              className="w-full px-3.5 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-mono text-xs focus:border-[#ffd700] focus:outline-none max-w-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              disabled={isTesting}
              onClick={() => runTestExecution("cpp")}
              className="!bg-[#ffd700]/15 hover:!bg-[#ffd700]/25 !text-[#ffd700] border border-[#ffd700]/50 font-cinzel font-bold text-xs"
            >
              {isTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Play className="w-3.5 h-3.5 mr-1.5" />}
              <span>TEST C++ (GCC 15)</span>
            </Button>

            <Button
              type="button"
              disabled={isTesting}
              onClick={() => runTestExecution("java")}
              className="!bg-[#ffd700]/15 hover:!bg-[#ffd700]/25 !text-[#ffd700] border border-[#ffd700]/50 font-cinzel font-bold text-xs"
            >
              {isTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Play className="w-3.5 h-3.5 mr-1.5" />}
              <span>TEST JAVA (OPENJDK 25)</span>
            </Button>
          </div>

          {testResult && (
            <div className="p-4 rounded-xl bg-[#06070a] border border-emerald-500/50 space-y-2 animate-fadeIn font-mono text-xs">
              <div className="flex items-center justify-between text-emerald-400 font-bold border-b border-emerald-500/30 pb-1.5">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{testResult.lang} Runtime Diagnostic: Status {testResult.status.toUpperCase()}</span>
                </span>
                <span className="text-[#ffd700]">Wall Time: {testResult.time}ms | Exit: {testResult.exitCode}</span>
              </div>
              <pre className="text-slate-200 whitespace-pre-wrap pt-1 font-mono text-[11px] leading-relaxed">
                {testResult.output}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Configuration Form */}
      <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-5 shadow-xl">
        <h3 className="font-cinzel text-sm font-bold text-[#ffd700] uppercase tracking-wider border-b border-[#c5a059]/30 pb-3">
          Runtime Parameters &amp; Concurrency Limits
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs font-sans">
          <div>
            <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
              Global Concurrency Limit
            </label>
            <input
              type="number"
              min={1}
              max={25}
              value={config.maxConcurrency}
              onChange={(e) => setConfig({ ...config, maxConcurrency: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono text-sm focus:outline-none focus:border-[#ffd700]"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">Parallel workers (Default: 6)</span>
          </div>

          <div>
            <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
              Execution Timeout (ms)
            </label>
            <input
              type="number"
              min={2000}
              max={20000}
              step={500}
              value={config.executionTimeoutMs}
              onChange={(e) => setConfig({ ...config, executionTimeoutMs: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono text-sm focus:outline-none focus:border-[#ffd700]"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">Default: 8000ms</span>
          </div>

          <div>
            <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
              Per-Team Rate Limit (Seconds)
            </label>
            <input
              type="number"
              min={0.5}
              max={10}
              step={0.5}
              value={config.rateLimitSeconds}
              onChange={(e) => setConfig({ ...config, rateLimitSeconds: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono text-sm focus:outline-none focus:border-[#ffd700]"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">Anti-spam debounce between runs</span>
          </div>
        </div>

        <div className="pt-4 border-t border-[#c5a059]/30 space-y-3 text-xs font-sans">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              className="accent-[#ffd700] w-4 h-4 rounded"
            />
            <span className="text-white font-semibold">Global Compiler Service Enabled</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.cppEnabled}
              onChange={(e) => setConfig({ ...config, cppEnabled: e.target.checked })}
              className="accent-[#ffd700] w-4 h-4 rounded"
            />
            <span className="text-white font-semibold">Enable C++ (GCC 15) Compiler</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.javaEnabled}
              onChange={(e) => setConfig({ ...config, javaEnabled: e.target.checked })}
              className="accent-[#ffd700] w-4 h-4 rounded"
            />
            <span className="text-white font-semibold">Enable Java (OpenJDK 25) Compiler</span>
          </label>
        </div>
      </div>
    </div>
  );
}
