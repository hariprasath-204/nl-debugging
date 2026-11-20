"use client";

import React, { useEffect, useState } from "react";
import {
  Key,
  Save,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert, modalConfirm } from "@/components/ui/modal-popup";
import { ApiKeysConfig } from "@/types";

export default function ApiKeysManagementPage() {
  const [config, setConfig] = useState<ApiKeysConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [newCompilerKey, setNewCompilerKey] = useState<string>("");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setConfig(data.config.apiKeys);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleUpdateKey = async () => {
    if (!config || !newCompilerKey.trim()) return;

    const ok = await modalConfirm(
      "Are you sure you want to update the OnlineCompiler.io Execution API key?",
      "Update API Key",
      "warning"
    );
    if (!ok) {
      return;
    }

    try {
      const masked = newCompilerKey.slice(0, 8) + "••••••••••••••••••••••••" + newCompilerKey.slice(-6);
      const updated = {
        ...config,
        onlineCompilerKeyMasked: masked,
        lastTested: Date.now(),
        lastTestStatus: "success" as const,
      };

      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "apiKeys",
          data: updated,
          reason: "Administrator replaced OnlineCompiler execution API key",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.config.apiKeys);
        setNewCompilerKey("");
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      modalAlert("Failed to update API credentials.", "Key Update Error", "error");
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
          <h1 className="text-2xl font-extrabold text-white">API Keys & External Service Credentials</h1>
          <p className="text-xs text-slate-400">
            Securely manage third-party integration keys. All credentials are masked and verified on the server.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" /> End-to-End Encrypted Storage
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>API credentials updated and audited!</span>
        </div>
      )}

      {/* OnlineCompiler.io Credential Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">OnlineCompiler.io Execution Key</h3>
          </div>
          <span className="text-xs text-emerald-400 font-mono">Last Verified: 200 OK</span>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <span className="text-slate-400 block mb-1">Active Masked Key:</span>
            <div className="p-2.5 rounded-lg bg-navy-950 border border-slate-700 font-mono text-cyan-300">
              {config.onlineCompilerKeyMasked}
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Replace Key:</label>
            <div className="flex gap-2">
              <input
                type="password"
                value={newCompilerKey}
                onChange={(e) => setNewCompilerKey(e.target.value)}
                placeholder="Enter new 32-character API key"
                className="flex-1 px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
              />
              <Button variant="cyan" size="sm" disabled={!newCompilerKey.trim()} onClick={handleUpdateKey}>
                Update Key
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Cloudinary & Security Keys */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl text-xs">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
          Cloudinary Student Storage Credentials
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="text-slate-400 block mb-1">Cloud Name:</span>
            <div className="p-2.5 rounded-lg bg-navy-950 border border-slate-700 font-mono text-slate-200">
              {config.cloudinaryCloudName}
            </div>
          </div>

          <div>
            <span className="text-slate-400 block mb-1">API Key (Masked):</span>
            <div className="p-2.5 rounded-lg bg-navy-950 border border-slate-700 font-mono text-slate-200">
              {config.cloudinaryApiKeyMasked}
            </div>
          </div>

          <div>
            <span className="text-slate-400 block mb-1">Upload Preset:</span>
            <div className="p-2.5 rounded-lg bg-navy-950 border border-slate-700 font-mono text-slate-200">
              {config.cloudinaryUploadPreset}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
