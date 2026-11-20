"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  Save,
  CheckCircle2,
  Shield,
  AlertTriangle,
  ToggleLeft,
  ToggleRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert, modalConfirm } from "@/components/ui/modal-popup";
import { FaceRecognitionConfig } from "@/types";

export default function FaceRecognitionSettingsPage() {
  const [config, setConfig] = useState<FaceRecognitionConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setConfig(data.config.faceRecognition);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    if (!config) return;

    if (!config.enabled) {
      const ok = await modalConfirm(
        "Warning: Disabling face recognition will allow teams to enter the examination without biometric verification. Confirm change?",
        "Disable Biometrics",
        "warning"
      );
      if (!ok) return;
    }

    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "faceRecognition",
          data: config,
          reason: `Admin changed face verification mode to: ${config.mode.toUpperCase()} (Enabled: ${config.enabled})`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      modalAlert("Failed to save face recognition settings.", "Settings Error", "error");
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
          <h1 className="text-2xl font-extrabold text-white">Biometric Face Recognition Settings</h1>
          <p className="text-xs text-slate-400">
            Configure identity verification modes, threshold tolerances, and liveness policies.
          </p>
        </div>

        <Button variant="cyan" size="sm" onClick={handleSave}>
          <Save className="w-3.5 h-3.5 mr-1" /> Save Face Settings
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Biometric verification rules updated and enforced across backend gateways!</span>
        </div>
      )}

      {/* Primary Enable / Disable Toggle */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between shadow-xl">
        <div>
          <h3 className="text-sm font-bold text-white">Enable Face Recognition</h3>
          <p className="text-xs text-slate-400">
            When turned OFF, eligible teams bypass camera checks without hindrance.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setConfig({
              ...config,
              enabled: !config.enabled,
              mode: !config.enabled ? "required" : "disabled",
            })
          }
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            config.enabled
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
              : "bg-slate-800 text-slate-400 border border-slate-700"
          }`}
        >
          {config.enabled ? <ToggleRight className="w-5 h-5 text-cyan-400" /> : <ToggleLeft className="w-5 h-5 text-slate-500" />}
          <span>{config.enabled ? "ACTIVE (ENFORCED)" : "DISABLED"}</span>
        </button>
      </div>

      {/* Modes & Thresholds */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
          Verification Operating Mode
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Enforcement Mode
            </label>
            <select
              value={config.mode}
              onChange={(e) =>
                setConfig({
                  ...config,
                  mode: e.target.value as any,
                  enabled: e.target.value !== "disabled",
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white"
            >
              <option value="required">Required for All Team Members</option>
              <option value="manual_review">Required with Manual Review for Uncertain Matches</option>
              <option value="optional">Optional (Non-blocking)</option>
              <option value="disabled">Disabled Entirely</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Minimum Similarity Threshold (%)
            </label>
            <input
              type="number"
              min={60}
              max={99}
              step={0.5}
              value={config.minConfidenceThreshold}
              onChange={(e) => setConfig({ ...config, minConfidenceThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Scores below trigger supervisor manual review.</span>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-3 text-xs">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.requireLiveness}
              onChange={(e) => setConfig({ ...config, requireLiveness: e.target.checked })}
              className="rounded bg-navy-950 border-slate-700 text-cyan-500"
            />
            <span className="text-slate-200">Enforce frame entropy and anti-spoofing liveness checks</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableAdminOverride}
              onChange={(e) => setConfig({ ...config, enableAdminOverride: e.target.checked })}
              className="rounded bg-navy-950 border-slate-700 text-cyan-500"
            />
            <span className="text-slate-200">Permit administrator manual override in lab</span>
          </label>
        </div>
      </div>
    </div>
  );
}
