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
  Calendar,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";
import { FeatureFlagsConfig, EventConfig } from "@/types";

export default function RegistrationSettingsPage() {
  const [features, setFeatures] = useState<FeatureFlagsConfig | null>(null);
  const [event, setEvent] = useState<EventConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setFeatures(data.config.features);
          setEvent(data.config.event);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const saveConfig = async (feat: FeatureFlagsConfig, ev: EventConfig) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: {
            features: feat,
            event: ev,
          },
          reason: `Admin configured registration to ${feat.registration ? "OPEN" : "CLOSED"}`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        modalAlert(data.error || "Failed to save registration settings.", "Save Error", "error");
      }
    } catch (e: any) {
      modalAlert(e.message || "Failed to save registration settings.", "Save Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleRegistrationGate = async () => {
    if (!features || !event) return;
    const nextState = !features.registration;
    const updatedFeatures: FeatureFlagsConfig = {
      ...features,
      registration: nextState,
    };
    const updatedEvent: EventConfig = {
      ...event,
      status: nextState ? "registration_open" : "registration_closed",
    };
    setFeatures(updatedFeatures);
    setEvent(updatedEvent);
    await saveConfig(updatedFeatures, updatedEvent);
  };

  const handleManualSave = async () => {
    if (!features || !event) return;
    await saveConfig(features, event);
  };

  if (isLoading || !features || !event) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto text-slate-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>TEAMS &amp; ADMISSION GATES</span>
          </div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">
            Registration Portal Settings
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Open, pause, or close public team registrations for NATIONAL LEVEL CODATHAN 2k26.
          </p>
        </div>

        <Button
          variant="gold"
          size="sm"
          disabled={isSaving}
          onClick={handleManualSave}
          className="font-bold font-cinzel"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> Saving...
            </>
          ) : (
            <>
              <Save className="w-3.5 h-3.5 mr-1.5" /> Save Registration Rules
            </>
          )}
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2 font-sans animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Registration policy and public admission gates successfully saved to Database!</span>
        </div>
      )}

      {/* Main Switch */}
      <div className="p-6 rounded-2xl ww-card space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-cinzel font-bold text-white">
                Public Registration Gateway
              </h3>
              <span
                className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                  features.registration
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                }`}
              >
                {features.registration ? "PORTAL OPEN" : "PORTAL CLOSED"}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-1">
              When toggled closed, incoming registrations are blocked across the landing page,
              top navbar, candidate registration forms, and backend API routes.
            </p>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={toggleRegistrationGate}
            className={`px-5 py-2.5 rounded-xl text-xs font-cinzel font-bold transition-all flex items-center gap-2 select-none shadow-lg ${
              features.registration
                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40 ring-1 ring-emerald-400"
                : "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/40 ring-1 ring-rose-400 animate-pulse"
            }`}
          >
            {features.registration ? (
              <>
                <Unlock className="w-4 h-4" />
                <span>REGISTRATION IS OPEN (CLICK TO CLOSE)</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>REGISTRATION IS CLOSED (CLICK TO OPEN)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Deadlines */}
      <div className="p-6 rounded-2xl ww-card space-y-4">
        <h3 className="text-sm font-cinzel font-bold text-[#ffd700] uppercase tracking-wider flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#ffd700]" /> Registration Deadlines &amp; Windows
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
          <div>
            <label className="block text-xs font-cinzel font-bold text-[#e7ca7a] mb-1.5">
              Registration Opening Timestamp (IST)
            </label>
            <input
              type="datetime-local"
              value={event.registrationOpenAt || ""}
              onChange={(e) => setEvent({ ...event, registrationOpenAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-mono focus:outline-none focus:border-[#ffd700]"
            />
          </div>

          <div>
            <label className="block text-xs font-cinzel font-bold text-[#e7ca7a] mb-1.5">
              Registration Closing Timestamp (IST)
            </label>
            <input
              type="datetime-local"
              value={event.registrationCloseAt || ""}
              onChange={(e) => setEvent({ ...event, registrationCloseAt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-mono focus:outline-none focus:border-[#ffd700]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
