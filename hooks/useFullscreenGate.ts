"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface UseFullscreenGateOptions {
  onViolation?: (eventType: string) => void;
  enabled?: boolean;
}

export interface UseFullscreenGateReturn {
  stage: 1 | 2;
  isFullscreen: boolean;
  isSupported: boolean;
  errorMessage: string | null;
  showOverlay: boolean;
  enterFullscreen: () => Promise<boolean>;
  releaseAll: () => void;
  setErrorMessage: (msg: string | null) => void;
}

export function useFullscreenGate({
  onViolation,
  enabled = true,
}: UseFullscreenGateOptions = {}): UseFullscreenGateReturn {
  const [stage, setStage] = useState<1 | 2>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stageRef = useRef<1 | 2>(1);
  stageRef.current = stage;

  const onViolationRef = useRef(onViolation);
  onViolationRef.current = onViolation;

  // Check browser API support on client mount
  useEffect(() => {
    if (typeof document === "undefined") return;
    const docEl = document.documentElement as any;
    const hasFs = !!(
      docEl.requestFullscreen ||
      docEl.webkitRequestFullscreen ||
      docEl.mozRequestFullScreen ||
      docEl.msRequestFullscreen
    );
    setIsSupported(hasFs);
  }, []);

  // Request Fullscreen and Keyboard Lock (Must be invoked directly by user gesture click)
  const enterFullscreen = useCallback(async (): Promise<boolean> => {
    setErrorMessage(null);
    if (typeof document === "undefined") return false;

    const docEl = document.documentElement as any;
    const requestFs =
      docEl.requestFullscreen ||
      docEl.webkitRequestFullscreen ||
      docEl.mozRequestFullScreen ||
      docEl.msRequestFullscreen;

    if (!requestFs) {
      setErrorMessage("Please use Google Chrome or Microsoft Edge.");
      return false;
    }

    try {
      if (!document.fullscreenElement) {
        await requestFs.call(docEl);
      }

      // Chromium Keyboard Lock API: Lock Escape and Function keys so Esc does not exit fullscreen
      const nav = navigator as any;
      if (nav.keyboard && typeof nav.keyboard.lock === "function") {
        try {
          await nav.keyboard.lock(["Escape", "F11", "F12"]);
        } catch (lockErr) {
          try {
            await nav.keyboard.lock();
          } catch (_) {
            console.warn("navigator.keyboard.lock() non-fatal warning:", lockErr);
          }
        }
      }

      setIsFullscreen(true);
      setStage(2);
      return true;
    } catch (err: any) {
      console.error("Fullscreen request failed:", err);
      setErrorMessage("Please use Google Chrome or Microsoft Edge.");
      return false;
    }
  }, []);

  // Release all proctoring locks, unlock keyboard, and exit fullscreen
  const releaseAll = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    const nav = navigator as any;
    if (nav.keyboard && typeof nav.keyboard.unlock === "function") {
      try {
        nav.keyboard.unlock();
      } catch (_) {}
    }

    if (document.fullscreenElement) {
      try {
        document.exitFullscreen().catch(() => {});
      } catch (_) {}
    }
  }, []);

  // Main listener effect: ONLY block shortcut keys; ONLY increase flag when moving to another page/tab/window
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    // 1. Fullscreen Change Handler (Exiting fullscreen = moving out of exam -> INCREASES FLAG)
    const handleFullscreenChange = () => {
      const activeEl =
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement;

      if (activeEl) {
        setIsFullscreen(true);
        if (stageRef.current === 1) {
          setStage(2);
        }
      } else {
        setIsFullscreen(false);
        // User exited fullscreen: increase flag value
        if (stageRef.current === 2) {
          onViolationRef.current?.("fullscreen_exit");
        }
      }
    };

    // 2. Window Blur & Tab Visibility Change (User moves to another page, tab, or application -> INCREASES FLAG)
    const handleBlur = () => {
      if (stageRef.current === 2) {
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          try {
            document.exitFullscreen().catch(() => {});
          } catch (_) {}
        }
        onViolationRef.current?.("window_blur");
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && stageRef.current === 2) {
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          try {
            document.exitFullscreen().catch(() => {});
          } catch (_) {}
        }
        onViolationRef.current?.("tab_switch");
      }
    };

    // 3. Block all prohibited shortcut keys (Ctrl + any key, Alt + any key, Win + Shift + S, PrtScn, Esc, F1-F12)
    // NOTE: For shortcut keys, we ONLY block them silently without increasing the violation flag.
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key ? e.key.toUpperCase() : "";
      const isCtrl = e.ctrlKey;
      const isAlt = e.altKey || e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight";
      const isMeta = e.metaKey || e.key === "Meta" || e.key === "OS" || e.key === "Command";

      // --- A. Block ALL Ctrl + any key combinations (Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+X, Ctrl+A, Ctrl+S, Ctrl+W, etc.) ---
      if (isCtrl) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }

      // --- B. Block ALL Alt + any key combinations (Alt+Tab, Alt+F4, Alt+Left, Alt+Right, or single Alt) ---
      if (isAlt) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }

      // --- C. Block Win + Shift + S & ALL Meta/Windows/Command Keys ---
      if (isMeta || (e.shiftKey && (key === "S" || key === "3" || key === "4") && (isMeta || isCtrl))) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("");
          }
        } catch (_) {}
        return false;
      }

      // --- D. Block PrintScreen (prtsrc) on keydown & wipe clipboard buffer ---
      if (
        e.key === "PrintScreen" ||
        e.keyCode === 44 ||
        e.code === "PrintScreen" ||
        (isAlt && (e.key === "PrintScreen" || e.keyCode === 44))
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("");
          }
        } catch (_) {}
        return false;
      }

      // --- E. Block Escape Key completely ---
      if (e.key === "Escape" || e.keyCode === 27 || e.code === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }

      // --- F. Block Function keys F1 through F12 ---
      if (
        (e.keyCode >= 112 && e.keyCode <= 123) ||
        /^F([1-9]|1[0-2])$/i.test(e.key)
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }
    };

    // 4. Block KeyUp on PrintScreen to wipe clipboard data instantly
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen" || e.keyCode === 44 || e.code === "PrintScreen") {
        e.preventDefault();
        e.stopPropagation();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("");
          }
        } catch (_) {}
      }
    };

    // 5. Prevent Context Menu (Right Click Inspection) - ONLY block
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    // 6. Before Unload Warning (Blocks accidental tab/window closure)
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "Leaving the tournament will void your active exam session.";
      return "Leaving the tournament will void your active exam session.";
    };

    // 7. Block clipboard copy, cut, and paste events completely - ONLY block
    const handleClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return false;
    };

    // Register all traps with useCapture = true to intercept before children
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("copy", handleClipboard, true);
    window.addEventListener("cut", handleClipboard, true);
    window.addEventListener("paste", handleClipboard, true);
    document.addEventListener("copy", handleClipboard, true);
    document.addEventListener("cut", handleClipboard, true);
    document.addEventListener("paste", handleClipboard, true);
    window.addEventListener("contextmenu", handleContextMenu, true);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      // Remove all listeners and release traps on unmount / disable
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("copy", handleClipboard, true);
      window.removeEventListener("cut", handleClipboard, true);
      window.removeEventListener("paste", handleClipboard, true);
      document.removeEventListener("copy", handleClipboard, true);
      document.removeEventListener("cut", handleClipboard, true);
      document.removeEventListener("paste", handleClipboard, true);
      window.removeEventListener("contextmenu", handleContextMenu, true);
      window.removeEventListener("beforeunload", handleBeforeUnload);

      // Release keyboard lock if active
      const nav = navigator as any;
      if (nav.keyboard && typeof nav.keyboard.unlock === "function") {
        try {
          nav.keyboard.unlock();
        } catch (_) {}
      }
    };
  }, [enabled]);

  // Overlay is active when candidate is in Stage 2 but exited fullscreen
  const showOverlay = stage === 2 && !isFullscreen;

  return {
    stage,
    isFullscreen,
    isSupported,
    errorMessage,
    showOverlay,
    enterFullscreen,
    releaseAll,
    setErrorMessage,
  };
}
