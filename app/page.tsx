"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { GeneralSettings } from "@/types";
import { LandingBackgroundAnimation } from "@/components/landing-background-animation";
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
  Loader2,
} from "lucide-react";

export default function HomePage() {
  const [general, setGeneral] = useState<GeneralSettings | null>(null);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Dynamic config fetch from DB via API
  useEffect(() => {
    fetch("/api/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          if (data.config.general) {
            setGeneral(data.config.general);
          }
          if (
            data.config.features?.registration === false ||
            data.config.event?.status === "registration_closed"
          ) {
            setIsRegistrationOpen(false);
          } else {
            setIsRegistrationOpen(true);
          }
        }
      })
      .catch((err) => console.error("Failed to load dynamic landing config:", err))
      .finally(() => setIsLoading(false));
  }, []);

  // Countdown Timer to Event from DB
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    if (!general?.countdownTargetIso) return;
    const target = new Date(general.countdownTargetIso).getTime();
    if (isNaN(target)) return;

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

  // Dynamic stats purely from DB
  const dynamicStats = [
    general?.statDuration
      ? {
          val: general.statDuration,
          unit: general.statDurationUnit || "",
          label: general.statDurationLabel || "",
        }
      : null,
    general?.statTeamSize
      ? {
          val: general.statTeamSize,
          unit: general.statTeamSizeUnit || "",
          label: general.statTeamSizeLabel || "",
        }
      : null,
    general?.statDevice
      ? {
          val: general.statDevice,
          unit: general.statDeviceUnit || "",
          label: general.statDeviceLabel || "",
        }
      : null,
    general?.statTeamsCount
      ? {
          val: general.statTeamsCount,
          unit: "TEAMS",
          label: general.statTeamsLabel || "",
        }
      : null,
  ].filter(Boolean) as { val: string; unit: string; label: string }[];

  const dynamicFeatures = general?.features || [];
  const dynamicRules = general?.rulesList || [];

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] bg-[#06070a] text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
        <span className="font-cinzel text-xs tracking-widest text-[#ffd700]">
          LOADING CHAMPIONSHIP PORTAL...
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col w-full bg-[#06070a] text-slate-200 overflow-hidden">
      {/* Dynamic Animated Starfield, Floating Runes & Nebulae Background */}
      <LandingBackgroundAnimation />

      {/* ========================================================= */}
      {/* HERO SECTION — DYNAMIC FROM DB                             */}
      {/* ========================================================= */}
      <section
        style={{
          position: "relative",
          padding: "70px 20px 90px",
          textAlign: "center",
          overflow: "hidden",
          backgroundColor: "transparent",
          minHeight: "85vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div className="max-w-5xl mx-auto text-center relative z-10 w-full space-y-6">
          {/* Institutional Badge from DB */}
          {(general?.institutionName || general?.departmentName) && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#c5a059]/40 bg-[#0c0e15]/90 backdrop-blur-md shadow-[0_0_15px_rgba(197,160,89,0.2)]">
              <span className="w-2 h-2 rounded-full bg-[#ffd700] animate-ping" />
              {general?.institutionName && (
                <span className="font-cinzel text-xs font-bold uppercase tracking-widest text-[#ffd700]">
                  {general.institutionName}
                </span>
              )}
              {general?.institutionName && general?.departmentName && (
                <span className="text-[#c5a059]/60">•</span>
              )}
              {general?.departmentName && (
                <span className="font-cinzel text-xs text-slate-300 font-semibold tracking-wider">
                  {general.departmentName}
                </span>
              )}
            </div>
          )}

          {/* MAIN 3D GOLD CODATHON EMBOSSED LOGO WITH CANDLE FLOAT & RADIANT AURA */}
          <div className="flex justify-center py-2 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[500px] h-[120px] sm:h-[190px] bg-gradient-to-r from-[#ffd700]/20 via-[#e7ca7a]/35 to-[#ffd700]/20 blur-3xl rounded-full pointer-events-none animate-pulse [animation-duration:5s]" />
            <div className="relative w-full max-w-[680px] h-[160px] sm:h-[210px] md:h-[240px] [animation:candleFloat_6s_ease-in-out_infinite]">
              <Image
                src="/hp-assets/codathon-gold-logo.png"
                alt={general?.eventName || "Championship Logo"}
                fill
                priority
                sizes="(max-width: 768px) 95vw, 680px"
                className="object-contain drop-shadow-[0_0_30px_rgba(255,215,0,0.85)] drop-shadow-[0_0_60px_rgba(212,175,55,0.6)] transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>

          {/* Subheading from DB */}
          <div className="space-y-3">
            {general?.heroBadge && (
              <div>
                <span className="font-cinzel text-lg sm:text-2xl md:text-3xl font-extrabold tracking-[4px] text-[#ffd700] drop-shadow-[0_0_20px_rgba(255,215,0,0.6)] border-b-2 border-[#ffd700]/60 pb-1.5 inline-block">
                  {general.heroBadge}
                </span>
              </div>
            )}

            {/* Date Divider Banner from DB */}
            {general?.eventDateString && (
              <div className="flex items-center justify-center gap-3 max-w-lg mx-auto py-1">
                <div className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent to-[#ffd700]/60" />
                <div className="flex items-center gap-2 px-3 py-1 bg-[#131722]/80 border border-[#c5a059]/30 rounded-lg">
                  <Calendar className="w-4 h-4 text-[#ffd700]" />
                  <span className="font-cinzel text-xs sm:text-sm font-bold tracking-[2px] text-[#ffd700]">
                    {general.eventDateString}
                  </span>
                </div>
                <div className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent to-[#ffd700]/60" />
              </div>
            )}

            {general?.heroDescription && (
              <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed font-sans pt-1">
                {general.heroDescription}
              </p>
            )}
          </div>

          {/* COUNTDOWN TIMER BOXES (Purely Dynamic from DB countdownTargetIso) */}
          {general?.countdownTargetIso && (
            <div className="pt-4">
              {general?.countdownTitle && (
                <div className="font-cinzel text-xs sm:text-sm text-[#ffd700] uppercase tracking-[3px] mb-4 font-bold drop-shadow-[0_0_10px_rgba(255,215,0,0.4)]">
                  {general.countdownTitle}
                </div>
              )}
              <div className="flex justify-center gap-2.5 sm:gap-4 flex-wrap">
                {[
                  { val: timeLeft.days, label: "DAYS" },
                  { val: timeLeft.hours, label: "HOURS" },
                  { val: timeLeft.minutes, label: "MINUTES" },
                  { val: timeLeft.seconds, label: "SECONDS" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="relative group bg-gradient-to-b from-[#161b2c]/95 to-[#0c0e1a]/98 border-[1.5px] border-[#ffd700]/50 hover:border-[#ffd700] rounded-2xl px-4 sm:px-6 py-3 sm:py-4 min-w-[78px] sm:min-w-[105px] shadow-[0_8px_25px_rgba(0,0,0,0.7),inset_0_0_16px_rgba(255,215,0,0.15)] hover:shadow-[0_0_30px_rgba(255,215,0,0.35)] text-center transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="font-cinzel text-2xl sm:text-4xl font-extrabold text-[#ffd700] drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]">
                      {item.val}
                    </div>
                    <div className="font-cinzel text-[10px] sm:text-xs text-slate-300 mt-1 tracking-widest font-bold">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CALL TO ACTION BUTTONS */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
            {isRegistrationOpen ? (
              <Link
                href="/register"
                className="btn-ww-primary !text-sm sm:!text-base !py-3.5 sm:!py-4 !px-8 sm:!px-10 rounded-lg shadow-[0_8px_30px_rgba(231,202,122,0.45),0_0_40px_rgba(255,215,0,0.3)] tracking-widest"
              >
                <span>⚡</span>
                <span>ENROL YOUR TEAM NOW</span>
                <ChevronRight className="w-5 h-5 ml-1" />
              </Link>
            ) : (
              <div className="flex items-center gap-2 px-8 py-3.5 sm:py-4 rounded-lg bg-[#121520] border border-[#c5a059]/40 text-[#c5a059] font-cinzel font-bold text-sm sm:text-base tracking-widest select-none shadow-[0_0_20px_rgba(197,160,89,0.2)]">
                <span>🔒</span>
                <span>REGISTRATION CLOSED</span>
              </div>
            )}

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
      {/* TOURNAMENT EMBLEM & FORMAT BANNER (Purely from DB)        */}
      {/* ========================================================= */}
      {dynamicStats.length > 0 && (
        <section className="relative py-14 px-4 sm:px-6 lg:px-8 border-y border-[#c5a059]/30 bg-[#0c0e15]/90">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Round Logo Crest */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-4 flex flex-col items-center text-center"
            >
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
            </motion.div>

            {/* Quick Stats Grid from DB — Animated one by one on scroll */}
            <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {dynamicStats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 35, scale: 0.92 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: i * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="ww-card p-5 text-center flex flex-col items-center justify-center hover:border-[#ffd700]/70 transition-all duration-300 shadow-lg"
                >
                  <div className="font-cinzel text-2xl sm:text-3xl font-extrabold text-[#ffd700] drop-shadow-[0_0_12px_rgba(255,215,0,0.5)]">
                    {stat.val}
                  </div>
                  {stat.unit && (
                    <div className="font-cinzel text-[11px] font-bold text-[#e7ca7a] tracking-wider mt-1">
                      {stat.unit}
                    </div>
                  )}
                  {stat.label && (
                    <div className="text-[11px] text-slate-400 font-sans mt-1">
                      {stat.label}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* ARENA HIGHLIGHTS (Dynamic from DB features array)          */}
      {/* ========================================================= */}
      {dynamicFeatures.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-center space-y-3 mb-14"
          >
            {general?.featuresBadge && (
              <div className="ww-category-badge">{general.featuresBadge}</div>
            )}
            {general?.featuresTitle && (
              <h2 className="text-2xl sm:text-4xl font-cinzel font-bold text-[#ffd700] tracking-wider drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                {general.featuresTitle}
              </h2>
            )}
            {general?.featuresSubtitle && (
              <p className="text-sm text-slate-400 font-sans max-w-xl mx-auto">
                {general.featuresSubtitle}
              </p>
            )}
          </motion.div>

          {/* Cards animated one by one on scroll */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dynamicFeatures.map((item, idx) => {
              const Icon = featureIcons[idx % featureIcons.length];
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 45, scale: 0.94 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.15, // One by one stagger animation on scroll: 0s, 0.15s, 0.30s, 0.45s, 0.60s, 0.75s
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{
                    y: -6,
                    scale: 1.02,
                    transition: { duration: 0.25 },
                  }}
                  className="ww-card p-6 flex flex-col justify-between group relative overflow-hidden transition-all duration-300 hover:border-[#ffd700] hover:shadow-[0_12px_35px_rgba(255,215,0,0.22)]"
                >
                  {/* Subtle golden shimmer overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#ffd700]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl" />

                  <div className="space-y-4 relative z-10">
                    <div className="w-12 h-12 rounded-lg bg-[#c5a059]/15 border border-[#ffd700]/40 flex items-center justify-center text-[#ffd700] shadow-[0_0_15px_rgba(212,175,55,0.25)] group-hover:scale-110 group-hover:bg-[#c5a059]/25 transition-all duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-cinzel text-lg font-bold text-[#e7ca7a] tracking-wide group-hover:text-[#ffd700] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  {item.enforced !== false && (
                    <div className="mt-4 pt-3 border-t border-[#c5a059]/20 flex items-center text-[11px] font-cinzel font-bold text-[#ffd700] tracking-wider relative z-10">
                      <span>SYSTEM ENFORCED</span>
                      <Sparkles className="w-3.5 h-3.5 ml-1.5 animate-pulse" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* RULES & CONFIRMATION (Dynamic from DB rulesList array)     */}
      {/* ========================================================= */}
      {dynamicRules.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#0c0e15] via-[#101422] to-[#06070a] border-t border-[#c5a059]/30">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              {general?.rulesBadge && (
                <div className="ww-category-badge">{general.rulesBadge}</div>
              )}
              {general?.rulesTitle && (
                <h2 className="text-2xl sm:text-4xl font-cinzel font-bold text-[#ffd700] tracking-wider">
                  {general.rulesTitle}
                </h2>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Mascot from DB */}
              {general?.mascotLeft?.name && (
                <motion.div
                  initial={{ opacity: 0, x: -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="lg:col-span-3 flex flex-col items-center text-center order-2 lg:order-1"
                >
                  <div className="relative w-44 h-56 transition-transform hover:scale-105 duration-300">
                    <Image
                      src="/hp-assets/harry-chibi.png"
                      alt={general.mascotLeft.name}
                      fill
                      sizes="176px"
                      className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] drop-shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                    />
                  </div>
                  <div className="mt-2 font-cinzel text-xs font-bold text-[#ffd700] tracking-wider">
                    {general.mascotLeft.name}
                  </div>
                  {general.mascotLeft.quote && (
                    <p className="text-[11px] text-slate-400 font-sans">
                      &quot;{general.mascotLeft.quote}&quot;
                    </p>
                  )}
                </motion.div>
              )}

              {/* Parchment Scroll Rules Container */}
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={`${
                  general?.mascotLeft?.name && general?.mascotRight?.name
                    ? "lg:col-span-6"
                    : "lg:col-span-12 max-w-3xl mx-auto"
                } parchment-scroll p-6 sm:p-8 order-1 lg:order-2 shadow-2xl w-full`}
              >
                <div className="text-center border-b-2 border-[#8c6d3b] pb-3 mb-5">
                  {general?.decreeTitle && (
                    <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[#261c12] tracking-wider uppercase">
                      {general.decreeTitle}
                    </h3>
                  )}
                  {general?.decreeSubtitle && (
                    <span className="text-[10px] font-cinzel tracking-widest text-[#785e2b] font-semibold">
                      {general.decreeSubtitle}
                    </span>
                  )}
                </div>

                <ul className="space-y-3 font-sans text-xs sm:text-sm text-[#1a1612]">
                  {dynamicRules.map((rule, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -15 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, delay: idx * 0.08 }}
                      className="flex items-start gap-2.5"
                    >
                      <span className="font-cinzel font-bold text-[#785e2b] shrink-0 text-xs mt-0.5">
                        §{idx + 1}.
                      </span>
                      <span className="leading-relaxed font-medium">{rule}</span>
                    </motion.li>
                  ))}
                </ul>

                {general?.decreeSealText && (
                  <div className="mt-6 pt-4 border-t border-[#8c6d3b]/40 text-center">
                    <span className="font-cinzel text-[11px] font-bold text-[#5c4623] tracking-widest">
                      {general.decreeSealText}
                    </span>
                  </div>
                )}
              </motion.div>

              {/* Right Mascot from DB */}
              {general?.mascotRight?.name && (
                <motion.div
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="lg:col-span-3 flex flex-col items-center text-center order-3"
                >
                  <div className="relative w-44 h-56 transition-transform hover:scale-105 duration-300">
                    <Image
                      src="/hp-assets/hermione-chibi.png"
                      alt={general.mascotRight.name}
                      fill
                      sizes="176px"
                      className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] drop-shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                    />
                  </div>
                  <div className="mt-2 font-cinzel text-xs font-bold text-[#ffd700] tracking-wider">
                    {general.mascotRight.name}
                  </div>
                  {general.mascotRight.quote && (
                    <p className="text-[11px] text-slate-400 font-sans">
                      &quot;{general.mascotRight.quote}&quot;
                    </p>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* BOTTOM ARENA ENTRY CTA (From DB)                           */}
      {/* ========================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 text-center bg-[#06070a] border-t border-[#c5a059]/20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto space-y-6"
        >
          {general?.ctaBadge && (
            <div className="ww-category-badge">{general.ctaBadge}</div>
          )}
          {general?.ctaTitle && (
            <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-[#ffd700]">
              {general.ctaTitle}
            </h2>
          )}
          {general?.ctaSubtitle && (
            <p className="text-sm text-slate-300 max-w-xl mx-auto font-sans leading-relaxed">
              {general.ctaSubtitle}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {isRegistrationOpen ? (
              <Link
                href="/register"
                className="btn-ww-primary !py-3.5 !px-8 rounded-lg font-cinzel tracking-wider text-sm"
              >
                ENROL TEAM NOW
              </Link>
            ) : (
              <div className="px-8 py-3.5 rounded-lg font-cinzel tracking-wider text-sm bg-[#121520] border border-[#c5a059]/40 text-[#c5a059] font-bold select-none">
                🔒 REGISTRATION CLOSED
              </div>
            )}
            <Link
              href="/login"
              className="btn-ww-secondary !py-3.5 !px-8 rounded-lg font-cinzel tracking-wider text-sm"
            >
              ENTER ARENA (LOGIN)
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
