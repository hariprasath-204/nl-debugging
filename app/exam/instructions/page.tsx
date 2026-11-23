"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import {
  FileText,
  ShieldCheck,
  Clock,
  Laptop,
  Users,
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  Square,
  Lock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InstructionsPage() {
  const router = useRouter();
  const [acknowledged, setAcknowledged] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState<number>(120);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isExamGateOpen, setIsExamGateOpen] = useState(true);
  const [dynamicRules, setDynamicRules] = useState<string[]>([]);
  const [rulesBadge, setRulesBadge] = useState("✦ EXAMINATION DECREES & PROTOCOLS ✦");
  const [rulesTitle, setRulesTitle] = useState("Competition Rules & Regulations");
  const [eventName, setEventName] = useState("NATIONAL LEVEL CODATHAN 2k26");

  useEffect(() => {
    const teamId = sessionStorage.getItem("codathan_team_id") || localStorage.getItem("codathan_team_id");
    const token = sessionStorage.getItem("codathan_session_token") || localStorage.getItem("codathan_session_token");

    if (!teamId || !token) {
      router.push("/login");
      return;
    }

    // 1. Fetch live exam status
    fetch("/api/exam/status")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          if (data.durationMinutes) {
            setDurationMinutes(data.durationMinutes);
          }
          if (data.isExamGateOpen === false) {
            setIsExamGateOpen(false);
          }
        }
      })
      .catch(() => {});

    // 2. Dynamically fetch rules from General Settings (Image 2 Decree Scroll)
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config?.general) {
          const g = data.config.general;
          if (Array.isArray(g.rulesList) && g.rulesList.length > 0) {
            setDynamicRules(g.rulesList);
          }
          if (g.rulesBadge) setRulesBadge(g.rulesBadge);
          if (g.rulesTitle) setRulesTitle(g.rulesTitle);
          if (g.eventName) {
            setEventName(
              g.eventName.replace(/\bNL\s*-\s*/gi, "NATIONAL LEVEL ").replace(/\bNL\s+/gi, "NATIONAL LEVEL ")
            );
          }
        }
      })
      .catch(() => {});
  }, [router]);

  const handleProceed = async () => {
    setIsNavigating(true);
    try {
      const res = await fetch("/api/exam/status");
      const data = await res.json();
      if (data.success) {
        if (data.isExamGateOpen === false) {
          setIsExamGateOpen(false);
          setIsNavigating(false);
          return;
        }
        if (data.isEnded) {
          router.push("/exam/ended");
          return;
        }
        if (!data.isLive && !data.isPaused) {
          router.push("/exam/waiting");
          return;
        }
      }
    } catch (e) {}
    router.push("/exam");
  };

  const instructions = [
    {
      title: "Duo Squad & Collaboration",
      desc: "Each team consists of exactly 2 registered members. Both members must collaborate exclusively using this designated computer.",
    },
    {
      title: "Strict Single-Device Ward",
      desc: "Logging into another computer, mobile device, or secondary browser will trigger an immediate session lock. Only this authorized device may access your exam terminal.",
    },
    {
      title: `${durationMinutes}-Minute Server-Authoritative Countdown`,
      desc: "The countdown is maintained strictly by the backend server. Page refreshes, network drops, or local system clock edits will not alter the deadline.",
    },
    {
      title: "Manual Code Save & Final Submission",
      desc: "Save your solution draft at any time using the Save Code button in the editor. When submitting the solution, your final code is automatically saved and evaluated.",
    },
    {
      title: "Squad Leader Final Submission",
      desc: "Only the designated Team Leader possesses the credentials to perform the final submission before time expires.",
    },
    {
      title: "Confidential Hidden Evaluation",
      desc: "All solutions are compiled and executed against private hidden test cases on our server. Detailed marks and hidden test inputs will remain strictly private.",
    },
    {
      title: "Strict Examination Integrity",
      desc: "All activity is actively proctored. Session tampering, unauthorized tab switching, or external assistance will result in immediate disqualification.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8 bg-transparent text-slate-200">
      {/* Top Animation Character (Hermione Granger with Spell Book) & Announcement */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-center sm:text-left">
        <div className="relative w-28 h-36 shrink-0 [animation:candleFloat_6s_ease-in-out_infinite]">
          <Image
            src="/hp-assets/hermione-chibi.png"
            alt="Hermione Granger"
            fill
            sizes="112px"
            priority
            className="object-contain drop-shadow-[0_0_20px_rgba(255,215,0,0.4)]"
          />
        </div>
        <div className="space-y-1">
          <div className="ww-category-badge">✦ PRE-EXAMINATION BRIEFING ✦</div>
          <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#ffd700]">
            Decrees &amp; Code of Honor
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-sans max-w-md">
            &ldquo;Books! And cleverness! There are more important things — friendship and bravery. Follow every decree to safeguard your team&apos;s victory.&rdquo;
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="text-center space-y-2 border-t border-[#c5a059]/20 pt-6">
        <div className="ww-category-badge">
          <span>{rulesBadge}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-cinzel font-extrabold text-[#ffd700] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          {rulesTitle}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto font-sans">
          Please review the official decrees of {eventName} thoroughly before beginning the 120-minute examination.
        </p>
      </div>

      {/* Rules Cards (Loaded dynamically from Decree Scroll) */}
      <div className="space-y-4">
        {(dynamicRules.length > 0 ? dynamicRules : instructions.map((i) => `${i.title} — ${i.desc}`)).map((ruleText, idx) => (
          <div
            key={idx}
            className="p-5 ww-card flex items-start gap-4 transition-all hover:border-[#ffd700]/60"
          >
            <div className="w-8 h-8 rounded-lg bg-[#c5a059]/20 border border-[#ffd700]/50 text-[#ffd700] text-xs font-bold font-cinzel flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_12px_rgba(255,215,0,0.2)]">
              §{idx + 1}
            </div>
            <div className="flex-1">
              <p className="text-xs sm:text-sm text-slate-200 font-sans leading-relaxed font-medium">
                {ruleText}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Acknowledgment Agreement */}
      <div className="ww-card p-6 sm:p-8 space-y-5">
        <label
          onClick={() => setAcknowledged(!acknowledged)}
          className="flex items-start gap-3 cursor-pointer select-none"
        >
          <div className="mt-0.5 text-[#ffd700]">
            {acknowledged ? (
              <CheckSquare className="w-5 h-5 fill-[#ffd700]/20 text-[#ffd700]" />
            ) : (
              <Square className="w-5 h-5 text-slate-500" />
            )}
          </div>
          <span className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
            Both registered team members have read, understood, and solemnly agree to adhere to all the rules of <strong className="text-[#ffd700]">{siteConfig.name}</strong>. We confirm that we are using only this designated computer and understand that violations will lead to instant disqualification.
          </span>
        </label>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#c5a059]/20">
          <Link href="/dashboard">
            <button className="btn-ww-secondary !py-2.5 !px-5 rounded text-xs font-cinzel">
              Back to Dashboard
            </button>
          </Link>

          <button
            type="button"
            disabled={!acknowledged || isNavigating || !isExamGateOpen}
            onClick={handleProceed}
            className={`btn-ww-primary w-full sm:w-auto !py-3.5 !px-8 rounded-lg !text-xs font-cinzel tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
              !isExamGateOpen ? "!bg-rose-950/60 !border-rose-500/50 !text-rose-300" : ""
            }`}
          >
            <span>
              {!isExamGateOpen
                ? "EXAMINATION ARENA LOCKED"
                : isNavigating
                ? "VERIFYING HALL STATE..."
                : "ENTER EXAMINATION HALL"}
            </span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
