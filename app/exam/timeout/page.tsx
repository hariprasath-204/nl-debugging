"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Clock, Home, CheckCircle2, ShieldCheck } from "lucide-react";

export default function ExamTimeoutPage() {
  const [sealedTime, setSealedTime] = useState<string>("");

  useEffect(() => {
    setSealedTime(
      new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })
    );

    // Release all proctoring locks, keys, and fullscreen upon reaching timeout page
    if (typeof document !== "undefined" && document.fullscreenElement) {
      try {
        document.exitFullscreen().catch(() => {});
      } catch (_) {}
    }
    const nav = typeof navigator !== "undefined" ? (navigator as any) : null;
    if (nav?.keyboard && typeof nav.keyboard.unlock === "function") {
      try {
        nav.keyboard.unlock();
      } catch (_) {}
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#06070a] text-slate-200 flex flex-col justify-center items-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Ambient background gold aura */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#ffd700]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto w-full relative z-10">
        {/* Central Unified Card */}
        <div className="ww-card p-6 sm:p-10 text-center space-y-6 border-2 border-[#c5a059]/40 shadow-[0_0_40px_rgba(255,215,0,0.12)] rounded-2xl bg-[#0b0e17]/85 backdrop-blur-sm">
          {/* Animated Pulsing Clock Icon */}
          <div className="w-16 h-16 rounded-full bg-amber-500/15 border-2 border-amber-500 text-amber-400 flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(245,158,11,0.3)]">
            <Clock className="w-8 h-8 animate-pulse" />
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <div className="ww-category-badge">✦ EXAMINATION PERIOD CONCLUDED ✦</div>
            <h1 className="text-2xl sm:text-4xl font-cinzel font-extrabold text-[#ffd700] tracking-wider uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              TIME EXPIRED
            </h1>
            <p className="text-xs sm:text-sm text-amber-300 font-mono">
              00:00:00 • Server Countdown Reached Zero
            </p>
          </div>

          {/* Notice Box */}
          <div className="p-5 sm:p-6 rounded-xl bg-[#0c0e15] border border-amber-500/35 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans space-y-2.5">
            <div className="flex items-center justify-center gap-2 text-amber-400 font-cinzel font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Latest Code Draft Sealed &amp; Submitted</span>
            </div>
            <p className="text-slate-300">
              The examination period has concluded. Your coding terminal has been closed, and your latest autosaved solution was sealed and submitted to the evaluation server.
            </p>
          </div>

          {/* Metrics Bar (3 columns) */}
          <div className="p-4 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-[#e7ca7a] block font-cinzel text-[10px] font-bold tracking-wider">
                COUNTDOWN
              </span>
              <span className="text-amber-400 font-bold">00:00:00</span>
            </div>
            <div className="space-y-1 sm:border-x sm:border-[#c5a059]/20">
              <span className="text-[#e7ca7a] block font-cinzel text-[10px] font-bold tracking-wider">
                SEALED TIMESTAMP
              </span>
              <span className="text-white font-bold">{sealedTime || "--:--:--"}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[#e7ca7a] block font-cinzel text-[10px] font-bold tracking-wider">
                FINAL STATUS
              </span>
              <span className="text-emerald-400 font-bold">SUBMITTED &amp; LOCKED</span>
            </div>
          </div>

          {/* Security Release Banner */}
          <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs sm:text-sm flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(16,185,129,0.15)] text-center font-cinzel font-bold">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>TOURNAMENT CONCLUDED • ALL SECURITY RESTRICTIONS &amp; SHORTCUTS RELEASED</span>
          </div>

          {/* Institutional signature */}
          <div className="pt-1 text-xs text-slate-400 space-y-1 font-sans">
            <p className="font-cinzel font-bold text-[#e7ca7a]">{siteConfig.institution}</p>
            <p>{siteConfig.department}</p>
          </div>

          {/* Action */}
          <div className="pt-2 flex items-center justify-center">
            <Link href="/">
              <button className="btn-ww-primary !py-3 !px-8 rounded-lg text-xs font-cinzel inline-flex items-center gap-2">
                <Home className="w-4 h-4" />
                <span>RETURN TO HOME</span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
