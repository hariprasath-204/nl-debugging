"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Wand2, ArrowRight, X } from "lucide-react";

interface RoundCharacterGuideProps {
  character: "harry" | "hermione" | null;
  message: string;
  onNextRoundClick?: () => void;
  nextRoundButtonLabel?: string;
  onHide?: () => void;
  autoHideAfterMs?: number;
}

export function RoundCharacterGuide({
  character,
  message,
  onNextRoundClick,
  nextRoundButtonLabel,
  onHide,
  autoHideAfterMs,
}: RoundCharacterGuideProps) {
  const [typedText, setTypedText] = useState("");
  const [isTypingDone, setIsTypingDone] = useState(false);

  // Typewriter effect whenever message or character changes
  useEffect(() => {
    if (!character || !message) {
      setTypedText("");
      setIsTypingDone(false);
      return;
    }

    setTypedText("");
    setIsTypingDone(false);

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < message.length) {
        setTypedText(message.slice(0, idx + 1));
        idx++;
      } else {
        clearInterval(interval);
        setIsTypingDone(true);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [character, message]);

  // Optional auto-hide after typing finishes (for Harry)
  useEffect(() => {
    if (isTypingDone && autoHideAfterMs && onHide) {
      const timer = setTimeout(() => {
        onHide();
      }, autoHideAfterMs);
      return () => clearTimeout(timer);
    }
  }, [isTypingDone, autoHideAfterMs, onHide]);

  if (!character) return null;

  const isHarry = character === "harry";
  const isHermione = character === "hermione";

  // Boy (Harry) on bottom-left, Girl (Hermione) on bottom-right
  const positionClass = isHarry
    ? "bottom-6 left-6 items-center"
    : "bottom-6 right-6 items-center";

  return (
    <AnimatePresence>
      <motion.div
        key={`guide-${character}`}
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.9, transition: { duration: 0.25 } }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed z-50 flex flex-col w-[320px] sm:w-[380px] max-w-[calc(100vw-3rem)] select-none pointer-events-auto ${positionClass}`}
      >
        {/* 1. Speech Bubble on Top */}
        <div
          className={`relative w-full p-4 sm:p-5 rounded-2xl backdrop-blur-xl border-2 shadow-[0_15px_50px_rgba(0,0,0,0.95)] transition-all ${
            isHarry
              ? "bg-[#0b101d]/95 border-[#ffd700] shadow-[0_0_35px_rgba(255,215,0,0.3)]"
              : "bg-[#0c1626]/95 border-[#ffd700] shadow-[0_0_40px_rgba(255,215,0,0.35)]"
          }`}
        >
          {/* Close button for Harry */}
          {onHide && !isHermione && (
            <button
              onClick={onHide}
              className="absolute top-2.5 right-2.5 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Close guide"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Bubble Header */}
          <div className="flex items-center gap-2 border-b border-[#ffd700]/25 pb-2 mb-2.5">
            {isHarry ? (
              <Wand2 className="w-4 h-4 text-[#ffd700]" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#ffd700]" />
            )}
            <span className="font-cinzel font-bold text-xs sm:text-sm tracking-widest text-[#ffd700] uppercase">
              {isHarry ? "Harry Potter" : "Hermione Granger"}
            </span>
          </div>

          {/* Bubble Message with Typewriter Effect */}
          <p className="font-sans text-xs sm:text-sm text-slate-100 leading-relaxed min-h-[38px]">
            {typedText}
            {!isTypingDone && (
              <span
                className={`inline-block w-1.5 h-3.5 ml-0.5 align-middle animate-pulse ${
                  isHarry ? "bg-[#ffd700]" : "bg-[#38bdf8]"
                }`}
              />
            )}
          </p>

          {/* "GO TO NEXT ROUND" Button (when Hermione guides round completion) */}
          {isHermione && onNextRoundClick && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="pt-3"
            >
              <button
                type="button"
                onClick={onNextRoundClick}
                className="btn-ww-primary w-full !py-2.5 !px-4 rounded-xl text-xs font-cinzel font-bold tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,215,0,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-transform"
              >
                <span>{nextRoundButtonLabel || "GO TO NEXT ROUND"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </div>

        {/* 2. Downward Speech Bubble Triangular Notch pointing to Character */}
        <div className="relative flex justify-center -mt-[2px] z-10">
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-[#ffd700]" />
        </div>

        {/* 3. Character Chibi Image */}
        <div className="relative w-28 h-36 sm:w-32 sm:h-40 flex items-center justify-center my-1">
          {/* Ambient Glow */}
          <div
            className={`absolute inset-0 rounded-full blur-2xl ${
              isHarry ? "bg-[#ffd700]/30 animate-pulse" : "bg-[#38bdf8]/35 animate-pulse"
            }`}
          />
          <Image
            src={isHarry ? "/hp-assets/harry-chibi.png" : "/hp-assets/hermione-chibi.png"}
            alt={isHarry ? "Harry Potter" : "Hermione Granger"}
            fill
            sizes="128px"
            className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.95)]"
            priority
          />
        </div>

        {/* 4. Bottom Character Role Label (matches 3rd image style) */}
        <div className="text-center">
          <span className="font-cinzel text-xs font-extrabold tracking-widest text-[#ffd700] uppercase drop-shadow-[0_2px_10px_rgba(255,215,0,0.6)]">
            {isHarry ? "Gryffindor Seeker" : "Gryffindor Prefect"}
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
