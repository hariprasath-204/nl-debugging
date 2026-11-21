"use client";

import React, { useState, useEffect, useCallback, createContext, useContext } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Wand2,
  X,
} from "lucide-react";

export type PopupVariant = "info" | "warning" | "error" | "success" | "confirm";

export interface PopupOptions {
  title?: string;
  message: string;
  badgeText?: string;
  variant?: PopupVariant;
  character?: "harry" | "hermione";
  confirmText?: string;
  cancelText?: string;
}

interface PopupState extends PopupOptions {
  isOpen: boolean;
  resolve?: (value: boolean) => void;
}

interface PopupContextType {
  alert: (message: string, title?: string, variant?: PopupVariant) => Promise<boolean>;
  confirm: (message: string, title?: string, variant?: PopupVariant) => Promise<boolean>;
  show: (options: PopupOptions) => Promise<boolean>;
  close: () => void;
}

const PopupContext = createContext<PopupContextType | null>(null);

// Global event bus for standalone modalAlert & modalConfirm calls
type PopupListener = (state: PopupState) => void;
let globalListener: PopupListener | null = null;

export function modalAlert(
  message: string,
  title?: string,
  variant: PopupVariant = "info"
): Promise<boolean> {
  return new Promise((resolve) => {
    if (globalListener) {
      globalListener({
        isOpen: true,
        message,
        title: title || (variant === "error" ? "Action Failed" : variant === "warning" ? "Notice" : "Information"),
        variant,
        confirmText: "ACKNOWLEDGE",
        resolve,
      });
    } else {
      if (typeof window !== "undefined") {
        console.warn("PopupProvider not mounted, fallback to console:", message);
      }
      resolve(true);
    }
  });
}

export function modalConfirm(
  message: string,
  title: string = "Confirmation Required",
  variant: PopupVariant = "confirm"
): Promise<boolean> {
  return new Promise((resolve) => {
    if (globalListener) {
      globalListener({
        isOpen: true,
        message,
        title,
        variant,
        confirmText: "CONFIRM",
        cancelText: "CANCEL",
        resolve,
      });
    } else {
      resolve(false);
    }
  });
}

