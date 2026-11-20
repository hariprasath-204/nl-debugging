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

      // Best effort keyboard lock API (supported in Chromium browsers: Chrome, Edge)
      const nav = navigator as any;
      if (nav.keyboard && typeof nav.keyboard.lock === "function") {
        try {
          await nav.keyboard.lock();
        } catch (lockErr) {
          console.warn("navigator.keyboard.lock() non-fatal warning:", lockErr);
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

  // Main listener effect for proctoring enforcement & security traps
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    // 1. Fullscreen Change Handler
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
        // Only trigger violation if we already entered Stage 2
        if (stageRef.current === 2) {
          onViolationRef.current?.("fullscreen_exit");
        }
      }
    };

    // 2. Prevent Keyboard Shortcut Violations (F12, Ctrl+W, Ctrl+T, Ctrl+N, Ctrl+U, Ctrl+Shift+I/J/C)
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key ? e.key.toUpperCase() : "";
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      // F12 (Inspect Element / DevTools)
      if (e.key === "F12" || e.keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl + Shift + I / J / C (Developer Tools)
      if (isCtrlOrMeta && e.shiftKey && (key === "I" || key === "J" || key === "C")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl + W (Close Tab), Ctrl + T (New Tab), Ctrl + N (New Window), Ctrl + U (View Source)
      if (isCtrlOrMeta && (key === "W" || key === "T" || key === "N" || key === "U")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    // 3. Prevent Context Menu (Right Click Inspection)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // 4. Before Unload Leave Warning
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
      return "";
    };

    // Register all listeners
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      // Remove all listeners on unmount
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("contextmenu", handleContextMenu);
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
    setErrorMessage,
  };
}
