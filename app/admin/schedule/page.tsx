"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Calendar,
  Save,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventConfig } from "@/types";

export default function ScheduleManagementPage() {
  const [config, setConfig] = useState<EventConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setConfig(data.config.event);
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
          section: "event",
          data: config,
          reason: "Administrator updated official event schedule timestamps",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      alert("Failed to save schedule.");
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
          <h1 className="text-2xl font-extrabold text-white">Event Schedule & Timeline</h1>
          <p className="text-xs text-slate-400">
            Define official opening, closing, start, and conclusion milestones. All countdowns are server-authoritative.
          </p>
        </div>

        <Button variant="cyan" size="sm" onClick={handleSave}>
          <Save className="w-3.5 h-3.5 mr-1" /> Save Schedule
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Event schedule milestones updated successfully!</span>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Server Authoritative Schedule (Timezone: {config.timezone})
          </span>
          <span className="text-[11px] text-cyan-400 font-mono">Asia/Kolkata (UTC+5:30)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Event Date *
            </label>
            <input
              type="date"
              value={config.date}
              onChange={(e) => setConfig({ ...config, date: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-300">
                Examination Duration (Minutes)
              </label>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                Read-Only
              </span>
            </div>
            <div className="w-full px-3 py-2 rounded-lg bg-navy-950/80 border border-slate-700 text-cyan-300 font-mono font-bold flex items-center justify-between">
              <span>{config.durationMinutes} Minutes</span>
              <Link href="/admin/timer-settings" className="text-[11px] text-amber-400 hover:underline font-sans">
                Edit in Timer Settings &rarr;
              </Link>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Registration Opening Time
            </label>
            <input
              type="datetime-local"
              value={config.registrationOpenAt}
              onChange={(e) => setConfig({ ...config, registrationOpenAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Registration Closing Time
            </label>
            <input
              type="datetime-local"
              value={config.registrationCloseAt}
              onChange={(e) => setConfig({ ...config, registrationCloseAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Examination Start Window
            </label>
            <input
              type="datetime-local"
              value={config.examStartAt}
              onChange={(e) => setConfig({ ...config, examStartAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Examination Final Conclusion Window
            </label>
            <input
              type="datetime-local"
              value={config.examEndAt}
              onChange={(e) => setConfig({ ...config, examEndAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
