"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  Save,
  CheckCircle2,
  Lock,
  Laptop,
  History,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";
import { SecurityConfig } from "@/types";

export default function SecuritySettingsPage() {
  const [config, setConfig] = useState<SecurityConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setConfig(data.config.security);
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
          section: "security",
          data: config,
          reason: "Administrator updated platform security protocols",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e: any) {
      modalAlert(e.message || "Failed to save security settings.", "Save Error", "error");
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
          <h1 className="text-2xl font-extrabold text-white">Platform Security & Access Policies</h1>
          <p className="text-xs text-slate-400">
            Enforce hardware device locks, session lifetimes, brute-force protections, and audit logging.
          </p>
        </div>

        <Button variant="cyan" size="sm" onClick={handleSave}>
          <Save className="w-3.5 h-3.5 mr-1" /> Save Security Policies
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Security policies successfully saved and applied to session lock managers!</span>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl text-xs">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
          Session Lifetime & Device Protection
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Participant Session Timeout (Minutes)
            </label>
            <input
              type="number"
              value={config.sessionTimeoutMinutes}
              onChange={(e) => setConfig({ ...config, sessionTimeoutMinutes: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Admin Session Timeout (Minutes)
            </label>
            <input
              type="number"
              value={config.adminSessionTimeoutMinutes}
              onChange={(e) => setConfig({ ...config, adminSessionTimeoutMinutes: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Max Login Attempts Before Lock
            </label>
            <input
              type="number"
              value={config.maxLoginAttempts}
              onChange={(e) => setConfig({ ...config, maxLoginAttempts: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.onePcLockStrict}
              onChange={(e) => setConfig({ ...config, onePcLockStrict: e.target.checked })}
              className="rounded bg-navy-950 border-slate-700 text-cyan-500"
            />
            <span className="text-slate-200">Strict One-PC Lock (Binds hardware fingerprint and blocks concurrent computers)</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableAuditLogs}
              onChange={(e) => setConfig({ ...config, enableAuditLogs: e.target.checked })}
              className="rounded bg-navy-950 border-slate-700 text-cyan-500"
            />
            <span className="text-slate-200">Continuous Administrative Audit Logging</span>
          </label>
        </div>
      </div>
    </div>
  );
}
