"use client";

import React, { useState, useEffect, useCallback, createContext, useContext } from "react";
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Info,
  HelpCircle,
  Sparkles,
  X,
} from "lucide-react";

export type PopupVariant = "info" | "warning" | "error" | "success" | "confirm";

export interface PopupOptions {
  title?: string;
  message: string;
  badgeText?: string;
  variant?: PopupVariant;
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

    // Override browser window.alert with themed popup box
    const originalAlert = window.alert;
    window.alert = (msg?: any) => {
      modalAlert(String(msg ?? ""), "Competition Notice", "info");
    };

    return () => {
      globalListener = null;
      window.alert = originalAlert;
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
          icon: <AlertCircle className="w-8 h-8 text-rose-400" />,
          iconBg: "bg-rose-500/15 border-rose-500/50 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)]",
          badge: popup.badgeText || "✦ DECREE REJECTED ✦",
          badgeColor: "text-rose-400 border-rose-500/40",
          cardBorder: "border-rose-500/60 shadow-[0_0_40px_rgba(244,63,94,0.25)]",
          defaultTitle: "Incident Notice",
        };
      case "warning":
        return {
          icon: <AlertTriangle className="w-8 h-8 text-amber-400" />,
          iconBg: "bg-amber-500/15 border-amber-500/50 text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
          badge: popup.badgeText || "✦ CAUTIONARY DECREE ✦",
          badgeColor: "text-amber-400 border-amber-500/40",
          cardBorder: "border-amber-500/60 shadow-[0_0_40px_rgba(245,158,11,0.25)]",
          defaultTitle: "Attention Required",
        };
      case "success":
        return {
          icon: <CheckCircle2 className="w-8 h-8 text-emerald-400" />,
          iconBg: "bg-emerald-500/15 border-emerald-500/50 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]",
          badge: popup.badgeText || "✦ PROTOCOL SANCTIONED ✦",
          badgeColor: "text-emerald-400 border-emerald-500/40",
          cardBorder: "border-emerald-500/60 shadow-[0_0_40px_rgba(16,185,129,0.25)]",
          defaultTitle: "Operation Confirmed",
        };
      case "confirm":
        return {
          icon: <HelpCircle className="w-8 h-8 text-[#ffd700]" />,
          iconBg: "bg-[#ffd700]/15 border-[#ffd700]/50 text-[#ffd700] shadow-[0_0_25px_rgba(255,215,0,0.35)]",
          badge: popup.badgeText || "✦ CONFIRMATION REQUIRED ✦",
          badgeColor: "text-[#ffd700] border-[#ffd700]/40",
          cardBorder: "border-[#ffd700]/60 shadow-[0_0_45px_rgba(255,215,0,0.3)]",
          defaultTitle: "Confirmation Decree",
        };
      case "info":
      default:
        return {
          icon: <Sparkles className="w-8 h-8 text-[#ffd700]" />,
          iconBg: "bg-[#ffd700]/15 border-[#ffd700]/50 text-[#ffd700] shadow-[0_0_25px_rgba(255,215,0,0.35)]",
          badge: popup.badgeText || "✦ ARENA NOTICE ✦",
          badgeColor: "text-[#ffd700] border-[#ffd700]/40",
          cardBorder: "border-[#c5a059]/60 shadow-[0_0_45px_rgba(255,215,0,0.3)]",
          defaultTitle: "Competition Notice",
        };
    }
  };

  const style = getVariantStyles();
  const isConfirm = popup.variant === "confirm" || Boolean(popup.cancelText);

  return (
    <PopupContext.Provider value={{ alert: alertFn, confirm: confirmFn, show: showFn, close: closeFn }}>
      {children}

      {/* Themed Popup Box Backdrop & Modal */}
      {popup.isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none animate-fadeInOverlay"
          onClick={() => handleClose(false)}
        >
          {/* Card Container */}
          <div
            className={`ww-card max-w-md w-full p-6 sm:p-8 space-y-5 text-center relative border-2 ${style.cardBorder} animate-modal-pop`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Close Icon Button */}
            <button
              onClick={() => handleClose(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-[#ffd700] p-1.5 rounded-lg border border-transparent hover:border-[#ffd700]/30 hover:bg-[#ffd700]/10 transition-colors"
              aria-label="Dismiss Modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Glowing Icon Container */}
            <div
              className={`w-16 h-16 rounded-full border-2 flex items-center justify-center mx-auto transition-transform duration-300 hover:scale-105 ${style.iconBg}`}
            >
              {style.icon}
            </div>

            {/* Category Decree Badge */}
            <div>
              <span
                className={`text-[10px] sm:text-xs font-cinzel font-bold tracking-[2.5px] uppercase pb-1 border-b ${style.badgeColor}`}
              >
                {style.badge}
              </span>
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-cinzel font-bold text-[#ffd700] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                {popup.title || style.defaultTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans max-h-[45vh] overflow-y-auto px-1">
                {popup.message}
              </p>
            </div>

            {/* Action Buttons */}
            <div
              className={`pt-2 flex items-center gap-3 ${
                isConfirm ? "justify-between" : "justify-center"
              }`}
            >
              {isConfirm && (
                <button
                  type="button"
                  onClick={() => handleClose(false)}
                  className="btn-ww-secondary flex-1 !py-3 !px-5 text-xs font-cinzel tracking-wider rounded"
                >
                  {popup.cancelText || "CANCEL"}
                </button>
              )}

              <button
                type="button"
                autoFocus
                onClick={() => handleClose(true)}
                className={`btn-ww-primary !py-3 !px-6 text-xs font-cinzel tracking-wider rounded font-bold ${
                  isConfirm ? "flex-1" : "w-full max-w-[200px]"
                }`}
              >
                {popup.confirmText || (isConfirm ? "CONFIRM" : "ACKNOWLEDGE")}
              </button>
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
    // If used outside provider, return fallback calling standalone modalAlert / modalConfirm
    return {
      alert: modalAlert,
      confirm: modalConfirm,
      show: (opts: PopupOptions) => modalAlert(opts.message, opts.title, opts.variant),
      close: () => {},
    };
  }
  return ctx;
}