export function PopupProvider({ children }: { children: React.ReactNode }) {
  const [popup, setPopup] = useState<PopupState>({
    isOpen: false,
    message: "",
  });

  useEffect(() => {
    globalListener = (newState: PopupState) => {
      setPopup(newState);
    };

    // Override browser window.alert and window.confirm with themed popup boxes
    const originalAlert = window.alert;
    const originalConfirm = window.confirm;

    window.alert = (msg?: any) => {
      modalAlert(String(msg ?? ""), "Competition Notice", "info");
    };

    window.confirm = (msg?: string) => {
      modalConfirm(String(msg ?? ""), "Confirmation Decree", "confirm");
      return true;
    };

    return () => {
      globalListener = null;
      window.alert = originalAlert;
      window.confirm = originalConfirm;
    };
  }, []);

  const handleClose = useCallback(
    (result: boolean) => {
      if (popup.resolve) {
        popup.resolve(result);
      }
      setPopup((prev) => ({ ...prev, isOpen: false }));
    },
    [popup]
  );

  // Keyboard shortcut listener (Enter = confirm, Escape = cancel)
  useEffect(() => {
    if (!popup.isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose(false);
      } else if (e.key === "Enter" && popup.variant !== "confirm") {
        e.preventDefault();
        handleClose(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [popup.isOpen, popup.variant, handleClose]);

  const alertFn = useCallback(
    (message: string, title?: string, variant: PopupVariant = "info") => {
      return modalAlert(message, title, variant);
    },
    []
  );

  const confirmFn = useCallback(
    (message: string, title?: string, variant: PopupVariant = "confirm") => {
      return modalConfirm(message, title, variant);
    },
    []
  );

  const showFn = useCallback((options: PopupOptions) => {
    return new Promise<boolean>((resolve) => {
      setPopup({
        ...options,
        isOpen: true,
        resolve,
      });
    });
  }, []);

  const closeFn = useCallback(() => {
    handleClose(false);
  }, [handleClose]);

  // Visual configuration based on variant
  const getVariantStyles = () => {
    switch (popup.variant) {
      case "error":
        return {
          icon: <AlertCircle className="w-4 h-4 text-rose-400" />,
          borderColor: "border-rose-500",
          glowColor: "shadow-[0_0_35px_rgba(244,63,94,0.35)]",
          defaultTitle: "Incident Notice",
          characterName: "Harry Potter",
          characterRole: "Gryffindor Seeker",
          characterImg: "/hp-assets/harry-chibi.png",
        };
      case "warning":
        return {
          icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
          borderColor: "border-amber-400",
          glowColor: "shadow-[0_0_35px_rgba(245,158,11,0.35)]",
          defaultTitle: "Cautionary Decree",
          characterName: "Harry Potter",
          characterRole: "Gryffindor Seeker",
          characterImg: "/hp-assets/harry-chibi.png",
        };
      case "success":
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
          borderColor: "border-emerald-400",
          glowColor: "shadow-[0_0_35px_rgba(16,185,129,0.35)]",
          defaultTitle: "Protocol Sanctioned",
          characterName: "Hermione Granger",
          characterRole: "Gryffindor Prefect",
          characterImg: "/hp-assets/hermione-chibi.png",
        };
      case "confirm":
        return {
          icon: <HelpCircle className="w-4 h-4 text-[#ffd700]" />,
          borderColor: "border-[#ffd700]",
          glowColor: "shadow-[0_0_40px_rgba(255,215,0,0.35)]",
          defaultTitle: "Confirmation Decree",
          characterName: "Harry Potter",
          characterRole: "Gryffindor Seeker",
          characterImg: "/hp-assets/harry-chibi.png",
        };
      case "info":
      default:
        return {
          icon: <Wand2 className="w-4 h-4 text-[#ffd700]" />,
          borderColor: "border-[#ffd700]",
          glowColor: "shadow-[0_0_40px_rgba(255,215,0,0.35)]",
          defaultTitle: "Competition Notice",
          characterName: "Harry Potter",
          characterRole: "Gryffindor Seeker",
          characterImg: "/hp-assets/harry-chibi.png",
        };
    }
  };

  const style = getVariantStyles();
  const isConfirm = popup.variant === "confirm" || Boolean(popup.cancelText);
  const characterName = popup.character === "hermione" ? "Hermione Granger" : style.characterName;
  const characterRole = popup.character === "hermione" ? "Gryffindor Prefect" : style.characterRole;
  const characterImg = popup.character === "hermione" ? "/hp-assets/hermione-chibi.png" : style.characterImg;

  return (
    <PopupContext.Provider value={{ alert: alertFn, confirm: confirmFn, show: showFn, close: closeFn }}>
      {children}

      {/* Themed Popup Modal matching the Second Image Style */}
      {popup.isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none animate-fadeInOverlay"
          onClick={() => handleClose(false)}
        >
          <div
            className="flex flex-col items-center w-full max-w-md space-y-0 relative animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. Speech Bubble on Top with Yellow Border */}
            <div
              className={`relative w-full p-5 sm:p-6 rounded-2xl bg-[#0b101d]/95 backdrop-blur-xl border-2 ${style.borderColor} ${style.glowColor} text-left space-y-3`}
            >
              {/* Close Button */}
              <button
                onClick={() => handleClose(false)}
                className="absolute top-3.5 right-3.5 p-1 rounded-full text-slate-400 hover:text-[#ffd700] hover:bg-white/10 transition-colors"
                aria-label="Dismiss Modal"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Character Header Pill */}
              <div className="flex items-center gap-2 border-b border-[#ffd700]/25 pb-2.5">
                {style.icon}
                <span className="font-cinzel font-bold text-xs sm:text-sm tracking-widest text-[#ffd700] uppercase">
                  {characterName}
                </span>
              </div>

              {/* Title & Message */}
              <div className="space-y-1.5">
                <h3 className="font-cinzel font-bold text-base sm:text-lg text-white tracking-wide">
                  {popup.title || style.defaultTitle}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-slate-200 leading-relaxed max-h-[35vh] overflow-y-auto pr-1">
                  {popup.message}
                </p>
              </div>

              {/* Action Buttons inside Bubble Bottom */}
              <div
                className={`pt-3 border-t border-[#c5a059]/20 flex items-center gap-3 ${
                  isConfirm ? "justify-between" : "justify-end"
                }`}
              >
                {isConfirm && (
                  <button
                    type="button"
                    onClick={() => handleClose(false)}
                    className="btn-ww-secondary flex-1 !py-2.5 !px-4 text-xs font-cinzel font-bold tracking-wider rounded-lg"
                  >
                    {popup.cancelText || "CANCEL"}
                  </button>
                )}

                <button
                  type="button"
                  autoFocus
                  onClick={() => handleClose(true)}
                  className={`btn-ww-primary !py-2.5 !px-5 text-xs font-cinzel font-bold tracking-wider rounded-lg ${
                    isConfirm ? "flex-1" : "w-full sm:w-auto"
                  }`}
                >
                  {popup.confirmText || (isConfirm ? "CONFIRM" : "ACKNOWLEDGE")}
                </button>
              </div>
            </div>

            {/* 2. Downward Speech Bubble Triangular Notch pointing to Character */}
            <div className="relative flex justify-center -mt-[2px] z-10 pointer-events-none">
              <div
                className={`w-0 h-0 border-l-[11px] border-l-transparent border-r-[11px] border-r-transparent border-t-[11px] ${
                  popup.variant === "error"
                    ? "border-t-rose-500"
                    : popup.variant === "warning"
                    ? "border-t-amber-400"
                    : popup.variant === "success"
                    ? "border-t-emerald-400"
                    : "border-t-[#ffd700]"
                }`}
              />
            </div>

            {/* 3. Chibi Character in Center */}
            <div className="relative w-28 h-36 sm:w-32 sm:h-40 flex items-center justify-center my-1 pointer-events-none">
              <div className="absolute inset-0 rounded-full bg-[#ffd700]/25 blur-2xl animate-pulse" />
              <Image
                src={characterImg}
                alt={characterName}
                fill
                sizes="128px"
                className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.95)]"
                priority
              />
            </div>

            {/* 4. Bottom Character Role Label */}
            <div className="text-center pointer-events-none">
              <span className="font-cinzel text-xs font-extrabold tracking-widest text-[#ffd700] uppercase drop-shadow-[0_2px_10px_rgba(255,215,0,0.6)]">
                {characterRole}
              </span>
            </div>
          </div>
        </div>
      )}
    </PopupContext.Provider>
  );
}

export function usePopup() {
  const ctx = useContext(PopupContext);
  if (!ctx) {
    return {
      alert: modalAlert,
      confirm: modalConfirm,
      show: (opts: PopupOptions) => modalAlert(opts.message, opts.title, opts.variant),
      close: () => {},
    };
  }
  return ctx;
}
