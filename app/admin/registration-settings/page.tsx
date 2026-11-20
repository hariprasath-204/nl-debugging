"use client";

import React, { useEffect, useState } from "react";
import {
  ClipboardList,
  Save,
  CheckCircle2,
  Lock,
  Unlock,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureFlagsConfig, EventConfig } from "@/types";

export default function RegistrationSettingsPage() {
  const [features, setFeatures] = useState<FeatureFlagsConfig | null>(null);
  const [event, setEvent] = useState<EventConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setFeatures(data.config.features);
          setEvent(data.config.event);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    if (!features || !event) return;
    try {
      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "features",
          data: features,
          reason: `Admin changed registration feature flag to: ${features.registration}`,
        }),
      });

      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "event",
          data: event,
          reason: "Admin updated registration deadlines",
        }),
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      alert("Failed to save registration settings.");
    }
  };

  if (isLoading || !features || !event) {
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
          <h1 className="text-2xl font-extrabold text-white">Registration Portal Settings</h1>
          <p className="text-xs text-slate-400">
            Open, pause, or close public team registrations and configure admission limits.
          </p>
        </div>

        <Button variant="cyan" size="sm" onClick={handleSave}>
          <Save className="w-3.5 h-3.5 mr-1" /> Save Registration Rules
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Registration policy and portal gates successfully saved!</span>
        </div>
      )}

      {/* Main Switch */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Public Registration Gateway</h3>
            <p className="text-xs text-slate-400">
              When toggled off, incoming registrations are blocked at both the UI and backend route.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFeatures({ ...features, registration: !features.registration })}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              features.registration
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
            }`}
          >
            {features.registration ? (
              <>
                <Unlock className="w-4 h-4" /> REGISTRATION OPEN
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" /> REGISTRATION CLOSED
              </>
            )}
          </button>
        </div>
      </div>

      {/* Deadlines */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Registration Deadlines
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Opening Timestamp
            </label>
            <input
              type="datetime-local"
              value={event.registrationOpenAt}
              onChange={(e) => setEvent({ ...event, registrationOpenAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Closing Timestamp
            </label>
            <input
              type="datetime-local"
              value={event.registrationCloseAt}
              onChange={(e) => setEvent({ ...event, registrationCloseAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
