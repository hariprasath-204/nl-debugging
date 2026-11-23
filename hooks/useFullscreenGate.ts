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
  cursorNearTop: boolean;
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
  const [cursorNearTop, setCursorNearTop] = useState<boolean>(false);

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
          // Explicitly pass Escape, F11, and others to suppress Chrome's exit-fullscreen prompt
          await nav.keyboard.lock(["Escape", "F11", "F12"]);
        } catch (lockErr) {
          // If array argument isn't accepted, try locking all keys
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

  // Explicit release method to restore all keys, unlock keyboard, and exit fullscreen
  const releaseAll = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    // 1. Release Chromium Keyboard Lock
    const nav = navigator as any;
    if (nav.keyboard && typeof nav.keyboard.unlock === "function") {
      try {
        nav.keyboard.unlock();
      } catch (_) {}
    }

    // 2. Exit browser fullscreen mode if active
    if (document.fullscreenElement) {
      try {
        document.exitFullscreen().catch(() => {});
      } catch (_) {}
    }

    setCursorNearTop(false);
  }, []);

  // Main listener effect for proctoring enforcement & security traps
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    // Ensure initial history state is trapped
    try {
      window.history.pushState(null, "", window.location.href);
    } catch (_) {}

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
        // Only trigger violation if candidate was already in Stage 2
        if (stageRef.current === 2) {
          onViolationRef.current?.("fullscreen_exit");
        }
      }
    };

    // 2. Block all prohibited shortcut keys (Esc, F1-F12, Alt combos, Ctrl combos, Meta)
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key ? e.key.toUpperCase() : "";
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const isAlt = e.altKey;

      // --- A. Block Escape Key completely ---
      if (e.key === "Escape" || e.keyCode === 27 || e.code === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (stageRef.current === 2) {
          onViolationRef.current?.("escape_key_attempt");
        }
        return false;
      }

      // --- Block PrintScreen & Screen Capture Shortcuts ---
      if (
        e.key === "PrintScreen" ||
        e.keyCode === 44 ||
        e.code === "PrintScreen" ||
        (isCtrlOrMeta && e.shiftKey && (key === "S" || key === "3" || key === "4")) ||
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
        if (stageRef.current === 2) {
          onViolationRef.current?.("screenshot_attempt");
        }
        return false;
      }

      // --- B. Block Function keys F1 through F12 ---
      if (
        (e.keyCode >= 112 && e.keyCode <= 123) ||
        /^F([1-9]|1[0-2])$/i.test(e.key)
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }

      // --- C. Block Alt Combinations (Alt+Left, Alt+Right, Alt+F4, Alt+Tab, Alt+Home, etc.) ---
      if (isAlt) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }

      // --- E. Block ALL Meta / Windows / Command Keys & Shortcuts (e.g. Win+Shift+S) ---
      if (e.key === "Meta" || e.key === "OS" || e.key === "Command" || e.metaKey) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("");
          }
        } catch (_) {}
        if (stageRef.current === 2) {
          onViolationRef.current?.("meta_key_attempt");
        }
        return false;
      }

      // --- F. BLOCK ALL CTRL SHORTCUTS (Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+X, Ctrl+A, Ctrl+Y, Ctrl+S, etc.) ---
      if (isCtrlOrMeta) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (stageRef.current === 2) {
          onViolationRef.current?.("shortcut_blocked");
        }
        return false;
      }

      // --- F. Block Backspace when outside editable inputs (Prevents browser Back navigation) ---
      if (e.key === "Backspace" || e.keyCode === 8) {
        const target = e.target as HTMLElement | null;
        const isEditable =
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable ||
            target.closest(".monaco-editor"));

        if (!isEditable) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }
      }
    };

    // 2b. Block KeyUp on PrintScreen to wipe clipboard data instantly
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen" || e.keyCode === 44 || e.code === "PrintScreen") {
        e.preventDefault();
        e.stopPropagation();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("");
          }
        } catch (_) {}
        if (stageRef.current === 2) {
          onViolationRef.current?.("screenshot_attempt");
        }
      }
    };

    // 3. Prevent Context Menu (Right Click Inspection)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    // 4. Before Unload Warning (Blocks accidental tab/window closure)
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "Leaving the tournament will void your active exam session.";
      return "Leaving the tournament will void your active exam session.";
    };

    // 5. History PopState Trap (Blocks Browser Back/Forward buttons)
    const handlePopState = (e: PopStateEvent) => {
      try {
        window.history.pushState(null, "", window.location.href);
      } catch (_) {}
      if (stageRef.current === 2) {
        onViolationRef.current?.("history_navigation_blocked");
      }
    };

    // 6. Top Boundary Cursor Detection
    // When the mouse hovers at the extreme top edge (clientY <= 15), Chrome/Edge displays
    // the fullscreen exit pill / tabs / (X) button. We detect this and warn the candidate.
    let topDebounceTimer: any = null;
    const handleMouseMove = (e: MouseEvent) => {
      if (stageRef.current !== 2) return;

      if (e.clientY <= 15) {
        setCursorNearTop(true);
        if (!topDebounceTimer) {
          onViolationRef.current?.("cursor_top_boundary");
          topDebounceTimer = setTimeout(() => {
            topDebounceTimer = null;
          }, 3000);
        }
      } else if (e.clientY > 35) {
        setCursorNearTop(false);
      }
    };

    // 7. Cursor Window Leave Detection (Mouse leaves the viewport, especially at the top)
    const handleMouseLeave = (e: MouseEvent) => {
      if (stageRef.current !== 2) return;
      if (e.clientY <= 0 || !e.relatedTarget) {
        setCursorNearTop(true);
        onViolationRef.current?.("cursor_left_window");
      }
    };

    // 8. Prevent Drag & Drop out of the window
    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };
    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
    };

    // 9. Block clipboard copy, cut, and paste events completely
    const handleClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (stageRef.current === 2) {
        onViolationRef.current?.("clipboard_blocked");
      }
      return false;
    };

    // Register all traps with useCapture = true to intercept before children
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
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
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("dragstart", handleDragStart, true);
    window.addEventListener("drop", handleDrop, true);

    return () => {
      // Remove all listeners and release traps on unmount / disable
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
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
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("dragstart", handleDragStart, true);
      window.removeEventListener("drop", handleDrop, true);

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
    cursorNearTop,
    enterFullscreen,
    releaseAll,
    setErrorMessage,
  };
}
