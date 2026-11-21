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
  Menu,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Sliders,
  Globe,
  Lock,
  Radio,
  FileCheck2,
  Users,
  Camera,
} from "lucide-react";
import { FeatureFlagsConfig, WebsiteMenuItem } from "@/types";
import { modalAlert, modalConfirm } from "@/components/ui/modal-popup";

export default function UnifiedSiteAndFeatureControlPage() {
  const [activeTab, setActiveTab] = useState<"all" | "features" | "menus" | "emergency">("all");

  // Feature Flags State
  const [features, setFeatures] = useState<FeatureFlagsConfig | null>(null);
  // Navigation Menus State
  const [menus, setMenus] = useState<WebsiteMenuItem[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // New Menu Item Dialog State
  const [newMenuLabel, setNewMenuLabel] = useState<string>("");
  const [newMenuHref, setNewMenuHref] = useState<string>("");
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);

  // Load configuration from DB
  const loadConfig = async () => {
    try {
      const res = await fetch("/api/config");
      const data = await res.json();
      if (data.success && data.config) {
        if (data.config.features) {
          setFeatures(data.config.features);
        }
        if (data.config.menus) {
          setMenus(Array.isArray(data.config.menus) ? data.config.menus : Object.values(data.config.menus));
        }
      }
    } catch (e) {
      console.error("Failed to load site controls:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  // Save Features to DB
  const persistFeatures = async (newFeatures: FeatureFlagsConfig) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "features",
          data: newFeatures,
          reason: "Administrator updated platform global feature switches in Unified Control Center",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess("Feature switches updated and saved to Database!");
        setTimeout(() => setSaveSuccess(null), 3000);
      }
    } catch (e) {
      modalAlert("Failed to save feature switches to database.", "Save Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Save Menus to DB
  const persistMenus = async (newMenus: WebsiteMenuItem[]) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "menus",
          data: newMenus,
          reason: "Administrator updated public website navigation menu layout in Unified Control Center",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess("Public navigation menus updated and saved to Database!");
        setTimeout(() => setSaveSuccess(null), 3000);
      }
    } catch (e) {
      modalAlert("Failed to save menu layout to database.", "Save Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle a single feature
  const toggleFeature = (key: keyof FeatureFlagsConfig) => {
    if (!features) return;
    if (typeof features[key] === "boolean") {
      const updated = { ...features, [key]: !features[key] };
      setFeatures(updated);
      persistFeatures(updated);
    }
  };

  // Quick Preset: Enable All Features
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

  // Quick Preset: Safe Competition Lockdown (Registration closed, Exam and Compilers active)
  const setTournamentLockdown = () => {
    if (!features) return;
    const lockdown: FeatureFlagsConfig = {
      ...features,
      registration: false,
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
      watermark: true,
      leaderboard: true,
      participantNotifications: true,
      maintenanceMode: false,
    };
    setFeatures(lockdown);
    persistFeatures(lockdown);
  };

  // Toggle Menu Item Visibility
  const toggleMenuItem = (id: string) => {
    const updated = menus.map((item) =>
      item.id === id ? { ...item, enabled: !item.enabled } : item
    );
    setMenus(updated);
    persistMenus(updated);
  };

  // Update Menu Item Label
  const updateMenuLabel = (id: string, label: string) => {
    const updated = menus.map((item) =>
      item.id === id ? { ...item, label } : item
    );
    setMenus(updated);
  };

  // Move Menu Item Up
  const moveMenuUp = (index: number) => {
    if (index === 0) return;
    const reordered = [...menus];
    const temp = reordered[index - 1];
    reordered[index - 1] = reordered[index];
    reordered[index] = temp;
    // Re-assign orders
    const updated = reordered.map((m, i) => ({ ...m, order: i + 1 }));
    setMenus(updated);
    persistMenus(updated);
  };

  // Move Menu Item Down
  const moveMenuDown = (index: number) => {
    if (index >= menus.length - 1) return;
    const reordered = [...menus];
    const temp = reordered[index + 1];
    reordered[index + 1] = reordered[index];
    reordered[index] = temp;
    // Re-assign orders
    const updated = reordered.map((m, i) => ({ ...m, order: i + 1 }));
    setMenus(updated);
    persistMenus(updated);
  };

  // Delete Menu Item
  const deleteMenuItem = async (id: string) => {
    const ok = await modalConfirm("Are you sure you want to remove this navigation link?", "Remove Menu Link", "warning");
    if (!ok) return;
    const updated = menus.filter((m) => m.id !== id).map((m, i) => ({ ...m, order: i + 1 }));
    setMenus(updated);
    persistMenus(updated);
  };

  // Add New Menu Link
  const handleAddNewMenu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenuLabel.trim() || !newMenuHref.trim()) {
      modalAlert("Please provide both a label and a link destination URL.", "Incomplete Link", "warning");
      return;
    }

    const newItem: WebsiteMenuItem = {
      id: `m-custom-${Date.now()}`,
      label: newMenuLabel.trim().toUpperCase(),
      href: newMenuHref.trim(),
      enabled: true,
      order: menus.length + 1,
    };

    const updated = [...menus, newItem];
    setMenus(updated);
    persistMenus(updated);
    setNewMenuLabel("");
    setNewMenuHref("");
    setShowAddMenu(false);
  };

  if (isLoading || !features) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
        <span className="font-cinzel text-xs tracking-wider">Loading Unified Site &amp; Feature Controls...</span>
      </div>
    );
  }

  // Feature items organized into logical control groups
  const accessFeatures: { key: keyof FeatureFlagsConfig; label: string; desc: string; icon: any }[] = [
    { key: "registration", label: "Public Team Registration", desc: "Allows collegiate teams to submit new registrations.", icon: Users },
    { key: "teamLogin", label: "Team Authentication & Login", desc: "Permits candidate teams to sign into their terminal.", icon: Lock },
    { key: "examination", label: "Examination Arena Gate", desc: "Enables access to the live coding contest hall.", icon: Zap },
    { key: "faceRecognition", label: "Biometric Face Recognition", desc: "Enforces webcam facial matching before exam release.", icon: Camera },
    { key: "cameraAccess", label: "Camera Hardware Permissions", desc: "Enables candidate live camera verification stream.", icon: Camera },
  ];

  const codeFeatures: { key: keyof FeatureFlagsConfig; label: string; desc: string; icon: any }[] = [
    { key: "cppCompiler", label: "C++ (GCC 15) Execution", desc: "Enables compiling and executing C++ solutions on Piston engine.", icon: Cpu },
    { key: "javaCompiler", label: "Java (OpenJDK 25) Execution", desc: "Enables compiling and executing Java solutions on Piston engine.", icon: Cpu },
    { key: "customRun", label: "Custom Stdin RUN Execution", desc: "Permits testing code against candidate-supplied input.", icon: Sparkles },
    { key: "focusEditorMode", label: "Focus Editor Mode", desc: "Allows collapsing the question panel for full-width coding.", icon: FileCheck2 },
    { key: "autosave", label: "Continuous Cloud Autosave", desc: "Automatically synchronizes code drafts to database every 30s.", icon: Save },
    { key: "finalSubmission", label: "Final Solution Submission", desc: "Permits registered team leaders to submit solutions for evaluation.", icon: FileCheck2 },
  ];

  const integrityFeatures: { key: keyof FeatureFlagsConfig; label: string; desc: string; icon: any }[] = [
    { key: "leaderboard", label: "Leaderboard Engine", desc: "Enables real-time algorithmic ranking and scoring calculations.", icon: Sparkles },
    { key: "participantNotifications", label: "Participant Toast Broadcasts", desc: "Displays live popups and admin broadcast messages on student terminals.", icon: Radio },
    { key: "questionViewing", label: "Mission & Question Viewing", desc: "Permits candidate terminals to view problem descriptions and constraints.", icon: FileCheck2 },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-slate-200">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#c5a059]/30 pb-5">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>UNIFIED PLATFORM CONTROL CENTER</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-[#ffd700]">
            Website Navigation &amp; Feature Control
          </h1>
          <p className="text-xs text-slate-400 font-sans mt-0.5">
            Unified administrative control for public navigation menus, feature switches, compiler engines, and site access.
          </p>
        </div>

        {/* Action Preset Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={enableAll}
            className="btn-ww-secondary !py-2 !px-3.5 text-xs font-cinzel flex items-center gap-1.5"
            title="Enable all competition features"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>ENABLE ALL</span>
          </button>

          <button
            type="button"
            onClick={setTournamentLockdown}
            className="btn-ww-secondary !py-2 !px-3.5 text-xs font-cinzel flex items-center gap-1.5 border-amber-500/50 hover:border-amber-400 text-amber-300"
            title="Lock registration, keep coding exam running"
          >
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>TOURNAMENT LOCKDOWN</span>
          </button>

          <button
            type="button"
            onClick={() => {
              persistFeatures(features);
              persistMenus(menus);
            }}
            disabled={isSaving}
            className="btn-ww-primary !py-2 !px-4 text-xs font-cinzel flex items-center gap-1.5"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 mr-1" />}
            <span>SAVE ALL TO DB</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2 font-sans animate-fadeIn shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#c5a059]/20 scrollbar-thin">
        {[
          { id: "all", label: "✦ All Controls & Switches", icon: Sliders },
          { id: "features", label: "⚡ Platform Gates & Compilers", icon: Zap },
          { id: "menus", label: "🌐 Website Navigation Menus", icon: Globe },
          { id: "emergency", label: "🛡️ Emergency Maintenance Mode", icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-cinzel font-bold transition-all shrink-0 flex items-center gap-2 ${
                isActive
                  ? "bg-[#ffd700] text-[#06070a] shadow-[0_0_15px_rgba(255,215,0,0.35)] ring-1 ring-[#ffd700]"
                  : "bg-[#0c0e15] text-slate-300 border border-[#c5a059]/30 hover:border-[#ffd700]/50 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: EMERGENCY MAINTENANCE MODE */}
      {(activeTab === "all" || activeTab === "emergency") && (
        <div
          className={`p-6 rounded-2xl border transition-all ${
            features.maintenanceMode
              ? "bg-rose-950/50 border-rose-600 shadow-[0_0_25px_rgba(225,29,72,0.3)]"
              : "ww-card"
          } space-y-4`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-cinzel font-bold text-white flex items-center gap-2">
                <ShieldAlert className={`w-4 h-4 ${features.maintenanceMode ? "text-rose-400" : "text-[#ffd700]"}`} />
                <span>Emergency Site Maintenance Mode</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                When activated, locks public student access across all client pages and displays your custom maintenance notice.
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
                  ? "bg-rose-600 text-white shadow-lg shadow-rose-600/30 ring-2 ring-rose-400 animate-pulse"
                  : "bg-[#131722] border border-[#c5a059]/30 text-slate-400 hover:text-white"
              }`}
            >
              {features.maintenanceMode ? <ToggleRight className="w-5 h-5 text-white" /> : <ToggleLeft className="w-5 h-5" />}
              <span>{features.maintenanceMode ? "MAINTENANCE ACTIVE (SITE LOCKED)" : "NORMAL OPERATION (SITE OPEN)"}</span>
            </button>
          </div>

          {features.maintenanceMode && (
            <div className="pt-2">
              <label className="block text-xs font-cinzel font-bold text-rose-300 mb-1">
                Public Maintenance Notice Message:
              </label>
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={features.maintenanceMessage || ""}
                  onChange={(e) => setFeatures({ ...features, maintenanceMessage: e.target.value })}
                  placeholder="The NL- CODATHAN 2k26 Portal is undergoing scheduled server updates. Please stand by."
                  className="w-full px-3 py-2 rounded-lg bg-[#06070a] border border-rose-700 text-white text-xs font-sans focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => persistFeatures(features)}
                  className="px-4 bg-rose-700 hover:bg-rose-600 text-white text-xs font-cinzel font-bold rounded-lg shrink-0 flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Update</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: WEBSITE PUBLIC NAVIGATION MENU CONTROL */}
      {(activeTab === "all" || activeTab === "menus") && (
        <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-5 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#c5a059]/30 pb-3">
            <div>
              <h3 className="text-sm font-cinzel font-bold text-[#ffd700] uppercase tracking-wider flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#ffd700]" />
                <span>Public Website Navigation Menu Control</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Customize top navbar links, toggle visibility, reorder items, or add custom routes. Stored in Database.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddMenu(!showAddMenu)}
                className="px-3 py-1.5 rounded-lg border border-[#ffd700]/50 bg-[#c5a059]/15 text-[#ffd700] hover:bg-[#ffd700]/20 text-xs font-cinzel font-bold flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Navigation Link</span>
              </button>

              <button
                type="button"
                onClick={() => persistMenus(menus)}
                disabled={isSaving}
                className="px-3.5 py-1.5 rounded-lg bg-[#ffd700] hover:bg-[#e6c200] text-[#06070a] text-xs font-cinzel font-bold flex items-center gap-1 shadow-md transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Menu Layout</span>
              </button>
            </div>
          </div>

          {/* Add Link Form */}
          {showAddMenu && (
            <form onSubmit={handleAddNewMenu} className="p-4 rounded-xl bg-[#06070a] border border-[#ffd700]/40 space-y-3 animate-fadeIn">
              <div className="font-cinzel text-xs font-bold text-[#ffd700]">Add New Public Navigation Link</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-cinzel mb-1">Menu Label *</label>
                  <input
                    type="text"
                    required
                    value={newMenuLabel}
                    onChange={(e) => setNewMenuLabel(e.target.value)}
                    placeholder="e.g. TOURNAMENT RULES"
                    className="w-full px-3 py-1.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-white font-cinzel text-xs focus:border-[#ffd700] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-cinzel mb-1">Destination URL / Route *</label>
                  <input
                    type="text"
                    required
                    value={newMenuHref}
                    onChange={(e) => setNewMenuHref(e.target.value)}
                    placeholder="e.g. /rules or https://..."
                    className="w-full px-3 py-1.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-white font-mono text-xs focus:border-[#ffd700] outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddMenu(false)}
                  className="px-3 py-1 rounded text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded bg-[#ffd700] text-[#06070a] font-cinzel font-bold text-xs"
                >
                  Insert Link
                </button>
              </div>
            </form>
          )}

          {/* Menu Items List */}
          <div className="space-y-2.5">
            {menus.map((item, idx) => (
              <div
                key={item.id}
                className="p-3 sm:p-3.5 rounded-xl bg-[#06070a] border border-[#c5a059]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs transition-all hover:border-[#ffd700]/50"
              >
                <div className="flex items-center gap-3 flex-1 w-full sm:w-auto">
                  {/* Order Index */}
                  <span className="w-6 h-6 rounded-md bg-[#131722] text-[#ffd700] font-mono flex items-center justify-center font-bold text-[11px] border border-[#c5a059]/40 shrink-0">
                    {idx + 1}
                  </span>

                  {/* Reorder Up/Down */}
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveMenuUp(idx)}
                      className="p-1 rounded hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-[#ffd700]"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === menus.length - 1}
                      onClick={() => moveMenuDown(idx)}
                      className="p-1 rounded hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-[#ffd700]"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Editable Label */}
                  <div className="flex-1 max-w-xs">
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateMenuLabel(item.id, e.target.value)}
                      onBlur={() => persistMenus(menus)}
                      className="w-full bg-[#0c0e15] border border-[#c5a059]/40 rounded px-2.5 py-1 text-white font-cinzel text-xs font-bold focus:border-[#ffd700] outline-none"
                    />
                  </div>

                  {/* Route */}
                  <span className="text-slate-400 font-mono text-[11px] hidden md:inline-block">
                    {item.href}
                  </span>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleMenuItem(item.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-cinzel font-bold flex items-center gap-1.5 transition-all select-none ${
                      item.enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                        : "bg-slate-900 text-slate-500 border border-slate-700"
                    }`}
                  >
                    {item.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{item.enabled ? "VISIBLE" : "HIDDEN"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                    title="Delete Link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: PLATFORM FEATURE SWITCHES */}
      {(activeTab === "all" || activeTab === "features") && (
        <div className="space-y-6">
          {/* Group A: Access & Authentication */}
          <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-4 shadow-xl">
            <h3 className="text-xs font-cinzel font-bold text-[#ffd700] uppercase tracking-wider border-b border-[#c5a059]/30 pb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#ffd700]" />
              <span>1. User &amp; Team Access Control</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {accessFeatures.map((item) => {
                const isEnabled = Boolean(features[item.key]);
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    onClick={() => toggleFeature(item.key)}
                    className={`p-4 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition-all select-none ${
                      isEnabled
                        ? "bg-[#06070a] border-[#ffd700]/60 shadow-[0_0_15px_rgba(255,215,0,0.15)] hover:border-[#ffd700]"
                        : "bg-[#06070a]/60 border-slate-800 opacity-60 hover:opacity-90"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#c5a059]/15 border border-[#ffd700]/30 flex items-center justify-center text-[#ffd700] shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-cinzel font-bold text-white block">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-slate-400 font-sans block">{item.desc}</span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isEnabled ? (
                        <span className="text-xs font-cinzel font-bold text-[#ffd700] bg-[#c5a059]/20 px-3 py-1 rounded-full border border-[#ffd700]/50 shadow-[0_0_10px_rgba(255,215,0,0.25)]">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="text-xs font-cinzel font-bold text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-700">
                          DISABLED
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Group B: Compiler & Execution Engines */}
          <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-4 shadow-xl">
            <h3 className="text-xs font-cinzel font-bold text-[#ffd700] uppercase tracking-wider border-b border-[#c5a059]/30 pb-3 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#ffd700]" />
              <span>2. Code Execution, Compilers &amp; IDE Gates</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {codeFeatures.map((item) => {
                const isEnabled = Boolean(features[item.key]);
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    onClick={() => toggleFeature(item.key)}
                    className={`p-4 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition-all select-none ${
                      isEnabled
                        ? "bg-[#06070a] border-[#ffd700]/60 shadow-[0_0_15px_rgba(255,215,0,0.15)] hover:border-[#ffd700]"
                        : "bg-[#06070a]/60 border-slate-800 opacity-60 hover:opacity-90"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#c5a059]/15 border border-[#ffd700]/30 flex items-center justify-center text-[#ffd700] shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-cinzel font-bold text-white block">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-slate-400 font-sans block">{item.desc}</span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isEnabled ? (
                        <span className="text-xs font-cinzel font-bold text-[#ffd700] bg-[#c5a059]/20 px-3 py-1 rounded-full border border-[#ffd700]/50 shadow-[0_0_10px_rgba(255,215,0,0.25)]">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="text-xs font-cinzel font-bold text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-700">
                          DISABLED
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Group C: Tournament & Proctored Integrity */}
          <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-4 shadow-xl">
            <h3 className="text-xs font-cinzel font-bold text-[#ffd700] uppercase tracking-wider border-b border-[#c5a059]/30 pb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#ffd700]" />
              <span>3. Tournament Services &amp; Integrity Controls</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {integrityFeatures.map((item) => {
                const isEnabled = Boolean(features[item.key]);
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    onClick={() => toggleFeature(item.key)}
                    className={`p-4 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition-all select-none ${
                      isEnabled
                        ? "bg-[#06070a] border-[#ffd700]/60 shadow-[0_0_15px_rgba(255,215,0,0.15)] hover:border-[#ffd700]"
                        : "bg-[#06070a]/60 border-slate-800 opacity-60 hover:opacity-90"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#c5a059]/15 border border-[#ffd700]/30 flex items-center justify-center text-[#ffd700] shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-cinzel font-bold text-white block">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-slate-400 font-sans block">{item.desc}</span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isEnabled ? (
                        <span className="text-xs font-cinzel font-bold text-[#ffd700] bg-[#c5a059]/20 px-3 py-1 rounded-full border border-[#ffd700]/50 shadow-[0_0_10px_rgba(255,215,0,0.25)]">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="text-xs font-cinzel font-bold text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-700">
                          DISABLED
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
