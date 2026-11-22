"use client";

import React, { useEffect, useState } from "react";
import {
  Building,
  Save,
  CheckCircle2,
  Mail,
  Phone,
  Loader2,
  Sparkles,
  Calendar,
  Clock,
  Layers,
  Award,
  Scroll,
  Plus,
  Trash2,
  RefreshCw,
  Users,
  ShieldCheck,
  Flame,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";
import { GeneralSettings, LandingFeature, LandingMascot } from "@/types";

const defaultGeneralSettings: GeneralSettings = {
  eventName: "NATIONAL LEVEL CODATHAN 2k26",
  institutionName: "Ayya Nadar Janaki Ammal College (Autonomous)",
  departmentName: "Department of Computer Applications (MCA)",
  location: "Sivakasi - 626124, Tamil Nadu, India",
  contactEmail: "mca.codathan@anjac.ac.in",
  contactPhone: "+91 98421 55678",
  convenorName: "Dr. P. Murugesan, Head & Associate Professor",
  footerText: "© 2026 Department of Computer Applications, ANJAC. All rights reserved.",
  timezone: "Asia/Kolkata (IST)",

  heroBadge: "✦ NATIONAL LEVEL CODATHON ✦",
  eventDateString: "DECEMBER 10, 2026 • 120 MINUTES",
  countdownTargetIso: "2026-12-10T09:30:00+05:30",
  heroDescription:
    "Welcome to the official NATIONAL LEVEL CODATHAN 2k26 examination and competitive programming arena. Two-member teams battle on a single computer under strict live biometric scrutiny.",
  countdownTitle: "✦ THE GREAT TOURNAMENT COMMENCES IN ✦",

  statDuration: "120",
  statDurationUnit: "MINUTES",
  statDurationLabel: "Competition Duration",
  statTeamSize: "2",
  statTeamSizeUnit: "MEMBERS",
  statTeamSizeLabel: "Exact Team Size",
  statDevice: "1",
  statDeviceUnit: "PC / LAPTOP",
  statDeviceLabel: "Strict Shared Device",
  statTeamsCount: "34+",
  statTeamsLabel: "Collegiate Contenders",

  featuresBadge: "COMPETITION BLUEPRINT",
  featuresTitle: "Master Tournament Features",
  featuresSubtitle:
    "Engineered exclusively for fair, synchronized, and tamper-proof inter-collegiate competitive programming.",
  features: [
    {
      title: "Team of Exactly 2",
      desc: "Strict 2-member collegiate collaboration. One designated team leader submits the solution.",
      enforced: true,
    },
    {
      title: "One Computer Rule",
      desc: "All two members share one single PC or laptop. Single-device integrity strictly enforced.",
      enforced: true,
    },
    {
      title: "120-Minute Arena",
      desc: "Synchronized server-authoritative timer with continuous live autosave protection.",
      enforced: true,
    },
    {
      title: "Webcam Face Verification",
      desc: "Dual biometric verification against registered student college ID cards.",
      enforced: true,
    },
    {
      title: "C++ & Java Execution",
      desc: "High-performance code execution powered by verified OnlineCompiler integration.",
      enforced: false,
    },
    {
      title: "Hidden Test Evaluation",
      desc: "Final algorithmic ranking evaluated against hidden test suites on the secure backend.",
      enforced: false,
    },
  ],

  rulesBadge: "CODE OF CONDUCT & PROTOCOLS",
  rulesTitle: "Championship Rules & Protocols",
  decreeTitle: "Decree of Examination Integrity",
  decreeSubtitle: "AYYA NADAR JANAKI AMMAL COLLEGE • SIVAKASI",
  rulesList: [
    "Every team must consist of exactly two (2) currently enrolled college students.",
    "Only ONE shared PC or laptop is permitted per team throughout the 2-hour competition.",
    "All two registered members must complete individual face identity verification before exam entry.",
    "Only the registered Team Leader account can perform the final exam submission.",
    "All teams receive one common algorithmic problem of championship caliber.",
    "Server-authoritative timer: local clock tampering or page reloads will not extend competition time.",
    "Code is automatically saved every 30 seconds and upon each compilation test.",
  ],
  decreeSealText: "SEALED BY ORDER OF THE COMPETITION JURY",
  mascotLeft: {
    name: "Harry Potter",
    quote: "Courage, logic, and clean syntax conquer all.",
  },
  mascotRight: {
    name: "Hermione Granger",
    quote: "Study the test constraints; optimize every loop!",
  },

  ctaBadge: "ARENA READY",
  ctaTitle: "Are You Ready for NATIONAL LEVEL CODATHAN 2k26?",
  ctaSubtitle:
    "Ensure your 2-member squad is registered and has valid college photo IDs ready for facial verification.",

  footerDecrees: [
    "Exactly 2 members per team",
    "Strict 1 PC / Laptop per team",
    "120-minute server countdown",
    "Biometric face verification",
    "Leader-only final submission",
  ],
};

type SettingsTab = "identity" | "hero" | "stats" | "features" | "rules" | "cta";

export default function GeneralSettingsPage() {
  const [settings, setSettings] = useState<GeneralSettings>(defaultGeneralSettings);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SettingsTab>("identity");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config?.general) {
          setSettings({
            ...defaultGeneralSettings,
            ...data.config.general,
            features:
              data.config.general.features && data.config.general.features.length > 0
                ? data.config.general.features
                : defaultGeneralSettings.features,
            rulesList:
              data.config.general.rulesList && data.config.general.rulesList.length > 0
                ? data.config.general.rulesList
                : defaultGeneralSettings.rulesList,
            footerDecrees:
              data.config.general.footerDecrees && data.config.general.footerDecrees.length > 0
                ? data.config.general.footerDecrees
                : defaultGeneralSettings.footerDecrees,
            mascotLeft: data.config.general.mascotLeft || defaultGeneralSettings.mascotLeft,
            mascotRight: data.config.general.mascotRight || defaultGeneralSettings.mascotRight,
          });
        }
      })
      .catch((e) => console.error("Failed to load general settings:", e))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(null);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "general",
          data: settings,
          reason: "Administrator updated landing page dynamic data and general configuration",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess("Landing page & general configuration successfully saved and broadcast live!");
        setTimeout(() => setSaveSuccess(null), 4000);
      } else {
        modalAlert(data.error || "Failed to update configuration.", "Save Failed", "error");
      }
    } catch (e: any) {
      modalAlert(e.message || "Network error saving settings.", "Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const updateFeature = (index: number, field: keyof LandingFeature, value: any) => {
    const list = [...(settings.features || defaultGeneralSettings.features!)];
    list[index] = { ...list[index], [field]: value };
    setSettings({ ...settings, features: list });
  };

  const addRule = () => {
    const list = [...(settings.rulesList || [])];
    list.push("New examination rule or conduct protocol specification.");
    setSettings({ ...settings, rulesList: list });
  };

  const updateRule = (index: number, val: string) => {
    const list = [...(settings.rulesList || [])];
    list[index] = val;
    setSettings({ ...settings, rulesList: list });
  };

  const removeRule = (index: number) => {
    const list = [...(settings.rulesList || [])].filter((_, idx) => idx !== index);
    setSettings({ ...settings, rulesList: list });
  };

  const addFooterDecree = () => {
    const list = [...(settings.footerDecrees || [])];
    list.push("New competition decree item");
    setSettings({ ...settings, footerDecrees: list });
  };

  const updateFooterDecree = (index: number, val: string) => {
    const list = [...(settings.footerDecrees || [])];
    list[index] = val;
    setSettings({ ...settings, footerDecrees: list });
  };

  const removeFooterDecree = (index: number) => {
    const list = [...(settings.footerDecrees || [])].filter((_, idx) => idx !== index);
    setSettings({ ...settings, footerDecrees: list });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
      </div>
    );
  }

  const tabs: { id: SettingsTab; label: string; icon: any }[] = [
    { id: "identity", label: "1. Institution & Identity", icon: Building },
    { id: "hero", label: "2. Hero & Countdown", icon: Calendar },
    { id: "stats", label: "3. Quick Stats Cards", icon: Award },
    { id: "features", label: "4. Master Features", icon: Layers },
    { id: "rules", label: "5. Rules & Decree Scroll", icon: Scroll },
    { id: "cta", label: "6. Arena Ready & Footer", icon: Globe },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#c5a059]/30 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#ffd700] font-cinzel tracking-wider flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-[#ffd700]" />
            <span>General &amp; Landing Page Settings</span>
          </h1>
          <p className="text-xs text-slate-300 font-sans mt-1">
            Dynamically configure the landing page hero banner, live countdown, quick stats, competition blueprint cards, decree rules scroll, and institutional footer.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="cyan"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="!bg-[#ffd700] hover:!bg-[#e6c200] !text-[#06070a] font-cinzel font-bold shadow-[0_0_20px_rgba(255,215,0,0.4)] px-5 py-2.5"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-1.5" />
            )}
            <span>SAVE SETTINGS</span>
          </Button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-sans font-medium">{saveSuccess}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#c5a059]/25 scrollbar-thin">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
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

      {/* TAB 1: INSTITUTION & IDENTITY */}
      {activeTab === "identity" && (
        <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-6 shadow-xl">
          <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
              <Building className="w-4 h-4 text-[#ffd700]" />
              <span>Host Institution &amp; Contact Information</span>
            </h2>
            <span className="text-[11px] font-mono text-[#c5a059]">Reflected across Header &amp; Footer</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Event Title *
              </label>
              <input
                type="text"
                value={settings.eventName}
                onChange={(e) => setSettings({ ...settings, eventName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-cinzel font-bold text-sm focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. NATIONAL LEVEL CODATHAN 2k26"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Host Institution Name *
              </label>
              <input
                type="text"
                value={settings.institutionName}
                onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. Ayya Nadar Janaki Ammal College (Autonomous)"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Department Name *
              </label>
              <input
                type="text"
                value={settings.departmentName}
                onChange={(e) => setSettings({ ...settings, departmentName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. Department of Computer Applications (MCA)"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Campus Location *
              </label>
              <input
                type="text"
                value={settings.location}
                onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. Sivakasi - 626124, Tamil Nadu, India"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Staff Convener &amp; Designation *
              </label>
              <input
                type="text"
                value={settings.convenorName}
                onChange={(e) => setSettings({ ...settings, convenorName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. Dr. P. Murugesan, Head & Associate Professor"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Support Contact Email *
              </label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. mca.codathan@anjac.ac.in"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Support Contact Phone *
              </label>
              <input
                type="text"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. +91 98421 55678"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Official Timezone *
              </label>
              <input
                type="text"
                value={settings.timezone}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-mono text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. Asia/Kolkata (IST)"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Footer Copyright Text
              </label>
              <input
                type="text"
                value={settings.footerText}
                onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. © 2026 Department of Computer Applications, ANJAC. All rights reserved."
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HERO & COUNTDOWN */}
      {activeTab === "hero" && (
        <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-6 shadow-xl">
          <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#ffd700]" />
              <span>Hero Section &amp; Tournament Countdown</span>
            </h2>
            <span className="text-[11px] font-mono text-[#c5a059]">Landing Page Topmost Section</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Hero Subtitle / Category Badge
              </label>
              <input
                type="text"
                value={settings.heroBadge || ""}
                onChange={(e) => setSettings({ ...settings, heroBadge: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-sm focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. ✦ NATIONAL LEVEL CODATHON ✦"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                  Date &amp; Duration Display Text
                </label>
                <input
                  type="text"
                  value={settings.eventDateString || ""}
                  onChange={(e) => setSettings({ ...settings, eventDateString: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-cinzel font-bold text-xs focus:border-[#ffd700] focus:outline-none"
                  placeholder="e.g. JANUARY 10, 2026 • 120 MINUTES"
                />
              </div>

              <div>
                <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                  Countdown Target ISO Timestamp
                </label>
                <input
                  type="text"
                  value={settings.countdownTargetIso || ""}
                  onChange={(e) => setSettings({ ...settings, countdownTargetIso: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-mono text-xs focus:border-[#ffd700] focus:outline-none"
                  placeholder="e.g. 2026-01-10T09:30:00+05:30"
                />
                <p className="text-[10px] text-slate-400 mt-1 font-mono">
                  Format: YYYY-MM-DDTHH:mm:ss+05:30 (drives the 4 countdown boxes)
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Countdown Section Header Text
              </label>
              <input
                type="text"
                value={settings.countdownTitle || ""}
                onChange={(e) => setSettings({ ...settings, countdownTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="e.g. ✦ THE GREAT TOURNAMENT COMMENCES IN ✦"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1.5">
                Hero Description Paragraph
              </label>
              <textarea
                rows={3}
                value={settings.heroDescription || ""}
                onChange={(e) => setSettings({ ...settings, heroDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-slate-200 font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                placeholder="Welcome to the official NATIONAL LEVEL CODATHAN 2k26 examination..."
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: QUICK STATS */}
      {activeTab === "stats" && (
        <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-6 shadow-xl">
          <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
              <Award className="w-4 h-4 text-[#ffd700]" />
              <span>Championship Quick Stats (4 Glass Pillars)</span>
            </h2>
            <span className="text-[11px] font-mono text-[#c5a059]">Displayed next to Crest Emblem</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Stat 1: Duration */}
            <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-3">
              <span className="text-[11px] font-cinzel font-bold text-[#ffd700] uppercase">
                Pillar 1: Arena Duration
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settings.statDuration || "120"}
                  onChange={(e) => setSettings({ ...settings, statDuration: e.target.value })}
                  placeholder="Value (120)"
                  className="px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
                />
                <input
                  type="text"
                  value={settings.statDurationUnit || "MINUTES"}
                  onChange={(e) => setSettings({ ...settings, statDurationUnit: e.target.value })}
                  placeholder="Unit (MINUTES)"
                  className="px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-cinzel text-xs"
                />
              </div>
              <input
                type="text"
                value={settings.statDurationLabel || "Competition Duration"}
                onChange={(e) => setSettings({ ...settings, statDurationLabel: e.target.value })}
                placeholder="Label"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>

            {/* Stat 2: Team Size */}
            <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-3">
              <span className="text-[11px] font-cinzel font-bold text-[#ffd700] uppercase">
                Pillar 2: Team Size
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settings.statTeamSize || "3"}
                  onChange={(e) => setSettings({ ...settings, statTeamSize: e.target.value })}
                  placeholder="Value (3)"
                  className="px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
                />
                <input
                  type="text"
                  value={settings.statTeamSizeUnit || "MEMBERS"}
                  onChange={(e) => setSettings({ ...settings, statTeamSizeUnit: e.target.value })}
                  placeholder="Unit (MEMBERS)"
                  className="px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-cinzel text-xs"
                />
              </div>
              <input
                type="text"
                value={settings.statTeamSizeLabel || "Exact Team Size"}
                onChange={(e) => setSettings({ ...settings, statTeamSizeLabel: e.target.value })}
                placeholder="Label"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>

            {/* Stat 3: Device */}
            <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-3">
              <span className="text-[11px] font-cinzel font-bold text-[#ffd700] uppercase">
                Pillar 3: Shared Device
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settings.statDevice || "1"}
                  onChange={(e) => setSettings({ ...settings, statDevice: e.target.value })}
                  placeholder="Value (1)"
                  className="px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
                />
                <input
                  type="text"
                  value={settings.statDeviceUnit || "PC / LAPTOP"}
                  onChange={(e) => setSettings({ ...settings, statDeviceUnit: e.target.value })}
                  placeholder="Unit (PC / LAPTOP)"
                  className="px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-cinzel text-xs"
                />
              </div>
              <input
                type="text"
                value={settings.statDeviceLabel || "Strict Shared Device"}
                onChange={(e) => setSettings({ ...settings, statDeviceLabel: e.target.value })}
                placeholder="Label"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>

            {/* Stat 4: Teams Count */}
            <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-3">
              <span className="text-[11px] font-cinzel font-bold text-[#ffd700] uppercase">
                Pillar 4: Teams Contenders
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settings.statTeamsCount || "34+"}
                  onChange={(e) => setSettings({ ...settings, statTeamsCount: e.target.value })}
                  placeholder="Value (34+)"
                  className="px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
                />
                <span className="flex items-center px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-cinzel text-xs font-bold">
                  TEAMS
                </span>
              </div>
              <input
                type="text"
                value={settings.statTeamsLabel || "Collegiate Contenders"}
                onChange={(e) => setSettings({ ...settings, statTeamsLabel: e.target.value })}
                placeholder="Label"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MASTER FEATURES */}
      {activeTab === "features" && (
        <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-6 shadow-xl">
          <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#ffd700]" />
              <span>Master Tournament Features (6 Pillars)</span>
            </h2>
            <span className="text-[11px] font-mono text-[#c5a059]">Competition Blueprint Section</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Section Category Badge
              </label>
              <input
                type="text"
                value={settings.featuresBadge || "COMPETITION BLUEPRINT"}
                onChange={(e) => setSettings({ ...settings, featuresBadge: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Section Heading
              </label>
              <input
                type="text"
                value={settings.featuresTitle || "Master Tournament Features"}
                onChange={(e) => setSettings({ ...settings, featuresTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Section Subtitle
              </label>
              <input
                type="text"
                value={settings.featuresSubtitle || ""}
                onChange={(e) => setSettings({ ...settings, featuresSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>
          </div>

          {/* 6 Feature Cards List */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-cinzel font-bold text-[#ffd700] uppercase tracking-wider">
              Feature Cards (Editable)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(settings.features || defaultGeneralSettings.features!).map((card, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-cinzel font-bold text-[#c5a059]">Card #{idx + 1}</span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-cinzel text-slate-300">
                      <input
                        type="checkbox"
                        checked={card.enforced !== false}
                        onChange={(e) => updateFeature(idx, "enforced", e.target.checked)}
                        className="rounded border-[#c5a059] text-[#ffd700] focus:ring-0"
                      />
                      <span>Enforced</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => updateFeature(idx, "title", e.target.value)}
                    placeholder="Card Title"
                    className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
                  />
                  <textarea
                    rows={2}
                    value={card.desc}
                    onChange={(e) => updateFeature(idx, "desc", e.target.value)}
                    placeholder="Card Description"
                    className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: RULES & DECREE SCROLL */}
      {activeTab === "rules" && (
        <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-6 shadow-xl">
          <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
              <Scroll className="w-4 h-4 text-[#ffd700]" />
              <span>Championship Rules &amp; Protocols (Decree Scroll)</span>
            </h2>
            <span className="text-[11px] font-mono text-[#c5a059]">Decree Scroll &amp; Coder Mascots</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Section Category Badge
              </label>
              <input
                type="text"
                value={settings.rulesBadge || "CODE OF CONDUCT & PROTOCOLS"}
                onChange={(e) => setSettings({ ...settings, rulesBadge: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Section Main Title
              </label>
              <input
                type="text"
                value={settings.rulesTitle || "Championship Rules & Protocols"}
                onChange={(e) => setSettings({ ...settings, rulesTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Scroll Decree Header Title
              </label>
              <input
                type="text"
                value={settings.decreeTitle || "Decree of Examination Integrity"}
                onChange={(e) => setSettings({ ...settings, decreeTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-cinzel font-bold text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Scroll Decree Subtitle (Institution)
              </label>
              <input
                type="text"
                value={settings.decreeSubtitle || "AYYA NADAR JANAKI AMMAL COLLEGE • SIVAKASI"}
                onChange={(e) => setSettings({ ...settings, decreeSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-white font-cinzel font-bold text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                Decree Seal Footer Text
              </label>
              <input
                type="text"
                value={settings.decreeSealText || "SEALED BY ORDER OF THE COMPETITION JURY"}
                onChange={(e) => setSettings({ ...settings, decreeSealText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
              />
            </div>
          </div>

          {/* Rules List §1 - §7 */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-cinzel font-bold text-[#ffd700] uppercase tracking-wider">
                Decree Rules List (§1 to §{settings.rulesList?.length || 7})
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRule}
                className="text-xs !border-[#c5a059]/50 hover:!border-[#ffd700]"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Rule
              </Button>
            </div>

            <div className="space-y-2.5">
              {(settings.rulesList || []).map((rule, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="font-cinzel font-bold text-[#ffd700] w-8 text-center shrink-0">
                    §{idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={rule}
                    onChange={(e) => updateRule(idx, e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#06070a] border border-[#c5a059]/40 text-slate-200 font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeRule(idx)}
                    className="p-2 rounded-lg text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Mascot Quotes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#c5a059]/25">
            <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
              <span className="text-xs font-cinzel font-bold text-[#ffd700]">Left Mascot (Avatar 1)</span>
              <input
                type="text"
                value={settings.mascotLeft?.name || "Harry Potter"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mascotLeft: { ...(settings.mascotLeft || { quote: "" }), name: e.target.value },
                  })
                }
                placeholder="Name"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-cinzel text-xs font-bold"
              />
              <input
                type="text"
                value={settings.mascotLeft?.quote || "Courage, logic, and clean syntax conquer all."}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mascotLeft: { ...(settings.mascotLeft || { name: "" }), quote: e.target.value },
                  })
                }
                placeholder="Quote"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-2">
              <span className="text-xs font-cinzel font-bold text-[#ffd700]">Right Mascot (Avatar 2)</span>
              <input
                type="text"
                value={settings.mascotRight?.name || "Hermione Granger"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mascotRight: { ...(settings.mascotRight || { quote: "" }), name: e.target.value },
                  })
                }
                placeholder="Name"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-white font-cinzel text-xs font-bold"
              />
              <input
                type="text"
                value={settings.mascotRight?.quote || "Study the test constraints; optimize every loop!"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mascotRight: { ...(settings.mascotRight || { name: "" }), quote: e.target.value },
                  })
                }
                placeholder="Quote"
                className="w-full px-3 py-2 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: ARENA READY & FOOTER DECREES */}
      {activeTab === "cta" && (
        <div className="p-6 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/40 space-y-6 shadow-xl">
          <div className="border-b border-[#c5a059]/30 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#ffd700] font-cinzel flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#ffd700]" />
              <span>Arena Ready CTA &amp; Footer Decrees</span>
            </h2>
            <span className="text-[11px] font-mono text-[#c5a059]">Pre-Footer Call to Action &amp; Footer Decrees</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                CTA Category Badge
              </label>
              <input
                type="text"
                value={settings.ctaBadge || "ARENA READY"}
                onChange={(e) => setSettings({ ...settings, ctaBadge: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                CTA Main Title
              </label>
              <input
                type="text"
                value={settings.ctaTitle || "Are You Ready for NATIONAL LEVEL CODATHAN 2k26?"}
                onChange={(e) => setSettings({ ...settings, ctaTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-[#ffd700] font-cinzel font-bold text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-cinzel font-semibold text-slate-300 mb-1">
                CTA Subtitle / Registration Advice
              </label>
              <textarea
                rows={2}
                value={settings.ctaSubtitle || ""}
                onChange={(e) => setSettings({ ...settings, ctaSubtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06070a] border border-[#c5a059]/40 text-slate-300 font-sans text-xs"
              />
            </div>
          </div>

          {/* Footer Decrees List */}
          <div className="space-y-3 pt-4 border-t border-[#c5a059]/25">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-cinzel font-bold text-[#ffd700] uppercase tracking-wider">
                Footer Competition Decrees (Bullet Points)
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addFooterDecree}
                className="text-xs !border-[#c5a059]/50 hover:!border-[#ffd700]"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Decree Bullet
              </Button>
            </div>

            <div className="space-y-2.5">
              {(settings.footerDecrees || []).map((decree, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="text-[#ffd700] text-sm">✦</span>
                  <input
                    type="text"
                    value={decree}
                    onChange={(e) => updateFooterDecree(idx, e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#06070a] border border-[#c5a059]/40 text-slate-200 font-sans text-xs focus:border-[#ffd700] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeFooterDecree(idx)}
                    className="p-2 rounded-lg text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
