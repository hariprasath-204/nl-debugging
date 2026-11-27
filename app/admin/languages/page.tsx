"use client";

import React, { useEffect, useState } from "react";
import {
  Code2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Save,
  Check,
  Layers,
  Sparkles,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";

export default function LanguageSettingsPage() {
  const [cppEnabled, setCppEnabled] = useState<boolean>(false);
  const [javaEnabled, setJavaEnabled] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          const cfg = data.config;
          const cpp = Boolean(cfg.features?.cppCompiler ?? cfg.compiler?.cppEnabled ?? false);
          const java = Boolean(cfg.features?.javaCompiler ?? cfg.compiler?.javaEnabled ?? true);
          setCppEnabled(cpp);
          setJavaEnabled(java);
        }
      })
      .catch((e) => console.error("Failed to load language configuration:", e))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (overrideCpp?: boolean, overrideJava?: boolean) => {
    const finalCpp = overrideCpp !== undefined ? overrideCpp : cppEnabled;
    const finalJava = overrideJava !== undefined ? overrideJava : javaEnabled;

    if (!finalCpp && !finalJava) {
      modalAlert("At least one language (C++ or Java) must remain enabled.", "Validation Error", "warning");
      return;
    }

    setIsSaving(true);
    setSaveSuccess(null);

    try {
      const activeLangs = [];
      if (finalCpp) activeLangs.push("cpp");
      if (finalJava) activeLangs.push("java");

      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: {
            features: {
              cppCompiler: finalCpp,
              javaCompiler: finalJava,
            },
            compiler: {
              cppEnabled: finalCpp,
              javaEnabled: finalJava,
            },
            examination: {
              supportedLanguages: activeLangs,
            },
          },
          reason: `Admin updated language availability: C++ = ${finalCpp ? "ON" : "OFF"}, Java = ${finalJava ? "ON" : "OFF"}`,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setSaveSuccess(`Language settings saved! Active: ${activeLangs.map(l => l.toUpperCase()).join(", ")}`);
        setTimeout(() => setSaveSuccess(null), 4000);
      } else {
        modalAlert(json.error || "Failed to update language settings.", "Save Failed", "error");
      }
    } catch (err: any) {
      modalAlert(err.message || "Network error updating language settings.", "Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickPreset = (mode: "java-only" | "cpp-only" | "both") => {
    if (mode === "java-only") {
      setCppEnabled(false);
      setJavaEnabled(true);
      handleSave(false, true);
    } else if (mode === "cpp-only") {
      setCppEnabled(true);
      setJavaEnabled(false);
      handleSave(true, false);
    } else {
      setCppEnabled(true);
      setJavaEnabled(true);
      handleSave(true, true);
    }
  };

  const activeCount = (cppEnabled ? 1 : 0) + (javaEnabled ? 1 : 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Code2 className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-extrabold text-white font-cinzel">Language Settings</h1>
          </div>
          <p className="text-xs text-slate-400">
            Configure active programming languages for the debugging contest. If 1 language is enabled, all project pages (question panel, candidate exam editor) adapt automatically to show only that language. If both are enabled, both appear project-wide.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => handleSave()}
            disabled={isSaving || isLoading}
            className="btn-ww-primary !py-2 !px-5 text-xs font-cinzel font-bold shadow-lg"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {isSaving ? "Saving..." : "Save Language Config"}
          </Button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-fade-in shadow-lg">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="font-semibold">{saveSuccess}</span>
        </div>
      )}

      {/* Quick Presets Bar */}
      <div className="rounded-2xl border border-slate-800 bg-[#090b10] p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-white font-cinzel uppercase tracking-wider">Quick Presets:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleQuickPreset("java-only")}
            className={`px-3 py-1.5 rounded-lg text-xs font-cinzel font-semibold transition-all border ${
              !cppEnabled && javaEnabled
                ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(255,215,0,0.2)]"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            Java Only (Contest Default)
          </button>
          <button
            type="button"
            onClick={() => handleQuickPreset("both")}
            className={`px-3 py-1.5 rounded-lg text-xs font-cinzel font-semibold transition-all border ${
              cppEnabled && javaEnabled
                ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(255,215,0,0.2)]"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            Enable Both (C++ &amp; Java)
          </button>
          <button
            type="button"
            onClick={() => handleQuickPreset("cpp-only")}
            className={`px-3 py-1.5 rounded-lg text-xs font-cinzel font-semibold transition-all border ${
              cppEnabled && !javaEnabled
                ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(255,215,0,0.2)]"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            C++ Only
          </button>
        </div>
      </div>

      {/* Language Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Java Card */}
        <div
          className={`rounded-2xl border p-6 transition-all duration-300 relative overflow-hidden ${
            javaEnabled
              ? "bg-[#0b0e17] border-amber-500/50 shadow-[0_0_30px_rgba(255,215,0,0.1)]"
              : "bg-[#07090e] border-slate-800/80 opacity-70"
          }`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center font-mono font-bold text-orange-400 text-lg">
                ☕
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-cinzel">Java (OpenJDK 25)</h3>
                <span className="text-xs text-slate-400 font-mono">Piston Enterprise Runtime</span>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                javaEnabled
                  ? "bg-emerald-950/80 border border-emerald-500/50 text-emerald-300"
                  : "bg-slate-800 border border-slate-700 text-slate-400"
              }`}
            >
              {javaEnabled ? "Active & Visible" : "Disabled"}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-6 font-sans">
            Primary debugging engine. Provides robust multi-threading, strict type checking, and standard object-oriented execution for all championship problem statements.
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
            <span className="text-xs font-semibold text-slate-300">Enable Java in Project:</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={javaEnabled}
                onChange={(e) => setJavaEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>
        </div>

        {/* C++ Card */}
        <div
          className={`rounded-2xl border p-6 transition-all duration-300 relative overflow-hidden ${
            cppEnabled
              ? "bg-[#0b0e17] border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.1)]"
              : "bg-[#07090e] border-slate-800/80 opacity-70"
          }`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center font-mono font-bold text-cyan-400 text-lg">
                ⚡
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-cinzel">C++ (GCC 15)</h3>
                <span className="text-xs text-slate-400 font-mono">GCC 15.0 -O2 Standard</span>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                cppEnabled
                  ? "bg-emerald-950/80 border border-emerald-500/50 text-emerald-300"
                  : "bg-slate-800 border border-slate-700 text-slate-400"
              }`}
            >
              {cppEnabled ? "Active & Visible" : "Disabled"}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-6 font-sans">
            Ultra-fast native execution engine. Ideal for competitive programming, pointer manipulation, and algorithmic efficiency benchmarking.
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
            <span className="text-xs font-semibold text-slate-300">Enable C++ in Project:</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={cppEnabled}
                onChange={(e) => setCppEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Real-time Project Impact Notice */}
      <div className="rounded-2xl border border-slate-800 bg-[#06080d] p-5 space-y-3">
        <div className="flex items-center gap-2 text-amber-400">
          <Info className="w-4 h-4" />
          <h4 className="text-xs font-bold font-cinzel uppercase tracking-wider">
            Current Active Mode: {activeCount === 1 ? (javaEnabled ? "Java Only" : "C++ Only") : "Dual Multi-Language (C++ & Java)"}
          </h4>
        </div>
        <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-5 font-sans leading-relaxed">
          <li>
            <strong className="text-slate-200">Question Management Panel (/admin/questions):</strong>{" "}
            {activeCount === 1 ? (
              <span>Displays only the {javaEnabled ? "Java" : "C++"} code variant editor.</span>
            ) : (
              <span>Displays both C++ Code Variant and Java Code Variant tabs.</span>
            )}
          </li>
          <li>
            <strong className="text-slate-200">Participant Examination Terminal (/exam):</strong>{" "}
            {activeCount === 1 ? (
              <span>Automatically locks to {javaEnabled ? "Java" : "C++"} without showing an unnecessary language switch tab.</span>
            ) : (
              <span>Presents the language switcher so candidates can choose between C++ (GCC 15) and Java (OpenJDK 25).</span>
            )}
          </li>
          <li>
            <strong className="text-slate-200">Compilation &amp; Submissions:</strong>{" "}
            <span>Backend compiler queue verifies incoming submissions against the active language policy.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
