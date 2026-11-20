"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Save,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert, modalConfirm } from "@/components/ui/modal-popup";
import { TeamConfig } from "@/types";

export default function TeamConfigPage() {
  const [config, setConfig] = useState<TeamConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setConfig(data.config.team);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    if (!config) return;

    if (config.requiredMembers < 1 || config.requiredMembers > 6) {
      modalAlert("Required team members must be between 1 and 6.", "Invalid Team Size", "warning");
      return;
    }

    const ok = await modalConfirm(
      `Warning: Setting required team size to ${config.requiredMembers} will dynamically change the registration form and member validation for all upcoming teams. Confirm change?`,
      "Team Size Modification",
      "warning"
    );
    if (!ok) {
      return;
    }

    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "team",
          data: config,
          reason: `Admin updated team rules: Required members = ${config.requiredMembers}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      modalAlert("Failed to save team configuration.", "Config Error", "error");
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
    <div className="space-y-6 max-w-5xl mx-auto text-slate-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge">TEAM ARCHITECTURE DECREES</div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">Team Size &amp; Composition Rules</h1>
          <p className="text-xs text-slate-400 font-sans">
            Dynamically configure the required team size. The public registration form automatically updates its layout.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="btn-ww-primary !py-2.5 !px-5 rounded text-xs font-cinzel tracking-wider flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5 mr-1" />
          <span>SAVE TEAM RULES</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2 font-sans">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Team composition parameters updated and enforced across registration APIs!</span>
        </div>
      )}

      {/* Safety Notice */}
      <div className="p-4 rounded-xl bg-[#261c12] border border-[#ffd700]/40 text-amber-200 text-xs flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#ffd700] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-cinzel font-bold text-[#ffd700] block">Dynamic Team Size Notice:</span>
          <span className="font-sans text-slate-300">
            Changing the required member count will instantly re-render the public registration form (e.g. 2 members generates 2 member cards, 3 generates 3, 4 generates 4).
          </span>
        </div>
      </div>

      <div className="ww-card p-6 sm:p-8 space-y-6">
        <h3 className="font-cinzel text-sm font-bold text-[#ffd700] uppercase tracking-wider border-b border-[#c5a059]/30 pb-3">
          Member Quota Rules
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs font-sans">
          <div>
            <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
              Required Members per Team *
            </label>
            <input
              type="number"
              min={1}
              max={6}
              value={config.requiredMembers}
              onChange={(e) =>
                setConfig({
                  ...config,
                  requiredMembers: Number(e.target.value),
                  minMembers: Number(e.target.value),
                  maxMembers: Number(e.target.value),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/50 text-white font-mono text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">Default: 3 Members</span>
          </div>

          <div>
            <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
              Minimum Members Allowed
            </label>
            <input
              type="number"
              value={config.minMembers}
              onChange={(e) => setConfig({ ...config, minMembers: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/50 text-white font-mono text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
            />
          </div>

          <div>
            <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
              Maximum Members Allowed
            </label>
            <input
              type="number"
              value={config.maxMembers}
              onChange={(e) => setConfig({ ...config, maxMembers: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/50 text-white font-mono text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#c5a059]/20 space-y-3 font-sans">
          <label className="flex items-center gap-3 cursor-pointer text-xs select-none">
            <input
              type="checkbox"
              checked={config.leaderRequired}
              onChange={(e) => setConfig({ ...config, leaderRequired: e.target.checked })}
              className="rounded bg-[#0c0e15] border-[#c5a059]/50 accent-[#ffd700] w-4 h-4"
            />
            <span className="text-slate-200">Mandatory registered Team Leader designation</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer text-xs select-none">
            <input
              type="checkbox"
              checked={config.allowMemberReplacement}
              onChange={(e) => setConfig({ ...config, allowMemberReplacement: e.target.checked })}
              className="rounded bg-[#0c0e15] border-[#c5a059]/50 accent-[#ffd700] w-4 h-4"
            />
            <span className="text-slate-200">Permit administrative member replacement before event start</span>
          </label>
        </div>
      </div>
    </div>
  );
}
