"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import {
  Clock,
  Users,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Play,
  Crown,
  Laptop,
  LogOut,
  Building,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TeamDashboard() {
  const router = useRouter();
  const [team, setTeam] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [durationMinutes, setDurationMinutes] = useState<number>(120);
  const [eventStatus, setEventStatus] = useState<string>("ready_to_start");

  useEffect(() => {
    const teamId = sessionStorage.getItem("codathan_team_id") || localStorage.getItem("codathan_team_id");
    const token = sessionStorage.getItem("codathan_session_token") || localStorage.getItem("codathan_session_token");

    if (!teamId || !token) {
      router.push("/login");
      return;
    }

    // Always fetch live authoritative team data from Firebase via server API
    fetch("/api/auth/verify-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId, token }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.team) {
          setTeam(data.team);
        } else if (data.code === "INVALID_TOKEN" || data.code === "ALREADY_LOGGED_IN") {
          router.push("/login");
        }
      })
      .catch((err) => {
        console.warn("Dashboard session fetch warning:", err);
      })
      .finally(() => setIsLoading(false));

    // Fetch dynamic event status and duration
    fetch(`/api/exam/status?teamId=${teamId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          if (data.durationMinutes) setDurationMinutes(data.durationMinutes);
          if (data.eventStatus) setEventStatus(data.eventStatus);
        }
      })
      .catch(() => {});
  }, [router]);

  const handleLogout = async () => {
    try {
      const teamId = localStorage.getItem("codathan_team_id");
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId }),
      });
    } catch (e) {}

    sessionStorage.removeItem("codathan_team_id");
    sessionStorage.removeItem("codathan_session_token");
    localStorage.removeItem("codathan_team_id");
    localStorage.removeItem("codathan_session_token");
    localStorage.removeItem("codathan_team_data");
    router.push("/login");
  };

  if (isLoading || !team) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh] bg-[#06070a]">
        <div className="w-8 h-8 border-2 border-[#ffd700] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const allVerified = team.members?.every((m: any) => m.verified);

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-8 bg-[#06070a] text-slate-200">
      {/* Top Banner (ww-card style) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 ww-card">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="font-cinzel font-bold text-2xl text-[#ffd700] drop-shadow-[0_2px_8px_rgba(255,215,0,0.4)]">
              {team.teamName}
            </span>
            <span className="px-3 py-0.5 rounded text-xs font-mono font-bold bg-[#c5a059]/15 text-[#ffd700] border border-[#ffd700]/40">
              {team.id}
            </span>
          </div>
          <p className="text-xs text-slate-300 font-sans flex items-center gap-1.5 pt-0.5">
            <Building className="w-3.5 h-3.5 text-[#ffd700]" />
            {team.collegeName} • {team.department}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleLogout}
            className="btn-ww-secondary !py-2 !px-4 !text-xs font-cinzel rounded flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>DISMISS SESSION</span>
          </button>
        </div>
      </div>

      {/* Status Indicators Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Verification Status */}
        <div className="p-5 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30 space-y-2">
          <span className="font-cinzel text-xs text-[#e7ca7a] block font-bold tracking-wider">
            Biometric Gate
          </span>
          <div className="flex items-center gap-2">
            {allVerified ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-sm font-bold text-emerald-400 font-cinzel">All 3 Verified</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-amber-400" />
                <span className="text-sm font-bold text-amber-400 font-cinzel">Action Required</span>
              </>
            )}
          </div>
          {!allVerified && (
            <Link href="/verify" className="text-xs text-[#ffd700] hover:underline block pt-1 font-sans">
              Complete Face Verification →
            </Link>
          )}
        </div>

        {/* Device Lock Status */}
        <div className="p-5 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30 space-y-2">
          <span className="font-cinzel text-xs text-[#e7ca7a] block font-bold tracking-wider">
            One-PC Restriction
          </span>
          <div className="flex items-center gap-2">
            <Laptop className="w-5 h-5 text-[#ffd700]" />
            <span className="text-sm font-bold text-white font-cinzel">Device Ward Active</span>
          </div>
          <p className="text-[11px] text-slate-400 font-sans">Only this computer is authorized.</p>
        </div>

        {/* Duration */}
        <div className="p-5 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30 space-y-2">
          <span className="font-cinzel text-xs text-[#e7ca7a] block font-bold tracking-wider">
            Competition Duration
          </span>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#ffd700]" />
            <span className="text-sm font-bold text-[#ffd700] font-mono">{durationMinutes} Minutes</span>
          </div>
          <p className="text-[11px] text-slate-400 font-sans">
            {eventStatus === "live" ? (
              <span className="text-emerald-400 font-bold">Event is LIVE NOW</span>
            ) : eventStatus === "ended" ? (
              <span className="text-slate-500 font-bold">Event has ENDED</span>
            ) : (
              "Server-authoritative timer."
            )}
          </p>
        </div>
      </div>

      {/* Three Members Showcase */}
      <div className="space-y-4">
        <h3 className="font-cinzel text-sm font-bold text-[#ffd700] uppercase tracking-wider flex items-center gap-2">
          <Users className="w-4 h-4 text-[#ffd700]" /> Registered Triad Roster
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {team.members.map((m: any, idx: number) => (
            <div
              key={idx}
              className="ww-card p-4 flex items-center gap-4"
            >
              <div className="w-14 h-16 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 overflow-hidden shrink-0 relative">
                {m.photoUrl ? (
                  <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 font-sans">
                    No Pic
                  </div>
                )}
              </div>

              <div className="truncate space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-cinzel text-sm font-bold text-slate-100 truncate block">
                    {m.name}
                  </span>
                  {m.isLeader && (
                    <span title="Team Leader">
                      <Crown className="w-3.5 h-3.5 text-[#ffd700] shrink-0" />
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400 block font-mono">{m.registerNumber}</span>
                <div className="flex items-center gap-1 text-[11px] font-sans">
                  {m.verified ? (
                    <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Biometric Verified
                    </span>
                  ) : (
                    <span className="text-amber-400 font-medium">Pending Verification</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Examination Gate Controls */}
      <div className="p-8 ww-card flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="ww-category-badge">ARENA ACCESS GATE</div>
          <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-[#ffd700]">
            Ready to Compete in {siteConfig.name}?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed font-sans">
            Review the examination decrees and launch your synchronized {durationMinutes}-minute terminal.
            Ensure all 3 teammates are assembled before commencing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link href="/exam/instructions">
            <button className="btn-ww-secondary !py-3 !px-6 rounded text-xs font-cinzel">
              <FileText className="w-4 h-4 mr-2" /> READ RULES
            </button>
          </Link>

          <Link href={eventStatus === "live" ? "/exam" : "/exam/waiting"}>
            <button
              disabled={!allVerified}
              className="btn-ww-primary !py-3 !px-6 rounded text-xs font-cinzel disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4 mr-2 fill-current" /> {eventStatus === "live" ? "ENTER ARENA" : "JOIN WAITING ROOM"}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
