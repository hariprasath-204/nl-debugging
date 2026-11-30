"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Shield,
  Laptop,
  AlertTriangle,
  ArrowRight,
  Lock,
  Loader2,
  Sparkles,
  KeyRound,
  X,
} from "lucide-react";
import { modalAlert } from "@/components/ui/modal-popup";

export default function LoginPage() {
  const router = useRouter();

  const [teamId, setTeamId] = useState("");
  const [leaderIdentifier, setLeaderIdentifier] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTeamLoginDisabled, setIsTeamLoginDisabled] = useState(false);

  // Popup Modal Error State
  const [popupError, setPopupError] = useState<{ title: string; message: string } | null>(null);

  // Generate or read stable browser device fingerprint
  const [deviceId, setDeviceId] = useState<string>("");

  useEffect(() => {
    let id = localStorage.getItem("debugging_device_id");
    if (!id) {
      id = `dev-${Math.random().toString(36).substring(2, 10)}-${Date.now()}`;
      localStorage.setItem("debugging_device_id", id);
    }
    setDeviceId(id);

    // Clean any legacy persistent candidate tokens so the login form is always presented
    localStorage.removeItem("debugging_team_id");
    localStorage.removeItem("debugging_session_token");
    localStorage.removeItem("debugging_team_data");

    // Check if team login is globally enabled via config and fetch duration
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          if (data.config.features?.teamLogin === false) {
            setIsTeamLoginDisabled(true);
          }
        }
      })
      .catch((e) => console.error("Config check error:", e));
  }, []);

  const showPopup = (title: string, message: string) => {
    setPopupError({ title, message });
    modalAlert(message, title, "error").catch(() => {});
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation checks with Popup Message Box
    if (!teamId.trim() && !leaderIdentifier.trim()) {
      showPopup("Missing Credentials", "Please enter both your Team ID and Leader Registration Number to enter the examination arena.");
      return;
    }
    if (!teamId.trim()) {
      showPopup("Team ID Required", "Please enter your assigned Team ID (e.g. COD26-T01) to continue.");
      return;
    }
    if (!leaderIdentifier.trim()) {
      showPopup("Password Required", "Please enter your Leader Registration Number as your password.");
      return;
    }

    setIsLoading(true);

    const activeDeviceId =
      deviceId ||
      (typeof window !== "undefined" ? localStorage.getItem("debugging_device_id") : "") ||
      `dev-${Date.now()}`;
    const activeToken =
      typeof window !== "undefined"
        ? sessionStorage.getItem("debugging_session_token") || localStorage.getItem("debugging_session_token")
        : undefined;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: teamId.trim(),
          leaderIdentifier: leaderIdentifier.trim(),
          deviceId: activeDeviceId,
          sessionToken: activeToken,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.code === "DEVICE_LOCKED" || data.code === "ALREADY_LOGGED_IN") {
          showPopup(
            "Session Already Active",
            "This squad is currently active on another device! Exactly ONE PC or laptop is permitted per team. If you require session recovery, please contact the Lab Invigilator or Event Admin."
          );
        } else {
          showPopup(
            "Authentication Failed",
            data.error || "Invalid Team ID or Leader Registration Number. Please verify your credentials."
          );
        }
        setIsLoading(false);
        return;
      }

      // Store authenticated team session in sessionStorage for active browser lifecycle
      sessionStorage.setItem("debugging_team_id", data.team.id);
      sessionStorage.setItem("debugging_session_token", data.team.sessionToken);
      localStorage.removeItem("debugging_team_id");
      localStorage.removeItem("debugging_session_token");
      localStorage.removeItem("debugging_team_data");

      // Navigate directly to Examination Instructions
      router.push("/exam/instructions");
    } catch (err: any) {
      showPopup("Network Error", err.message || "Failed to reach authentication server. Please check your connection and try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-4 bg-transparent relative overflow-hidden h-screen max-h-screen">
      {/* Modal Popup Message Box for Invalid Field Data or Errors */}
      {popupError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-[#0c1020] border-2 border-[#ffd700] p-6 shadow-[0_0_50px_rgba(255,215,0,0.35)] space-y-4 text-center relative">
            <button
              onClick={() => setPopupError(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-white transition-colors p-1"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/50 flex items-center justify-center mx-auto text-rose-400">
              <AlertTriangle className="w-6 h-6 text-[#ffd700]" />
            </div>
            <h3 className="font-cinzel text-lg font-bold text-[#ffd700] tracking-wider">
              {popupError.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans px-2">
              {popupError.message}
            </p>
            <button
              type="button"
              onClick={() => setPopupError(null)}
              className="btn-ww-primary w-full py-2.5 rounded-lg text-xs font-cinzel font-bold tracking-widest uppercase mt-2 shadow-[0_4px_20px_rgba(255,215,0,0.3)]"
            >
              ACKNOWLEDGE
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container - Compact Single Page Fit */}
      <div className="max-w-5xl xl:max-w-6xl w-full space-y-3 sm:space-y-4 relative z-10 my-auto">
        {/* Prestige Header & Branding */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex flex-col items-center justify-center px-6 sm:px-10 py-2 sm:py-2.5 rounded-xl border-2 border-[#ffd700]/60 bg-gradient-to-b from-[#161c2e]/98 via-[#0e1220]/98 to-[#080a14]/98 backdrop-blur-xl shadow-[0_0_25px_rgba(255,215,0,0.2)] text-center space-y-0.5">
            <span className="font-cinzel text-xs sm:text-sm md:text-base font-black uppercase tracking-wider text-[#ffd700] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              AYYA NADAR JANAKI AMMAL COLLEGE (AUTONOMOUS)
            </span>
            <span className="font-cinzel text-[10px] sm:text-xs text-amber-200/95 font-bold tracking-wide">
              DEPARTMENT OF COMPUTER APPLICATIONS (UG AND PG)
            </span>
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-cinzel font-extrabold text-[#ffd700] tracking-wider drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              Debugging Authentication
            </h1>
          </div>
        </div>

        {/* TEAM LOGIN DISABLED BANNER */}
        {isTeamLoginDisabled && (
          <div className="p-3 rounded-xl bg-amber-950/80 border border-amber-500/60 text-amber-200 text-xs flex items-center gap-3 shadow-xl max-w-xl mx-auto">
            <Lock className="w-4 h-4 shrink-0 text-amber-400" />
            <div className="text-left">
              <span className="font-cinzel font-bold text-amber-300 tracking-wide block">
                CANDIDATE SIGN-IN RESTRICTED
              </span>
              <span className="font-sans text-[11px]">
                Candidate login is temporarily locked by the Event Administrator.
              </span>
            </div>
          </div>
        )}

        {/* Boy Guide on Left, Centered Login Form */}
        <div className="relative w-full flex flex-col lg:block items-center justify-center">
          {/* Left Column: Guide Avatar (Compact) */}
          <div className="hidden lg:flex lg:absolute lg:left-0 xl:left-6 lg:top-1/2 lg:-translate-y-1/2 flex-col items-center justify-center select-none space-y-2.5 z-20">
            {/* Speech bubble */}
            <div className="relative w-full max-w-[230px] bg-gradient-to-br from-[#181d30]/95 via-[#0e111d]/98 to-[#090b14]/98 border border-[#ffd700]/60 rounded-xl p-3 shadow-[0_10px_25px_rgba(0,0,0,0.8),0_0_15px_rgba(255,215,0,0.2)] text-left backdrop-blur-md">
              <div className="flex items-center justify-between text-[10px] font-cinzel font-bold text-[#ffd700] tracking-wider pb-1 border-b border-[#c5a059]/30">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#ffd700]" />
                  Arena Guide
                </span>
                <span className="text-[9px] text-emerald-400 font-sans font-semibold">Guide</span>
              </div>
              <p className="font-sans text-[11px] text-slate-100 leading-snug pt-1.5 font-medium">
                Enter Team ID and Leader Registration No to enter the event.
              </p>
              {/* Pointer pointing down */}
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#0e111d] border-r border-b border-[#ffd700]/60 transform rotate-45" />
            </div>

            {/* Boy Avatar */}
            <div className="relative w-28 h-36 sm:w-32 sm:h-44 transition-transform duration-500 hover:scale-105">
              <Image
                src="/hp-assets/harry-chibi.png"
                alt="Guide Avatar"
                fill
                sizes="128px"
                className="object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)] drop-shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                priority
              />
            </div>
          </div>

          {/* Centered Grand Arena Gateway Form - Zero Top Gap */}
          <div className="w-full max-w-md mx-auto relative rounded-2xl bg-[#0b0e1cee]/90 border-2 border-[#c5a059]/40 backdrop-blur-2xl p-4 sm:p-6 pt-2.5 sm:pt-3 space-y-4 shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_40px_rgba(197,160,89,0.18)] z-10">
            {/* Ornate Gold Filigree Corners */}
            <span className="absolute top-2 left-2.5 text-[#ffd700]/70 font-cinzel text-xs select-none pointer-events-none">
              ✦
            </span>
            <span className="absolute top-2 right-2.5 text-[#ffd700]/70 font-cinzel text-xs select-none pointer-events-none">
              ✦
            </span>
            <span className="absolute bottom-2 left-2.5 text-[#ffd700]/70 font-cinzel text-xs select-none pointer-events-none">
              ✦
            </span>
            <span className="absolute bottom-2 right-2.5 text-[#ffd700]/70 font-cinzel text-xs select-none pointer-events-none">
              ✦
            </span>

            {/* Card Top Title Ornament - Snug to Top */}
            <div className="flex items-center justify-center gap-2.5 border-b border-[#c5a059]/25 pb-2.5 pt-0">
              <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#ffd700]" />
              <span className="text-[11px] sm:text-xs font-cinzel font-bold text-[#ffd700] tracking-widest uppercase flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-[#ffd700]" />
                ENTER THE ARENA GATEWAY
                <Sparkles className="w-3 h-3 text-[#ffd700]" />
              </span>
              <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#ffd700]" />
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5">
              {/* Input 1: Assigned Team ID (No helper text) */}
              <div className="space-y-1">
                <label className="flex items-center justify-between font-cinzel text-[11px] font-bold text-[#e7ca7a] tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#ffd700]" />
                    TEAM ID *
                  </span>
                </label>

                <div className="relative">
                  <input
                    type="text"
                    value={teamId}
                    onChange={(e) => setTeamId(e.target.value.toUpperCase())}
                    placeholder="e.g. COD26-T01"
                    className="w-full px-3.5 py-2.5 rounded-lg text-white font-mono text-sm uppercase placeholder:normal-case placeholder:font-sans bg-[#0c0e15] border border-[#c5a059]/40 hover:border-[#ffd700]/60 focus:outline-none focus:border-[#ffd700] focus:ring-2 focus:ring-[#ffd700]/40 transition-all duration-300"
                  />
                </div>
              </div>

              {/* Input 2: Leader Registration No as Password (No helper text) */}
              <div className="space-y-1">
                <label className="flex items-center justify-between font-cinzel text-[11px] font-bold text-[#e7ca7a] tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#ffd700]" />
                    LEADER REGISTRATION NO (PASSWORD) *
                  </span>
                </label>

                <div className="relative">
                  <input
                    type="text"
                    value={leaderIdentifier}
                    onChange={(e) => setLeaderIdentifier(e.target.value)}
                    placeholder="e.g. 24MCA001"
                    className="w-full px-3.5 py-2.5 rounded-lg text-white text-sm bg-[#0c0e15] border border-[#c5a059]/40 hover:border-[#ffd700]/60 focus:outline-none focus:border-[#ffd700] focus:ring-2 focus:ring-[#ffd700]/40 transition-all duration-300"
                  />
                </div>
              </div>

              {/* Strict Notice (Compact) */}
              <div className="p-2.5 rounded-lg bg-[#121624] border border-[#c5a059]/30 text-xs text-slate-300 flex items-start gap-2 shadow-inner">
                <Lock className="w-3.5 h-3.5 text-[#ffd700] shrink-0 mt-0.5" />
                <span className="font-sans leading-relaxed text-[10.5px]">
                  <strong className="text-[#ffd700] font-cinzel">Strict Ward:</strong> Logging in binds this computer to your team&apos;s active exam session.
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || isTeamLoginDisabled}
                className={`btn-ww-primary w-full py-2.5 sm:py-3 rounded-xl text-xs tracking-widest uppercase flex items-center justify-center gap-2 font-cinzel font-bold shadow-[0_8px_25px_rgba(197,160,89,0.35)] hover:shadow-[0_12px_35px_rgba(255,215,0,0.5)] ${
                  isTeamLoginDisabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Squad Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>AUTHENTICATE &amp; ENTER ARENA</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
