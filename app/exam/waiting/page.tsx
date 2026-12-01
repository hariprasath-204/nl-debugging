"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Play, RefreshCw, Bell, X } from "lucide-react";
import { TeamHeaderCard } from "@/components/exam/team-header-card";

interface ToastAnnouncement {
  id: string;
  title?: string;
  message: string;
}

export default function ExamWaitingPage() {
  const router = useRouter();
  const [team, setTeam] = useState<any>(null);
  const [eventStatus, setEventStatus] = useState<string>("WAITING");
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastAnnouncement[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  useEffect(() => {
    const teamId = sessionStorage.getItem("debugging_team_id") || localStorage.getItem("debugging_team_id");
    const token = sessionStorage.getItem("debugging_session_token") || localStorage.getItem("debugging_session_token");

    if (!teamId || !token) {
      router.push("/login");
      return;
    }

    // Load team details
    fetch("/api/auth/verify-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId, token }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.team) {
          setTeam(data.team);
        } else if (data.code === "INVALID_TOKEN") {
          router.push("/login");
        }
      })
      .catch(() => {});

    // Status polling check every 2.5s with no-store
    const checkEventStatus = async () => {
      try {
        const res = await fetch(`/api/exam/status?teamId=${encodeURIComponent(teamId)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (data.success) {
          if (data.eventStatus) {
            setEventStatus(
              data.eventStatus === "ready_to_start" || data.eventStatus === "waiting"
                ? "WAITING"
                : data.eventStatus.replace(/_/g, " ").toUpperCase()
            );
          }
          if (data.durationMinutes) {
            setDurationMinutes(Number(data.durationMinutes));
          }
          if (Array.isArray(data.announcements)) {
            setToasts(
              data.announcements.filter((a: ToastAnnouncement) => !dismissedIds.includes(a.id))
            );
          }

          if (data.isLive) {
            setIsStarting(true);
            setTimeout(() => {
              router.push("/exam");
            }, 1000);
          } else if (data.isEnded) {
            router.push("/exam/ended");
          }
        }
      } catch (e) {
        console.warn("Event status check error:", e);
      }
    };

    checkEventStatus();
    const interval = setInterval(checkEventStatus, 2500);

    return () => clearInterval(interval);
  }, [router, dismissedIds]);

  const handleManualCheck = async () => {
    setIsChecking(true);
    try {
      const teamId = sessionStorage.getItem("debugging_team_id") || localStorage.getItem("debugging_team_id") || "";
      const res = await fetch(`/api/exam/status?teamId=${encodeURIComponent(teamId)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.success) {
        if (data.eventStatus) {
          setEventStatus(
            data.eventStatus === "ready_to_start" || data.eventStatus === "waiting"
              ? "WAITING"
              : data.eventStatus.replace(/_/g, " ").toUpperCase()
          );
        }
        if (data.durationMinutes) {
          setDurationMinutes(Number(data.durationMinutes));
        }
        if (data.isLive) {
          setIsStarting(true);
          router.push("/exam");
        } else if (data.isEnded) {
          router.push("/exam/ended");
        }
      }
    } finally {
      setTimeout(() => setIsChecking(false), 500);
    }
  };

  return (
    <div className="min-h-screen bg-[#06070a] text-slate-200 flex flex-col justify-center items-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Ambient background gold aura */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#ffd700]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top-right Live Firebase Toast Announcements */}
      {toasts.length > 0 && (
        <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="p-4 rounded-xl bg-[#0b0e17]/95 border border-[#ffd700]/60 shadow-[0_0_25px_rgba(255,215,0,0.2)] backdrop-blur-md flex items-start gap-3"
            >
              <Bell className="w-4 h-4 text-[#ffd700] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className="font-cinzel text-xs font-bold text-[#ffd700] uppercase tracking-wider">
                    {toast.title}
                  </p>
                )}
                <p className="font-sans text-xs text-slate-200 leading-relaxed">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setDismissedIds((prev) => [...prev, toast.id])}
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="Dismiss announcement"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="max-w-4xl mx-auto w-full space-y-6 relative z-10">
        {/* 1. Top Header Card (Team & Members) */}
        <TeamHeaderCard team={team} />

        {/* 2. Central Unified Card */}
        <div className="ww-card p-6 sm:p-10 text-center space-y-6 border-2 border-[#c5a059]/40 shadow-[0_0_40px_rgba(255,215,0,0.12)] rounded-2xl bg-[#0b0e17]/85 backdrop-blur-sm">
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl font-cinzel font-extrabold text-[#ffd700] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] tracking-wider uppercase">
              WAITING FOR EVENT TO START
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto font-sans leading-relaxed">
              The examination hall is currently locked. The synchronized timer and coding terminal will auto-launch automatically when the Administrator initiates the event.
            </p>
          </div>

          {isStarting ? (
            <div className="space-y-3 py-4 animate-pulse">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto">
                <Play className="w-8 h-8 fill-current animate-ping" />
              </div>
              <h2 className="font-cinzel text-xl font-bold text-emerald-400 uppercase tracking-wider">
                EVENT COMMENCED!
              </h2>
              <p className="text-xs text-slate-300 font-sans">
                Transporting your squad into the secure examination arena...
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Live Status Pulse */}
              <div className="flex items-center justify-center gap-3">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500"></span>
                </span>
                <span className="font-cinzel text-sm sm:text-base font-bold text-[#ffd700] tracking-wider uppercase">
                  AWAITING ADMINISTRATOR SIGNAL
                </span>
              </div>

              {/* Metrics Bar (3 columns) */}
              <div className="p-4 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                <div className="space-y-1">
                  <span className="text-slate-400 block text-[10px] font-cinzel font-bold tracking-wider">
                    CURRENT STATE
                  </span>
                  <span className="text-amber-400 font-bold uppercase">{eventStatus}</span>
                </div>
                <div className="space-y-1 sm:border-x sm:border-[#c5a059]/20">
                  <span className="text-slate-400 block text-[10px] font-cinzel font-bold tracking-wider">
                    SYNCHRONIZED DURATION
                  </span>
                  <span className="text-[#ffd700] font-bold">{durationMinutes} MINUTES</span>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 block text-[10px] font-cinzel font-bold tracking-wider">
                    TERMINAL DISPATCH
                  </span>
                  <span className="text-emerald-400 font-bold">AUTOMATIC AUTO-LAUNCH</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-1 flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleManualCheck}
                  disabled={isChecking || isStarting}
                  className="btn-ww-secondary !py-2.5 !px-6 rounded-lg text-xs font-cinzel flex items-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? "animate-spin" : ""}`} />
                  <span>{isChecking ? "Checking Status..." : "Check Status"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
