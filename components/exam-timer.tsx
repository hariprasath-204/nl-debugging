"use client";

import React, { useState, useEffect } from "react";
import { Clock, AlertTriangle } from "lucide-react";
import { formatTimeRemaining } from "@/lib/utils";
import { getSyncedNow } from "@/lib/time-sync";

interface ExamTimerProps {
  deadlineAt: number; // UTC timestamp in ms
  onExpire?: () => void;
  isPaused?: boolean;
  label?: string;
  theme?: "gold" | "green" | "cyan";
}

export function ExamTimer({
  deadlineAt,
  onExpire,
  isPaused = false,
  label = "Timer:",
  theme = "gold",
}: ExamTimerProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    return Math.max(0, deadlineAt - getSyncedNow());
  });
  const hasExpiredRef = React.useRef(false);

  useEffect(() => {
    hasExpiredRef.current = false;
  }, [deadlineAt]);

  useEffect(() => {
    if (isPaused) return;

    const updateCountdown = () => {
      const now = getSyncedNow();
      const diff = Math.max(0, deadlineAt - now);
      setRemainingMs(diff);

      if (diff <= 0 && onExpire && !hasExpiredRef.current) {
        hasExpiredRef.current = true;
        onExpire();
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [deadlineAt, onExpire, isPaused]);

  const { hours, minutes, seconds, isExpired } = formatTimeRemaining(remainingMs);
  const isCritical = remainingMs > 0 && remainingMs < 5 * 60 * 1000; // < 5 mins

  const themeClasses = {
    gold: isCritical
      ? "bg-amber-950/80 text-amber-300 border-amber-600 animate-pulse"
      : "bg-[#0c0e15] text-[#ffd700] border-[#c5a059]/50 shadow-[0_0_12px_rgba(255,215,0,0.25)]",
    green: isCritical
      ? "bg-rose-950/80 text-rose-300 border-rose-600 animate-pulse"
      : "bg-[#0a120c] text-green-400 border-green-500/50 shadow-[0_0_12px_rgba(34,197,94,0.25)]",
    cyan: isCritical
      ? "bg-rose-950/80 text-rose-300 border-rose-600 animate-pulse"
      : "bg-[#08121a] text-cyan-400 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.25)]",
  };

  const currentTheme = isExpired
    ? "bg-rose-950/80 text-rose-400 border-rose-800"
    : themeClasses[theme] || themeClasses.gold;

  return (
    <div
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border font-mono font-bold select-none transition-colors ${currentTheme}`}
    >
      <Clock className={`w-3.5 h-3.5 ${isCritical ? "text-amber-400 animate-spin" : "opacity-80"}`} />
      <span className="text-[10px] uppercase tracking-wider opacity-80 mr-0.5 font-bold">
        {label}
      </span>
      <div className="flex items-center text-xs sm:text-sm tracking-widest font-bold">
        {hours !== "00" && (
          <>
            <span>{hours}</span>
            <span className="mx-0.5 animate-pulse opacity-70">:</span>
          </>
        )}
        <span>{minutes}</span>
        <span className="mx-0.5 animate-pulse opacity-70">:</span>
        <span>{seconds}</span>
      </div>
      {isCritical && (
        <span className="text-[9px] text-rose-400 font-bold ml-0.5 uppercase animate-pulse">
          Alert
        </span>
      )}
    </div>
  );
}
