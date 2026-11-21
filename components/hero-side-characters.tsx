"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, Wand2 } from "lucide-react";

export function HeroSideCharacters() {
  const [harryVisible, setHarryVisible] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [hermioneVisible, setHermioneVisible] = useState(false);

  const fullMessage = "Welcome to The Battle of Hogwarts coding event!";

  useEffect(() => {
    // Step 1: Pop up Harry on the left side after 600ms
    const startTimer = setTimeout(() => {
      setHarryVisible(true);
    }, 600);

    return () => clearTimeout(startTimer);
  }, []);

  // Typewriter effect when Harry appears
  useEffect(() => {
    if (!harryVisible) return;

    let charIdx = 0;
    const typingInterval = setInterval(() => {
      if (charIdx < fullMessage.length) {
        setTypedText(fullMessage.slice(0, charIdx + 1));
        charIdx++;
      } else {
        clearInterval(typingInterval);
        setIsTypingDone(true);
        // Step 2: Once Harry finishes typing, pop up Hermione on the right side!
        setTimeout(() => {
          setHermioneVisible(true);
        }, 500);
      }
    }, 45);

    return () => clearInterval(typingInterval);
  }, [harryVisible]);

  return (
    <>
      {/* ----------------------------------------------------------------- */}
      {/* LEFT EMPTY SPACE: Harry Potter Chibi + Typing Message Box         */}
      {/* ----------------------------------------------------------------- */}
      <AnimatePresence>
        {harryVisible && (
          <motion.div
            initial={{ opacity: 0, x: -60, scale: 0.85 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:flex flex-col items-center absolute left-3 xl:left-8 2xl:left-14 bottom-[22%] xl:bottom-[28%] z-20 max-w-[260px] xl:max-w-[290px] select-none pointer-events-auto"
          >
            {/* Speech Bubble */}
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="relative w-full bg-gradient-to-br from-[#181d30]/95 via-[#0e111d]/98 to-[#090b14]/98 border border-[#ffd700]/60 rounded-2xl p-4 shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_20px_rgba(255,215,0,0.2)] mb-3 text-left backdrop-blur-md"
            >
              <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-[#ffd700] tracking-wider pb-1.5 border-b border-[#c5a059]/30">
                <span className="flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-[#ffd700]" />
                  Harry Potter
                </span>
                <span className="w-2 h-2 rounded-full bg-[#ffd700] animate-ping" />
              </div>

              <p className="font-sans text-xs text-slate-100 leading-relaxed pt-2 min-h-[48px]">
                {typedText}
                {!isTypingDone && (
                  <span className="inline-block w-1.5 h-3.5 bg-[#ffd700] ml-1 animate-pulse align-middle" />
                )}
              </p>

              {/* Speech bubble pointer pointing down to Harry */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#0e111d] border-r border-b border-[#ffd700]/60 transform rotate-45" />
            </motion.div>

            {/* Harry Chibi Avatar */}
            <div className="relative w-28 h-36 xl:w-32 xl:h-40 transition-transform duration-500 hover:scale-105">
              <Image
                src="/hp-assets/harry-chibi.png"
                alt="Harry Potter"
                fill
                sizes="(max-width: 1280px) 112px, 128px"
                className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.9)] drop-shadow-[0_0_25px_rgba(255,215,0,0.4)]"
                priority
              />
            </div>
            <span className="font-cinzel text-[11px] font-bold text-[#ffd700] tracking-widest mt-1">
              Gryffindor Seeker
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------------------------------------------------------- */}
      {/* RIGHT EMPTY SPACE: Hermione Granger Chibi + "ENTER ARENA" Button   */}
      {/* ----------------------------------------------------------------- */}
      <AnimatePresence>
        {hermioneVisible && (
          <motion.div
            initial={{ opacity: 0, x: 60, scale: 0.85 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:flex flex-col items-center absolute right-3 xl:right-8 2xl:right-14 bottom-[22%] xl:bottom-[28%] z-20 max-w-[260px] xl:max-w-[290px] select-none pointer-events-auto"
          >
            {/* Speech Bubble with "Enter Arena" Button */}
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="relative w-full bg-gradient-to-br from-[#181d30]/95 via-[#0e111d]/98 to-[#090b14]/98 border border-[#ffd700]/60 rounded-2xl p-4 shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_20px_rgba(255,215,0,0.2)] mb-3 text-left backdrop-blur-md"
            >
              <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-[#ffd700] tracking-wider pb-1.5 border-b border-[#c5a059]/30">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#ffd700]" />
                  Hermione Granger
                </span>
                <span className="text-[10px] text-emerald-400 font-sans font-semibold">Ready!</span>
              </div>

              <p className="font-sans text-xs text-slate-100 leading-relaxed pt-2 pb-3">
                The championship gates are open. Click below to enter the battle!
              </p>

              {/* ENTER ARENA BUTTON */}
              <Link
                href="/login"
                className="btn-ww-primary w-full !py-2.5 !px-3 rounded-lg font-cinzel text-xs font-bold tracking-widest shadow-[0_4px_20px_rgba(255,215,0,0.4)] hover:shadow-[0_0_25px_rgba(255,215,0,0.6)] flex items-center justify-center gap-2 group transition-all"
              >
                <span>ENTER ARENA</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Speech bubble pointer pointing down to Hermione */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#0e111d] border-r border-b border-[#ffd700]/60 transform rotate-45" />
            </motion.div>

            {/* Hermione Chibi Avatar */}
            <div className="relative w-28 h-36 xl:w-32 xl:h-40 transition-transform duration-500 hover:scale-105">
              <Image
                src="/hp-assets/hermione-chibi.png"
                alt="Hermione Granger"
                fill
                sizes="(max-width: 1280px) 112px, 128px"
                className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.9)] drop-shadow-[0_0_25px_rgba(255,215,0,0.4)]"
                priority
              />
            </div>
            <span className="font-cinzel text-[11px] font-bold text-[#ffd700] tracking-widest mt-1">
              Hogwarts Scholar
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------------------------------------------------------- */}
      {/* RESPONSIVE MOBILE / TABLET DOCKED ROW (Shown below lg)            */}
      {/* ----------------------------------------------------------------- */}
      <div className="lg:hidden w-full max-w-lg mx-auto pt-6 px-2 flex flex-col gap-4">
        {harryVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-[#0c0e15]/90 border border-[#ffd700]/40 rounded-xl p-3 text-left"
          >
            <div className="relative w-14 h-16 shrink-0">
              <Image
                src="/hp-assets/harry-chibi.png"
                alt="Harry Potter"
                fill
                sizes="56px"
                className="object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-cinzel font-bold text-[#ffd700]">Harry Potter</div>
              <p className="text-xs text-slate-200 font-sans">{typedText}</p>
            </div>
          </motion.div>
        )}

        {hermioneVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-[#0c0e15]/90 border border-[#ffd700]/40 rounded-xl p-3 text-left"
          >
            <div className="relative w-14 h-16 shrink-0">
              <Image
                src="/hp-assets/hermione-chibi.png"
                alt="Hermione Granger"
                fill
                sizes="56px"
                className="object-contain"
              />
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="text-[10px] font-cinzel font-bold text-[#ffd700]">Hermione Granger</div>
              <Link
                href="/login"
                className="btn-ww-primary w-full !py-2 !px-3 rounded text-xs font-cinzel tracking-wider flex items-center justify-center gap-1.5"
              >
                <span>ENTER ARENA</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
}
