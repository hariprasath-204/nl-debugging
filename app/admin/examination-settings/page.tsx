"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileCode,
  Save,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";
import { ExaminationConfig } from "@/types";

export default function ExaminationSettingsPage() {
  const [config, setConfig] = useState<ExaminationConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setConfig(data.config.examination);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    if (!config) return;
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "examination",
          data: config,
          reason: `Admin updated exam settings: duration ${config.durationMinutes} mins`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e: any) {
      modalAlert(e.message || "Failed to save examination settings.", "Save Error", "error");
    }
  };

  if (isLoading || !config) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Examination & Terminal Settings</h1>
          <p className="text-xs text-slate-400">
            Configure dynamic examination durations, autosave frequency, and IDE workspace features.
          </p>
        </div>

        <Button variant="cyan" size="sm" onClick={handleSave}>
          <Save className="w-3.5 h-3.5 mr-1" /> Save Exam Settings
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Examination workspace parameters saved and synchronized with active timer engine!</span>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
          Duration & Countdown Policy
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-300">
                Examination Duration
              </label>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                Read-Only
              </span>
            </div>
            <div className="w-full px-3 py-2 rounded-lg bg-navy-950/80 border border-slate-700/80 text-white font-mono flex items-center justify-between">
              <span className="text-cyan-300 font-bold">
                {config.durationMinutes} Minutes ({Math.floor(config.durationMinutes / 60)}h {config.durationMinutes % 60 ? `${config.durationMinutes % 60}m` : ""})
              </span>
              <Link
                href="/admin/timer-settings"
                className="text-[11px] text-amber-400 hover:text-amber-300 hover:underline flex items-center gap-1 font-sans"
              >
                <span>Edit in Timer &amp; Duration Settings &rarr;</span>
              </Link>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Duration cannot be edited here. All timer and duration policies are strictly managed via <strong>12. Timer &amp; Duration Settings</strong>.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Autosave Debounce Interval (Seconds)
            </label>
            <input
              type="number"
              step={0.5}
              min={1}
              max={10}
              value={config.autosaveIntervalSeconds}
              onChange={(e) => setConfig({ ...config, autosaveIntervalSeconds: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-3 text-xs">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableFocusEditorMode}
              onChange={(e) => setConfig({ ...config, enableFocusEditorMode: e.target.checked })}
              className="rounded bg-navy-950 border-slate-700 text-cyan-500"
            />
            <span className="text-slate-200">Enable "Focus Editor Mode" Full-Width Workspace Toggle</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.allowMultipleCustomRun}
              onChange={(e) => setConfig({ ...config, allowMultipleCustomRun: e.target.checked })}
              className="rounded bg-navy-950 border-slate-700 text-cyan-500"
            />
            <span className="text-slate-200">Allow multiple custom stdin RUN executions during exam</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableAutosave}
              onChange={(e) => setConfig({ ...config, enableAutosave: e.target.checked })}
              className="rounded bg-navy-950 border-slate-700 text-cyan-500"
            />
            <span className="text-slate-200">Continuous cloud autosave enabled</span>
          </label>
        </div>
      </div>
    </div>
  );
}
