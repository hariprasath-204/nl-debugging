"use client";

import React, { useEffect, useState } from "react";
import {
  ToggleLeft,
  ToggleRight,
  Save,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Loader2,
  Cpu,
  Sparkles,
  Zap,
} from "lucide-react";
import { FeatureFlagsConfig } from "@/types";

export default function FeatureManagementPage() {
  const [features, setFeatures] = useState<FeatureFlagsConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setFeatures(data.config.features);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const persistFeatures = async (newFeatures: FeatureFlagsConfig) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "features",
          data: newFeatures,
          reason: "Administrator updated platform global feature switches",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch (e) {
      alert("Failed to save feature switches.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleManualSave = () => {
    if (features) persistFeatures(features);
  };

  const toggleFeature = (key: keyof FeatureFlagsConfig) => {
    if (!features) return;
    if (typeof features[key] === "boolean") {
      const updated = { ...features, [key]: !features[key] };
      setFeatures(updated);
      persistFeatures(updated);
    }
  };

  const enableAll = () => {
    if (!features) return;
    const allOn: FeatureFlagsConfig = {
      ...features,
      registration: true,
      teamLogin: true,
      faceRecognition: true,
      cameraAccess: true,
      examination: true,
      questionViewing: true,
      focusEditorMode: true,
      cppCompiler: true,
      javaCompiler: true,
      customRun: true,
      autosave: true,
      finalSubmission: true,
      watermark: false,
      leaderboard: true,
      participantNotifications: true,
      maintenanceMode: false,
    };
    setFeatures(allOn);
    persistFeatures(allOn);
  };

  if (isLoading || !features) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
        <span className="font-cinzel text-xs tracking-wider">Loading Platform Switches...</span>
      </div>
    );
  }

  const featureList: { key: keyof FeatureFlagsConfig; label: string; desc: string; icon?: any }[] = [
    { key: "cppCompiler", label: "C++ (GCC 15) Execution", desc: "Enables compiling and executing C++ solutions.", icon: Cpu },
    { key: "javaCompiler", label: "Java (OpenJDK 25) Execution", desc: "Enables compiling and executing Java solutions.", icon: Cpu },
    { key: "customRun", label: "Custom Stdin RUN Execution", desc: "Permits testing code against custom inputs." },
    { key: "examination", label: "Examination Hall Entry", desc: "Enables access to the live coding exam room." },
    { key: "teamLogin", label: "Team Authentication", desc: "Allows teams to log into their workspace." },
    { key: "registration", label: "Team Registration", desc: "Allows new teams to submit registrations." },
    { key: "faceRecognition", label: "Biometric Face Recognition", desc: "Requires webcam facial matching before exam." },
    { key: "cameraAccess", label: "Camera Hardware Permissions", desc: "Enables client webcam hardware access." },
    { key: "focusEditorMode", label: "Focus Editor Mode", desc: "Allows collapsing question panel for full-width code view." },
    { key: "autosave", label: "Continuous Autosave", desc: "Automatically synchronizes code drafts to cloud." },
    { key: "finalSubmission", label: "Final Solution Submission", desc: "Permits registered team leaders to submit solutions." },
    { key: "leaderboard", label: "Internal Leaderboard Engine", desc: "Enables ranking and scoring calculations." },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>GLOBAL PLATFORM GATES</span>
          </div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">
            Global Feature Switches
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Instantly toggle application capabilities. Changes are automatically saved to Firebase and enforced by route gateways.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={enableAll}
            className="btn-ww-secondary !py-2 !px-3.5 text-xs font-cinzel flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>ENABLE ALL</span>
          </button>
          <button
            type="button"
            onClick={handleManualSave}
            disabled={isSaving}
            className="btn-ww-primary !py-2 !px-4 text-xs font-cinzel flex items-center gap-1.5"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 mr-1" />
            )}
            <span>SAVE STATE</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2 font-sans">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Feature toggles saved and updated in Firebase across all platform services!</span>
        </div>
      )}

      {/* Emergency Platform Maintenance Mode */}
      <div
        className={`p-6 rounded-2xl border transition-all ${
          features.maintenanceMode
            ? "bg-rose-950/40 border-rose-600 shadow-[0_0_20px_rgba(225,29,72,0.2)]"
            : "ww-card"
        } space-y-4 shadow-xl`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-cinzel font-bold text-white flex items-center gap-2">
              <ShieldAlert className={`w-4 h-4 ${features.maintenanceMode ? "text-rose-400" : "text-[#ffd700]"}`} />
              Emergency Platform Maintenance Mode
            </h3>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              When activated, locks public student access and displays your maintenance message.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const updated = { ...features, maintenanceMode: !features.maintenanceMode };
              setFeatures(updated);
              persistFeatures(updated);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-cinzel font-bold transition-all flex items-center gap-2 select-none ${
              features.maintenanceMode
                ? "bg-rose-600 text-white shadow-lg shadow-rose-600/30"
                : "bg-[#131722] border border-[#c5a059]/30 text-slate-400 hover:text-white"
            }`}
          >
            {features.maintenanceMode ? <ToggleRight className="w-5 h-5 text-white" /> : <ToggleLeft className="w-5 h-5" />}
            <span>{features.maintenanceMode ? "MAINTENANCE ACTIVE" : "OFF (NORMAL)"}</span>
          </button>
        </div>

        {features.maintenanceMode && (
          <div>
            <label className="block text-xs font-cinzel font-bold text-rose-300 mb-1">
              Public Maintenance Notice Message:
            </label>
            <textarea
              rows={2}
              value={features.maintenanceMessage}
              onChange={(e) => setFeatures({ ...features, maintenanceMessage: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#06070a] border border-rose-700 text-white text-xs font-sans focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Grid of Global Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {featureList.map((item) => {
          const isEnabled = Boolean(features[item.key]);

          return (
            <div
              key={item.key}
              onClick={() => toggleFeature(item.key)}
              className={`p-4 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition-all select-none ${
                isEnabled
                  ? "bg-[#0c0e15] border-[#c5a059]/60 shadow-[0_0_15px_rgba(255,215,0,0.12)] hover:border-[#ffd700]"
                  : "bg-[#06070a]/70 border-slate-800 opacity-60 hover:opacity-90"
              }`}
            >
              <div className="space-y-0.5">
                <span className="text-xs font-cinzel font-bold text-white block">
                  {item.label}
                </span>
                <span className="text-[11px] text-slate-400 font-sans block">{item.desc}</span>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                {isEnabled ? (
                  <span className="text-xs font-cinzel font-bold text-[#ffd700] bg-[#c5a059]/20 px-3 py-1 rounded-full border border-[#ffd700]/50 shadow-[0_0_10px_rgba(255,215,0,0.2)]">
                    ON
                  </span>
                ) : (
                  <span className="text-xs font-cinzel font-bold text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-700">
                    OFF
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
