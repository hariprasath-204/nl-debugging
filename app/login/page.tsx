"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import {
  Shield,
  Laptop,
  AlertTriangle,
  ArrowRight,
  Lock,
  Loader2,
  Users,
  Sparkles,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [teamId, setTeamId] = useState("");
  const [leaderIdentifier, setLeaderIdentifier] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAlreadyLoggedInError, setIsAlreadyLoggedInError] = useState(false);

  // Generate or read stable browser device fingerprint
  const [deviceId, setDeviceId] = useState<string>("");

  useEffect(() => {
    let id = localStorage.getItem("codathan_device_id");
    if (!id) {
      id = `dev-${Math.random().toString(36).substring(2, 10)}-${Date.now()}`;
      localStorage.setItem("codathan_device_id", id);
    }
    setDeviceId(id);

    // If candidate has an existing active session token, verify and seamlessly redirect
    const savedTeamId = sessionStorage.getItem("codathan_team_id") || localStorage.getItem("codathan_team_id");
    const savedToken = sessionStorage.getItem("codathan_session_token") || localStorage.getItem("codathan_session_token");

    if (savedTeamId && savedToken) {
      fetch("/api/auth/verify-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: savedTeamId, token: savedToken }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.team) {
            const allVerified = data.team.members?.every((m: any) => m.verified);
            if (allVerified) {
              router.push("/exam/instructions");
            } else {
              router.push("/verify");
            }
          }
        })
        .catch(() => {});
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsAlreadyLoggedInError(false);

    if (!teamId.trim() || !leaderIdentifier.trim()) {
      setErrorMessage("Please enter both your Team ID and Leader Email/Register Number.");
      return;
    }

    setIsLoading(true);

    const activeDeviceId =
      deviceId ||
      (typeof window !== "undefined" ? localStorage.getItem("codathan_device_id") : "") ||
      `dev-${Date.now()}`;
    const activeToken =
      typeof window !== "undefined"
        ? sessionStorage.getItem("codathan_session_token") || localStorage.getItem("codathan_session_token")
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
          setIsAlreadyLoggedInError(true);
        } else {
          setErrorMessage(data.error || "Login failed.");
        }
        setIsLoading(false);
        return;
      }

      // Store authenticated team session tokens only (authoritative data is kept in Firebase)
      sessionStorage.setItem("codathan_team_id", data.team.id);
      sessionStorage.setItem("codathan_session_token", data.team.sessionToken);
      localStorage.setItem("codathan_team_id", data.team.id);
      localStorage.setItem("codathan_session_token", data.team.sessionToken);
      localStorage.removeItem("codathan_team_data");

      // Seamless Candidate Workflow: If already verified, go directly to Instructions; otherwise to Verification
      const allVerified = data.team.members?.every((m: any) => m.verified);
      if (allVerified) {
        router.push("/exam/instructions");
      } else {
        router.push("/verify");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Network error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#06070a] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="ember-particle w-1.5 h-1.5 left-[20%] [animation:emberRise_7s_linear_infinite]" />
        <div className="ember-particle w-2 h-2 left-[75%] [animation:emberRise_10s_linear_infinite_1s]" />
      </div>

      <div className="max-w-md w-full space-y-6 relative z-10">
        {/* Branding & Title */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block">
            <div className="relative h-14 w-48 mx-auto">
              <Image
                src="/hp-assets/codathon-gold-logo.png"
                alt="NL- CODATHAN 2k26"
                fill
                priority
                sizes="192px"
                className="object-contain drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]"
              />
            </div>
          </Link>
          <div className="ww-category-badge mt-2">ARENA ENTRANCE PORTAL</div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-[#ffd700] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            Team Authentication
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Sign in to access your designated {siteConfig.name} workspace.
          </p>
        </div>

        {/* ALREADY LOGGED IN BANNER */}
        {isAlreadyLoggedInError && (
          <div className="p-6 rounded-xl bg-[#2a0808]/95 border-2 border-rose-500 shadow-2xl text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-rose-600/20 text-rose-300 flex items-center justify-center mx-auto border border-rose-500/40">
              <Laptop className="w-6 h-6" />
            </div>
            <h2 className="font-cinzel text-base font-extrabold text-white tracking-widest uppercase">
              ALREADY LOGGED IN ON ANOTHER DEVICE!
            </h2>
            <p className="text-xs text-rose-200 leading-relaxed font-sans">
              This squad is active on another machine. Exactly ONE PC or laptop is permitted per team.
            </p>
            <div className="pt-2 text-[11px] text-rose-300 font-sans">
              Need session recovery? Ask the Lab Invigilator or Admin to reset your device token.
            </div>
          </div>
        )}

        {errorMessage && !isAlreadyLoggedInError && (
          <div className="p-4 rounded-lg bg-rose-950/70 border border-rose-800 text-rose-300 text-xs flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form (ww-card style) */}
        <div className="ww-card p-6 sm:p-8 space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
                Assigned Team ID *
              </label>
              <input
                type="text"
                required
                value={teamId}
                onChange={(e) => setTeamId(e.target.value.toUpperCase())}
                placeholder="e.g. COD27-T01"
                className="w-full px-3.5 py-2.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-white font-mono text-sm uppercase placeholder:normal-case placeholder:font-sans focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Found on your registration confirmation decree.
              </span>
            </div>

            <div>
              <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
                Leader Email or Register Number *
              </label>
              <input
                type="text"
                required
                value={leaderIdentifier}
                onChange={(e) => setLeaderIdentifier(e.target.value)}
                placeholder="e.g. 24MCA001 or leader@anjac.ac.in"
                className="w-full px-3.5 py-2.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-white text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
              />
            </div>

            {/* Strict Notice */}
            <div className="p-3 rounded bg-[#131722] border border-[#c5a059]/25 text-[11px] text-slate-300 flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#ffd700] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#ffd700]">Strict Ward:</strong> Logging in binds this computer to your team session. Secondary computers will be blocked.
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-ww-primary w-full py-3.5 rounded text-xs tracking-widest uppercase flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>AUTHENTICATE &amp; ENTER</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Helper links */}
          <div className="text-center font-cinzel text-xs pt-3 border-t border-[#c5a059]/20 flex items-center justify-between text-[#e7ca7a]">
            <Link href="/register" className="hover:text-[#ffd700] transition-colors">
              New Registration
            </Link>
            <Link href="/admin/login" className="hover:text-[#ffd700] transition-colors">
              Staff Portal
            </Link>
          </div>
        </div>

        {/* Quick-Fill Sample Credentials Card for Testing */}
        <div className="p-4 rounded-xl bg-[#0c0e15]/90 border border-[#c5a059]/30 text-xs text-slate-400 space-y-2">
          <span className="font-cinzel text-xs font-bold text-[#ffd700] block">
            Approved Squad (Sample Demo):
          </span>
          <div className="flex items-center justify-between bg-[#131722] p-2 rounded border border-[#c5a059]/20 font-mono text-[11px] text-[#e7ca7a]">
            <span>Team ID: COD27-T01</span>
            <span>Leader Reg: 24MCA001</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setTeamId("COD27-T01");
              setLeaderIdentifier("24MCA001");
            }}
            className="text-[11px] text-[#ffd700] hover:underline cursor-pointer font-cinzel font-semibold"
          >
            ✦ Click to auto-fill sample squad credentials
          </button>
        </div>
      </div>
    </div>
  );
}
