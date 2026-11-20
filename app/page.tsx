"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { GeneralSettings, LandingFeature } from "@/types";
import {
  Calendar,
  Clock,
  Users,
  Laptop,
  ShieldCheck,
  Code2,
  Award,
  Sparkles,
  ChevronRight,
  Flame,
} from "lucide-react";

const defaultHighlights = [
  {
    title: "Team of Exactly 3",
    desc: "Strict 3-member collegiate collaboration. One designated team leader submits the solution.",
    enforced: true,
  },
  {
    title: "One Computer Rule",
    desc: "All three members share one single PC or laptop. Single-device integrity strictly enforced.",
    enforced: true,
  },
  {
    title: "120-Minute Arena",
    desc: "Synchronized server-authoritative timer with continuous live autosave protection.",
    enforced: true,
  },
  {
    title: "Webcam Face Verification",
    desc: "Triple biometric verification against registered student college ID cards.",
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
];

const defaultRules = [
  "Every team must consist of exactly three (3) currently enrolled college students.",
  "Only ONE shared PC or laptop is permitted per team throughout the 2-hour competition.",
  "All three registered members must complete individual face identity verification before exam entry.",
  "Only the registered Team Leader account can perform the final exam submission.",
  "All teams receive one common algorithmic problem of championship caliber.",
  "Server-authoritative timer: local clock tampering or page reloads will not extend competition time.",
  "Code is automatically saved every 30 seconds and upon each compilation test.",
];

export default function HomePage() {
  const [general, setGeneral] = useState<GeneralSettings | null>(null);

  // Dynamic config fetch from API
  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config?.general) {
          setGeneral(data.config.general);
        }
      })
      .catch((err) => console.error("Failed to load dynamic landing config:", err));
  }, []);

  // Countdown Timer to Event
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const targetString = general?.countdownTargetIso || "2027-01-10T09:30:00+05:30";
    const target = new Date(targetString).getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const diff = Math.max(0, target - now);

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      setTimeLeft({
        days: String(d).padStart(2, "0"),
        hours: String(h).padStart(2, "0"),
        minutes: String(m).padStart(2, "0"),
        seconds: String(s).padStart(2, "0"),
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [general?.countdownTargetIso]);

  const featureIcons = [Users, Laptop, Clock, ShieldCheck, Code2, Award];
  const dynamicFeatures =
    general?.features && general.features.length > 0 ? general.features : defaultHighlights;
  const dynamicRules =
    general?.rulesList && general.rulesList.length > 0 ? general.rulesList : defaultRules;

  const dynamicStats = [
    {
      val: general?.statDuration || "120",
      unit: general?.statDurationUnit || "MINUTES",
      label: general?.statDurationLabel || "Competition Duration",
    },
    {
      val: general?.statTeamSize || "3",
      unit: general?.statTeamSizeUnit || "MEMBERS",
      label: general?.statTeamSizeLabel || "Exact Team Size",
    },
    {
      val: general?.statDevice || "1",
      unit: general?.statDeviceUnit || "PC / LAPTOP",
      label: general?.statDeviceLabel || "Strict Shared Device",
    },
    {
      val: general?.statTeamsCount || "34+",
      unit: "TEAMS",
      label: general?.statTeamsLabel || "Collegiate Contenders",
    },
  ];

  return (
    <div className="flex flex-col w-full bg-[#06070a] text-slate-200">
      {/* ========================================================= */}
      {/* HERO SECTION — EXACT MATCH TO CODATHON 2K27 REGISTRATION  */}
      {/* ========================================================= */}
      <section
        style={{
          position: "relative",
          padding: "70px 20px 90px",
          textAlign: "center",
          overflow: "hidden",
          backgroundImage:
            "radial-gradient(ellipse at 50% 35%, rgba(10, 8, 16, 0.45) 0%, rgba(6, 7, 10, 0.95) 80%), radial-gradient(circle at 50% 50%, rgba(197, 160, 89, 0.08) 0%, transparent 60%)",
          backgroundColor: "#06070a",
          minHeight: "85vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Floating Ember Particles in Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="ember-particle w-1.5 h-1.5 left-[15%] [animation:emberRise_7s_linear_infinite]" />
          <div className="ember-particle w-2 h-2 left-[35%] [animation:emberRise_9s_linear_infinite_1.5s]" />
          <div className="ember-particle w-1.5 h-1.5 left-[60%] [animation:emberRise_8s_linear_infinite_0.8s]" />
          <div className="ember-particle w-2.5 h-2.5 left-[80%] [animation:emberRise_11s_linear_infinite_2.2s]" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10 w-full space-y-6">
          {/* Institutional Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#c5a059]/40 bg-[#0c0e15]/90 backdrop-blur-md shadow-[0_0_15px_rgba(197,160,89,0.2)]">
            <span className="w-2 h-2 rounded-full bg-[#ffd700] animate-ping" />
            <span className="font-cinzel text-xs font-bold uppercase tracking-widest text-[#ffd700]">
              {general?.institutionName || siteConfig.institution}
            </span>
            <span className="text-[#c5a059]/60">•</span>
            <span className="font-cinzel text-xs text-slate-300 font-semibold tracking-wider">
              {general?.departmentName || "Department of Computer Applications"}
            </span>
          </div>

          {/* MAIN 3D GOLD CODATHON EMBOSSED LOGO */}
          <div className="flex justify-center py-2">
            <div className="relative w-full max-w-[680px] h-[160px] sm:h-[210px] md:h-[240px]">
              <Image
                src="/hp-assets/codathon-gold-logo.png"
                alt={general?.eventName || "Codathon 2K27"}
                fill
                priority
                sizes="(max-width: 768px) 95vw, 680px"
                className="object-contain drop-shadow-[0_0_25px_rgba(255,215,0,0.75)] drop-shadow-[0_0_50px_rgba(212,175,55,0.5)] transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>

          {/* Subheading: NATIONAL LEVEL CODATHAN with Stars & Border */}
          <div className="space-y-3">
            <div>
              <span className="font-cinzel text-lg sm:text-2xl md:text-3xl font-extrabold tracking-[4px] text-[#ffd700] drop-shadow-[0_0_20px_rgba(255,215,0,0.6)] border-b-2 border-[#ffd700]/60 pb-1.5 inline-block">
                {general?.heroBadge || "✦ NATIONAL LEVEL CODATHON ✦"}
              </span>
            </div>

            {/* Date Divider Banner */}
            <div className="flex items-center justify-center gap-3 max-w-lg mx-auto py-1">
              <div className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent to-[#ffd700]/60" />
              <div className="flex items-center gap-2 px-3 py-1 bg-[#131722]/80 border border-[#c5a059]/30 rounded-lg">
                <Calendar className="w-4 h-4 text-[#ffd700]" />
                <span className="font-cinzel text-xs sm:text-sm font-bold tracking-[2px] text-[#ffd700]">
                  {general?.eventDateString || "JANUARY 10, 2027 • 120 MINUTES"}
                </span>
              </div>
              <div className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent to-[#ffd700]/60" />
            </div>

            <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed font-sans pt-1">
              {general?.heroDescription ||
                "Welcome to the official CODATHAN 2K27 examination and competitive programming arena. Three-member teams battle on a single computer under strict live biometric scrutiny."}
            </p>
          </div>

          {/* COUNTDOWN TIMER BOXES */}
          <div className="pt-4">
            <div className="font-cinzel text-xs sm:text-sm text-[#ffd700] uppercase tracking-[3px] mb-4 font-bold drop-shadow-[0_0_10px_rgba(255,215,0,0.4)]">
              {general?.countdownTitle || "✦ THE GREAT TOURNAMENT COMMENCES IN ✦"}
            </div>
            <div className="flex justify-center gap-2.5 sm:gap-4 flex-wrap">
              {[
                { val: timeLeft.days, label: "DAYS" },
                { val: timeLeft.hours, label: "HOURS" },
                { val: timeLeft.minutes, label: "MINUTES" },
                { val: timeLeft.seconds, label: "SECONDS" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-b from-[#161b2c]/95 to-[#0c0e1a]/98 border-[1.5px] border-[#ffd700]/50 rounded-2xl px-4 sm:px-6 py-3 sm:py-4 min-w-[78px] sm:min-w-[105px] shadow-[0_8px_25px_rgba(0,0,0,0.7),inset_0_0_16px_rgba(255,215,0,0.15)] text-center"
                >
                  <div className="font-cinzel text-2xl sm:text-4xl font-extrabold text-[#ffd700] drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]">
                    {item.val}
                  </div>
                  <div className="font-cinzel text-[10px] sm:text-xs text-slate-300 mt-1 tracking-widest font-bold">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CALL TO ACTION BUTTONS */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="btn-ww-primary !text-sm sm:!text-base !py-3.5 sm:!py-4 !px-8 sm:!px-10 rounded-lg shadow-[0_8px_30px_rgba(231,202,122,0.45),0_0_40px_rgba(255,215,0,0.3)] tracking-widest"
            >
              <span>⚡</span>
              <span>ENROL YOUR TEAM NOW</span>
              <ChevronRight className="w-5 h-5 ml-1" />
            </Link>

            <Link
              href="/login"
              className="btn-ww-secondary !text-sm sm:!text-base !py-3.5 sm:!py-4 !px-8 sm:!px-10 rounded-lg text-slate-200 hover:text-white"
            >
              <span>TEAM LOGIN</span>
              <ChevronRight className="w-5 h-5 ml-1 text-[#ffd700]" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* TOURNAMENT EMBLEM & FORMAT BANNER                          */}
      {/* ========================================================= */}
      <section className="relative py-14 px-4 sm:px-6 lg:px-8 border-y border-[#c5a059]/30 bg-[#0c0e15]/90">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Round Logo Crest */}
          <div className="md:col-span-4 flex flex-col items-center text-center">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full overflow-hidden border-2 border-[#ffd700] shadow-[0_0_35px_rgba(212,175,55,0.4)]">
              <Image
                src="/hp-assets/battle-of-hogwarts-crest.jpg"
                alt="Championship Crest"
                fill
                sizes="224px"
                className="object-cover"
              />
            </div>
            <span className="font-cinzel text-xs font-bold text-[#ffd700] tracking-widest uppercase mt-4">
              Official Championship Crest
            </span>
          </div>

          {/* Quick Stats Grid */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {dynamicStats.map((stat, i) => (
              <div
                key={i}
                className="ww-card p-5 text-center flex flex-col items-center justify-center"
              >
                <div className="font-cinzel text-2xl sm:text-3xl font-extrabold text-[#ffd700] drop-shadow-[0_0_12px_rgba(255,215,0,0.5)]">
                  {stat.val}
                </div>
                <div className="font-cinzel text-[11px] font-bold text-[#e7ca7a] tracking-wider mt-1">
                  {stat.unit}
                </div>
                <div className="text-[11px] text-slate-400 font-sans mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* ARENA HIGHLIGHTS (6 KEY PILLARS)                           */}
      {/* ========================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center space-y-3 mb-14">
          <div className="ww-category-badge">
            {general?.featuresBadge || "COMPETITION BLUEPRINT"}
          </div>
          <h2 className="text-2xl sm:text-4xl font-cinzel font-bold text-[#ffd700] tracking-wider drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {general?.featuresTitle || "Master Tournament Features"}
          </h2>
          <p className="text-sm text-slate-400 font-sans max-w-xl mx-auto">
            {general?.featuresSubtitle ||
              "Engineered exclusively for fair, synchronized, and tamper-proof inter-collegiate competitive programming."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dynamicFeatures.map((item, idx) => {
            const Icon = featureIcons[idx % featureIcons.length];
            return (
              <div key={idx} className="ww-card p-6 flex flex-col justify-between group">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-lg bg-[#c5a059]/15 border border-[#ffd700]/40 flex items-center justify-center text-[#ffd700] shadow-[0_0_15px_rgba(212,175,55,0.25)] group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-cinzel text-lg font-bold text-[#e7ca7a] tracking-wide">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                {item.enforced !== false && (
                  <div className="mt-4 pt-3 border-t border-[#c5a059]/20 flex items-center text-[11px] font-cinzel font-bold text-[#ffd700] tracking-wider">
                    <span>SYSTEM ENFORCED</span>
                    <Sparkles className="w-3.5 h-3.5 ml-1.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================= */}
      {/* RULES & CONFIRMATION WITH CHIBI CHARACTERS                */}
      {/* ========================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#0c0e15] via-[#101422] to-[#06070a] border-t border-[#c5a059]/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="ww-category-badge">
              {general?.rulesBadge || "CODE OF CONDUCT & PROTOCOLS"}
            </div>
            <h2 className="text-2xl sm:text-4xl font-cinzel font-bold text-[#ffd700] tracking-wider">
              {general?.rulesTitle || "Championship Rules & Protocols"}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Chibi Harry Avatar */}
            <div className="lg:col-span-3 flex flex-col items-center text-center order-2 lg:order-1">
              <div className="relative w-44 h-56 transition-transform hover:scale-105 duration-300">
                <Image
                  src="/hp-assets/harry-chibi.png"
                  alt={general?.mascotLeft?.name || "Harry Potter"}
                  fill
                  sizes="176px"
                  className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] drop-shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                />
              </div>
              <div className="mt-2 font-cinzel text-xs font-bold text-[#ffd700] tracking-wider">
                {general?.mascotLeft?.name || "Harry Potter"}
              </div>
              <p className="text-[11px] text-slate-400 font-sans">
                "{general?.mascotLeft?.quote || "Courage, logic, and clean syntax conquer all."}"
              </p>
            </div>

            {/* Parchment Scroll Rules Container */}
            <div className="lg:col-span-6 parchment-scroll p-6 sm:p-8 order-1 lg:order-2 shadow-2xl">
              <div className="text-center border-b-2 border-[#8c6d3b] pb-3 mb-5">
                <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[#261c12] tracking-wider uppercase">
                  {general?.decreeTitle || "Decree of Examination Integrity"}
                </h3>
                <span className="text-[10px] font-cinzel tracking-widest text-[#785e2b] font-semibold">
                  {general?.decreeSubtitle || "AYYA NADAR JANAKI AMMAL COLLEGE • SIVAKASI"}
                </span>
              </div>

              <ul className="space-y-3 font-sans text-xs sm:text-sm text-[#1a1612]">
                {dynamicRules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-cinzel font-bold text-[#785e2b] shrink-0 text-xs mt-0.5">
                      §{idx + 1}.
                    </span>
                    <span className="leading-relaxed font-medium">{rule}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-4 border-t border-[#8c6d3b]/40 text-center">
                <span className="font-cinzel text-[11px] font-bold text-[#5c4623] tracking-widest">
                  {general?.decreeSealText || "SEALED BY ORDER OF THE COMPETITION JURY"}
                </span>
              </div>
            </div>

            {/* Chibi Hermione Avatar */}
            <div className="lg:col-span-3 flex flex-col items-center text-center order-3">
              <div className="relative w-44 h-56 transition-transform hover:scale-105 duration-300">
                <Image
                  src="/hp-assets/hermione-chibi.png"
                  alt={general?.mascotRight?.name || "Hermione Granger"}
                  fill
                  sizes="176px"
                  className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] drop-shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                />
              </div>
              <div className="mt-2 font-cinzel text-xs font-bold text-[#ffd700] tracking-wider">
                {general?.mascotRight?.name || "Hermione Granger"}
              </div>
              <p className="text-[11px] text-slate-400 font-sans">
                "{general?.mascotRight?.quote || "Study the test constraints; optimize every loop!"}"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* BOTTOM ARENA ENTRY CTA                                    */}
      {/* ========================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 text-center bg-[#06070a] border-t border-[#c5a059]/20">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="ww-category-badge">{general?.ctaBadge || "ARENA READY"}</div>
          <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-[#ffd700]">
            {general?.ctaTitle || "Are You Ready for CODATHAN 2K27?"}
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto font-sans leading-relaxed">
            {general?.ctaSubtitle ||
              "Ensure your 3-member squad is registered and has valid college photo IDs ready for facial verification."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/register"
              className="btn-ww-primary !py-3.5 !px-8 rounded-lg font-cinzel tracking-wider text-sm"
            >
              ENROL TEAM NOW
            </Link>
            <Link
              href="/login"
              className="btn-ww-secondary !py-3.5 !px-8 rounded-lg font-cinzel tracking-wider text-sm"
            >
              ENTER ARENA (LOGIN)
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
