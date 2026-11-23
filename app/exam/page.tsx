"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { MonacoEditor } from "@/components/monaco-editor";
import { normalizeCodeNewlines } from "@/lib/utils";
import { ConsolePanel } from "@/components/console-panel";
import { ExamTimer } from "@/components/exam-timer";
import { ExecutionResult, Question, Round, TimerSettingsConfig, Announcement } from "@/types";
import {
  Terminal,
  Maximize2,
  Minimize2,
  Send,
  Eye,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Copy,
  Check,
  Loader2,
  Lock,
  Unlock,
  Timer,
  Sparkles,
  Bell,
  X,
  Wand2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFullscreenGate } from "@/hooks/useFullscreenGate";
import { modalAlert } from "@/components/ui/modal-popup";
import { RoundCharacterGuide } from "@/components/round-character-guide";

const MAX_ALLOWED_VIOLATIONS = 3;

export default function ExamPage() {
  const router = useRouter();

  // Session state
  const [teamId, setTeamId] = useState<string>("");
  const [sessionToken, setSessionToken] = useState<string>("");
  const [teamData, setTeamData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [initError, setInitError] = useState<string | null>(null);

  // Exam session details
  const [deadlineAt, setDeadlineAt] = useState<number>(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const [questionsList, setQuestionsList] = useState<Question[]>([]);

  // Rounds, Question Locks & Dual Timers
  const [roundsList, setRoundsList] = useState<Round[]>([]);
  const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(0);
  const [pendingQuestionToConfirm, setPendingQuestionToConfirm] = useState<Question | null>(null);
  const [showQuestionConfirmModal, setShowQuestionConfirmModal] = useState<boolean>(false);
  const [isHarryDismissed, setIsHarryDismissed] = useState<boolean>(false);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [activeQuestionDeadlineAt, setActiveQuestionDeadlineAt] = useState<number>(0);
  const [completedQuestionIds, setCompletedQuestionIds] = useState<string[]>([]);
  const [timerSettings, setTimerSettings] = useState<TimerSettingsConfig | null>(null);
  const [durationMinutes, setDurationMinutes] = useState<number>(120);
  const [isSelectingMission, setIsSelectingMission] = useState<boolean>(false);

  // Editor and console state
  const [language, setLanguage] = useState<"cpp" | "java">("cpp");
  const [sourceCode, setSourceCode] = useState<string>("");
  const [autosaveStatus, setAutosaveStatus] = useState<"saved" | "saving" | "offline" | "error" | "unsaved">("saved");
  const [consoleResult, setConsoleResult] = useState<ExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sampleToast, setSampleToast] = useState<{
    type: "success" | "error";
    title: string;
    message: string;
    expected: string;
    actual: string;
  } | null>(null);

  // Console tab & custom stdin state
  const [consoleTab, setConsoleTab] = useState<"input" | "output">("output");
  const [customStdin, setCustomStdin] = useState<string>("");

  // Auto-dismiss sample test case toast after 6 seconds
  useEffect(() => {
    if (sampleToast) {
      const timer = setTimeout(() => setSampleToast(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [sampleToast]);

  // Focus Editor Mode & Feature flags
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [features, setFeatures] = useState<any>(null);

  // Submission dialog
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [isSubmittingFinal, setIsSubmittingFinal] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Auto-submission loader during timeout
  const [autoSubmitLoading, setAutoSubmitLoading] = useState<{
    title: string;
    message: string;
  } | null>(null);

  // Real-time Proctoring Metrics (Copy-paste & Tab-switching)
  const [copyPasteCount, setCopyPasteCount] = useState<number>(0);
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);

  // Copy sample test case state
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Autosave debounce timer ref
  const autosaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Real-time Proctor Toast Broadcasts & Audio Chimes
  const [activeToasts, setActiveToasts] = useState<Announcement[]>([]);
  const [dismissedToastIds, setDismissedToastIds] = useState<string[]>([]);
  const chimedToastIdsRef = useRef<Set<string>>(new Set());

  // Web Audio alert chime
  const playAlertChime = useCallback((priority: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      if (priority === "critical") {
        // Urgent 3-tone saw alert
        [880, 659.25, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now + idx * 0.12);
          gain.gain.setValueAtTime(0.2, now + idx * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 0.2);
        });
      } else {
        // Pleasant bell chime
        [587.33, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.15);
          gain.gain.setValueAtTime(0.15, now + idx * 0.15);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.15);
          osc.stop(now + idx * 0.15 + 0.35);
        });
      }
    } catch (e) { }
  }, []);

  const dismissToast = (id: string) => {
    setDismissedToastIds((prev) => [...prev, id]);
    setActiveToasts((prev) => prev.filter((a) => a.id !== id));
  };

  // 1. Initialize Exam Session from Server
  useEffect(() => {
    const tId = sessionStorage.getItem("codathan_team_id") || localStorage.getItem("codathan_team_id");
    const token = sessionStorage.getItem("codathan_session_token") || localStorage.getItem("codathan_session_token");

    if (!tId || !token) {
      router.push("/login");
      return;
    }

    setTeamId(tId);
    setSessionToken(token);

    const initExam = async () => {
      try {
        const res = await fetch("/api/exam/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ teamId: tId, token, action: "start" }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          if (data.code === "EVENT_NOT_STARTED") {
            router.push("/exam/waiting");
            return;
          }
          if (data.code === "EVENT_ENDED") {
            router.push("/exam/ended");
            return;
          }
          if (data.code === "EVENT_TIMEOUT") {
            router.push("/exam/timeout");
            return;
          }
          if (data.code === "ALREADY_LOGGED_IN") {
            setInitError(data.error);
          } else {
            setInitError(data.error || "Failed to initialize examination session.");
          }
          setIsLoading(false);
          return;
        }

        if (data.team) {
          setTeamData(data.team);
        }

        const exam = data.exam;
        setDeadlineAt(exam.deadlineAt);
        // Reset and track exam state
        // Dynamic Rounds & Timer Settings Loading
        if (Array.isArray(exam.rounds)) {
          setRoundsList(exam.rounds);
          const sRounds = [...exam.rounds].sort((a: Round, b: Round) => (a.order || 0) - (b.order || 0));
          let activeIdx = 0;
          if (data.team?.currentRoundId) {
            const found = sRounds.findIndex((r) => r.id === data.team.currentRoundId);
            if (found >= 0) activeIdx = found;
          } else {
            const completed = Array.isArray(exam.completedQuestionIds) ? exam.completedQuestionIds : [];
            for (let i = 0; i < sRounds.length; i++) {
              const r = sRounds[i];
              const rQs = (exam.questions || []).filter(
                (q: Question) => q.roundId === r.id || (!q.roundId && i === 0)
              );
              const rDone =
                rQs.length > 0 &&
                rQs.every((q: Question) => completed.includes(q.id));
              if (!rDone) {
                activeIdx = i;
                break;
              }
            }
          }
          setCurrentRoundIndex(activeIdx);
        }
        if (Array.isArray(exam.completedQuestionIds)) {
          setCompletedQuestionIds(exam.completedQuestionIds);
        }
        if (exam.timerSettings) {
          setTimerSettings(exam.timerSettings);
          if (exam.timerSettings.totalEventMinutes) {
            setDurationMinutes(Number(exam.timerSettings.totalEventMinutes));
          }
        }
        if (exam.durationMinutes) {
          setDurationMinutes(Number(exam.durationMinutes));
        }

        // Dynamic Question Loading
        if (Array.isArray(exam.questions) && exam.questions.length > 0) {
          setQuestionsList(exam.questions);
          if (exam.activeQuestionId) {
            const currentQ = exam.questions.find((q: Question) => q.id === exam.activeQuestionId) || exam.questions[0];
            setQuestion(currentQ);
            setActiveQuestionId(exam.activeQuestionId);
            setActiveQuestionDeadlineAt(exam.activeQuestionDeadlineAt || 0);
          } else {
            setActiveQuestionId(null);
            setQuestion(exam.questions[0]);
          }
        } else if (exam.question) {
          setQuestionsList([exam.question]);
          setQuestion(exam.question);
          if (exam.activeQuestionId) {
            setActiveQuestionId(exam.activeQuestionId);
            setActiveQuestionDeadlineAt(exam.activeQuestionDeadlineAt || 0);
          }
        }

        // Source code is loaded directly from Firebase Firestore cloud draft only if matching this question
        const activeQ = exam.activeQuestionId
          ? (exam.questions?.find((q: Question) => q.id === exam.activeQuestionId) || exam.question)
          : exam.question || exam.questions?.[0];

        const isDraftForThisQ =
          exam.latestDraft?.questionId
            ? exam.latestDraft.questionId === activeQ?.id
            : !exam.activeQuestionId;

        if (isDraftForThisQ && exam.latestDraft?.sourceCode && exam.latestDraft.sourceCode.trim().length > 0) {
          setLanguage(exam.latestDraft.language || "cpp");
          setSourceCode(normalizeCodeNewlines(exam.latestDraft.sourceCode));
        } else {
          const chosenLang = exam.latestDraft?.language || "cpp";
          setLanguage(chosenLang);
          setSourceCode(normalizeCodeNewlines(getStarterTemplate(chosenLang, activeQ)));
        }

        if (exam.features) {
          setFeatures(exam.features);
        }

        setIsLoading(false);
      } catch (err: any) {
        setInitError(err.message || "Failed to connect to examination server.");
        setIsLoading(false);
      }
    };

    initExam();
  }, [router]);

  // Periodic session heartbeat (every 30s) to keep workstation session active and alive
  useEffect(() => {
    if (!teamId || !sessionToken) return;

    const interval = setInterval(() => {
      fetch("/api/auth/verify-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, token: sessionToken }),
      }).catch(() => { });
    }, 30000);

    return () => clearInterval(interval);
  }, [teamId, sessionToken]);

  // Single debounced violation handler for fullscreen exits, window blurs, and tab switching
  const lastViolationTimeRef = useRef<number>(0);

  const handleProctorViolation = useCallback(
    (eventType: string) => {
      const now = Date.now();
      // Debounce window blur, visibility change, and fullscreen exit within 1200ms
      if (now - lastViolationTimeRef.current < 1200) {
        return;
      }
      lastViolationTimeRef.current = now;

      setTabSwitchCount((prev) => prev + 1);

      if (!teamId || !sessionToken) return;

      fetch("/api/exam/proctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "tab_switch",
          teamId,
          token: sessionToken,
          eventType,
        }),
      }).catch(() => { });
    },
    [teamId, sessionToken]
  );

  // Fullscreen gate hook managing two stages and browser security listeners
  const {
    stage,
    errorMessage: fullscreenError,
    showOverlay,
    cursorNearTop,
    enterFullscreen,
    releaseAll,
  } = useFullscreenGate({
    onViolation: handleProctorViolation,
    enabled: !isLoading && !initError,
  });

  // Real-time Proctoring Listener: Tab Switching and Window Focus Tracking
  useEffect(() => {
    if (!teamId || !sessionToken || stage !== 2) return;

    let blurTimestamp = 0;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        blurTimestamp = Date.now();
        handleProctorViolation("tab_blur");
      } else {
        const awaySecs = blurTimestamp ? Math.round((Date.now() - blurTimestamp) / 1000) : 0;
        fetch("/api/exam/proctor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "tab_switch",
            teamId,
            token: sessionToken,
            eventType: "tab_focus",
            durationAwaySeconds: awaySecs,
          }),
        }).catch(() => { });
      }
    };

    const handleWindowBlur = () => {
      blurTimestamp = Date.now();
      handleProctorViolation("window_blur");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [teamId, sessionToken, stage, handleProctorViolation]);

  // Real-time Proctoring: Code Copy-Paste Detection
  const handlePasteCode = useCallback(
    (pastedText: string) => {
      if (!teamId || !sessionToken || !pastedText) return;
      setCopyPasteCount((prev) => prev + 1);
      const lines = pastedText.split("\n").length;
      const chars = pastedText.length;

      fetch("/api/exam/proctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "paste",
          teamId,
          token: sessionToken,
          pastedText,
          linesCount: lines,
          charCount: chars,
        }),
      }).catch(() => { });
    },
    [teamId, sessionToken]
  );

  // 2. Manual Save Code Draft
  const handleManualSaveCode = useCallback(
    async (showNotification = false): Promise<boolean> => {
      if (!teamId || !sessionToken) return false;
      setAutosaveStatus("saving");

      try {
        const res = await fetch("/api/exam/autosave", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamId,
            token: sessionToken,
            questionId: activeQuestionId,
            language,
            sourceCode,
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setAutosaveStatus("saved");
          if (showNotification) {
            modalAlert("Your solution code has been successfully saved to the server.", "Code Saved", "success");
          }
          return true;
        } else {
          setAutosaveStatus("error");
          if (showNotification) {
            modalAlert(data.error || "Failed to save code. Please try again.", "Save Failed", "error");
          }
          return false;
        }
      } catch (err: any) {
        setAutosaveStatus("error");
        if (showNotification) {
          modalAlert("Network error saving code to server.", "Save Failed", "error");
        }
        return false;
      }
    },
    [teamId, sessionToken, activeQuestionId, language, sourceCode]
  );

  const DEFAULT_STARTER_CODES: Record<"cpp" | "java", string> = {
    cpp: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>

using namespace std;

int main() {
    // Fast I/O for competitive programming
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Enter your code here. Read input from STDIN. Print output to STDOUT
    

    return 0;
}
`,
    java: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Enter your code here. Read input from STDIN. Print output to STDOUT
        

        sc.close();
    }
}
`,
  };

  const getStarterTemplate = useCallback((lang: "cpp" | "java", q: Question | null): string => {
    let raw = "";
    if (q?.starterCode?.[lang] && q.starterCode[lang].trim().length > 0) {
      raw = q.starterCode[lang];
    } else {
      raw = DEFAULT_STARTER_CODES[lang] || "";
    }
    return normalizeCodeNewlines(raw);
  }, []);

  const handleCodeChange = (newCode: string) => {
    setSourceCode(newCode);
    setAutosaveStatus("unsaved");
  };

  const handleLanguageChange = (newLang: "cpp" | "java") => {
    if (newLang !== language) {
      setLanguage(newLang);
      const template = normalizeCodeNewlines(getStarterTemplate(newLang, question));
      setSourceCode(template);
      setAutosaveStatus("unsaved");
    }
  };

  // 3. Run Code with Custom or Sample Input
  const handleRunCode = async (stdin: string) => {
    setIsRunning(true);
    setConsoleResult(null);
    setSampleToast(null);

    // If custom stdin is empty, automatically feed current question's sample input
    const sampleInput = question?.sampleTestCases?.[0]?.input || "";
    const effectiveStdin = typeof stdin === "string" && stdin.trim().length > 0 ? stdin : (customStdin || sampleInput);

    try {
      const res = await fetch("/api/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          token: sessionToken,
          language,
          sourceCode,
          stdin: effectiveStdin,
        }),
      });

      const data = await res.json();

      if (data.result) {
        setConsoleResult(data.result);

        // Verify if output matches current question's sample test case output
        const sampleExpected = (question?.sampleTestCases?.[0]?.expectedOutput || "").trim();
        const actualOut = (data.result.stdout || "").trim();
        const isMatched = data.result.status === "success" && actualOut === sampleExpected;

        if (isMatched) {
          setSampleToast({
            type: "success",
            title: "OUTPUT MATCH",
            message: `Sample test case passed! Program output exactly matches expected result: "${sampleExpected}".`,
            expected: sampleExpected,
            actual: actualOut,
          });
        } else {
          setSampleToast({
            type: "error",
            title: "OUTPUT NOT MATCH",
            message:
              data.result.status !== "success"
                ? (data.result.stderr || "Runtime or compilation error during execution.")
                : `Output mismatch. Expected: "${sampleExpected}", but received: "${actualOut || '[Empty]'}"`,
            expected: sampleExpected,
            actual: actualOut || data.result.stderr || "[Empty / Error]",
          });
        }
      } else {
        setConsoleResult({
          stdout: "",
          stderr: data.error || "Compilation failed.",
          exitCode: 1,
          status: "runtime_error",
        });
        setSampleToast({
          type: "error",
          title: "OUTPUT NOT MATCH",
          message: data.error || "Execution failed. Check your logic and code.",
          expected: (question?.sampleTestCases?.[0]?.expectedOutput || "").trim(),
          actual: data.error || "Error",
        });
      }
    } catch (err: any) {
      setConsoleResult({
        stdout: "",
        stderr: err.message || "Failed to reach execution service.",
        exitCode: 500,
        status: "provider_unavailable",
      });
      setSampleToast({
        type: "error",
        title: "OUTPUT NOT MATCH",
        message: err.message || "Execution service error.",
        expected: (question?.sampleTestCases?.[0]?.expectedOutput || "").trim(),
        actual: err.message || "Error",
      });
    } finally {
      setIsRunning(false);
    }
  };

  // 4. Toggle Focus Editor Mode
  const toggleFocusMode = () => {
    setIsFocusMode((prev) => !prev);
  };

  // Trigger Confirmation Modal before locking question
  const handleInitiateMissionSelection = (selectedQ: Question) => {
    setPendingQuestionToConfirm(selectedQ);
    setShowQuestionConfirmModal(true);
  };

  // Advance to Next Round (triggers when Hermione popup button is clicked)
  const handleAdvanceToNextRound = async () => {
    const sorted =
      roundsList.length > 0
        ? [...roundsList].sort((a, b) => (a.order || 0) - (b.order || 0))
        : [{ id: "round-1", name: "Round 1", order: 1, questionsTarget: 1, createdAt: 0, updatedAt: 0 }];

    const nextIdx = currentRoundIndex + 1;
    if (nextIdx >= sorted.length) {
      router.push("/exam/completed");
      return;
    }

    const nextRnd = sorted[nextIdx];
    setCurrentRoundIndex(nextIdx);
    setIsHarryDismissed(false); // Reset Harry so he dynamically introduces next round!

    try {
      await fetch("/api/exam/advance-round", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          token: sessionToken,
          roundId: nextRnd.id,
        }),
      });
    } catch (e) {
      console.error("Failed to advance round on server:", e);
    }
  };

  // Select Mission & Lock Question (called after confirmation)
  const handleSelectMission = async (selectedQ: Question) => {
    setIsSelectingMission(true);
    try {
      const res = await fetch("/api/exam/select-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          token: sessionToken,
          questionId: selectedQ.id,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        modalAlert(data.error || "Failed to select question.", "Mission Lock Error", "error");
        return;
      }

      setQuestion(selectedQ);
      setActiveQuestionId(selectedQ.id);
      setActiveQuestionDeadlineAt(0);
      setConsoleResult(null);
      setSampleToast(null);

      const chosenLang = language || "cpp";
      const template = getStarterTemplate(chosenLang, selectedQ);
      setSourceCode(normalizeCodeNewlines(template));
    } catch (e: any) {
      modalAlert("Network error selecting mission.", "Connection Error", "error");
    } finally {
      setIsSelectingMission(false);
    }
  };

  // Individual Question Timer removed (maintain only whole championship countdown)
  const isQuestionExpiringRef = useRef<boolean>(false);
  const handleQuestionExpire = useCallback(async () => { }, []);

  // 5. Final Submission
  const handleFinalSubmit = async () => {
    if (!activeQuestionId) return;
    setIsSubmittingFinal(true);
    setSubmitError(null);

    try {
      // Save current editor code draft to server for this specific question
      await fetch("/api/exam/autosave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          token: sessionToken,
          questionId: activeQuestionId,
          language,
          sourceCode,
        }),
      }).catch(() => { });
      setAutosaveStatus("saved");

      const leader = teamData?.members?.find((m: any) => m.isLeader);

      const res = await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          token: sessionToken,
          questionId: activeQuestionId,
          memberId: leader?.id,
          language,
          sourceCode,
          copyPasteCount,
          tabSwitchCount,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setSubmitError(data.error || "Failed to submit solution.");
        setIsSubmittingFinal(false);
        return;
      }

      setShowSubmitModal(false);
      setIsSubmittingFinal(false);

      // ONLY ADVANCE IF ALL TEST CASES PASSED!
      if (!data.allPassed || data.canMoveToNext === false) {
        await modalAlert(
          data.participantMessage || "Testcases not match! Check your logic and code.",
          "Testcases Not Match",
          "error"
        );
        return;
      }

      // Record individual question solve timing and cumulative finish time into local teamData
      if (data.questionId && data.questionSolveTimeFormatted) {
        setTeamData((prev: any) => {
          if (!prev) return prev;
          const qSolveTimes = { ...(prev.questionSolveTimes || {}) };
          qSolveTimes[data.questionId] = {
            questionId: data.questionId,
            questionTitle: question?.title || "Mission",
            timeTakenFormatted: data.questionSolveTimeFormatted,
            timeTakenSeconds: data.questionSolveTimeSeconds,
          };
          return {
            ...prev,
            questionSolveTimes: qSolveTimes,
            totalFinishTimeFormatted: data.totalFinishTimeFormatted || prev.totalFinishTimeFormatted,
            totalFinishTimeSeconds: data.totalFinishTimeSeconds || prev.totalFinishTimeSeconds,
          };
        });
      }

      const currentQId = activeQuestionId;
      const updatedCompleted = completedQuestionIds.includes(currentQId)
        ? completedQuestionIds
        : [...completedQuestionIds, currentQId];
      setCompletedQuestionIds(updatedCompleted);
      setActiveQuestionId(null);
      setActiveQuestionDeadlineAt(0);
      setIsHarryDismissed(false);
      setConsoleResult(null);
      setSampleToast(null);

      // Check if all questions across all rounds are finished
      const allDone = questionsList.length > 0 && questionsList.every((q) => updatedCompleted.includes(q.id));
      if (allDone) {
        sessionStorage.setItem("codathan_completion", JSON.stringify(data));
        router.push("/exam/completed");
      } else {
        await modalAlert(
          "All test cases passed! Mission completed successfully. Returning to Event Missions to choose your next challenge.",
          "Mission Solved Successfully",
          "success"
        );
      }
    } catch (err: any) {
      setSubmitError(err.message || "Network error submitting solution.");
      setIsSubmittingFinal(false);
    }
  };

  // 6. Handle timer expiry / timeout auto-flush (NO ALERT BOX - shows saving loading screen then navigates to ended)
  const isExpiringRef = useRef<boolean>(false);
  const handleExpireTimeout = useCallback(async () => {
    if (isExpiringRef.current) return;
    isExpiringRef.current = true;

    // Show Auto-submission Loading Modal (NO ALERT BOX)
    setAutoSubmitLoading({
      title: "Championship Duration Expired",
      message: "Total event time has reached zero. Saving and sealing your final mission code to the server archives... Please wait.",
    });

    try {
      const leader = teamData?.members?.find((m: any) => m.isLeader) || teamData?.members?.[0];
      await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          token: sessionToken,
          questionId: activeQuestionId,
          memberId: leader?.id,
          language,
          sourceCode,
          copyPasteCount,
          tabSwitchCount,
          isTimeout: true,
        }),
      });
    } catch (e) {
      console.warn("Auto-submit on timeout warning:", e);
    }

    // Brief delay so saving progress is visible to the candidate
    await new Promise((r) => setTimeout(r, 1500));

    // Release all keys, unlock keyboard, and exit fullscreen
    releaseAll();

    // Automatically navigate to ended page (NO ALERT POPUP)
    router.push("/exam/ended");
  }, [teamId, sessionToken, teamData, language, sourceCode, copyPasteCount, tabSwitchCount, router, activeQuestionId, releaseAll]);

  // Handle Event Ended by Admin (NO ALERT BOX - shows saving loading screen then navigates to ended)
  const isEndingRef = useRef<boolean>(false);
  const handleEventEnded = useCallback(async () => {
    if (isEndingRef.current) return;
    isEndingRef.current = true;

    // Show Auto-submission Loading Modal (NO ALERT BOX)
    setAutoSubmitLoading({
      title: "Event Concluded by Administrator",
      message: "The tournament has been concluded by the event administration. Saving and sealing your final code to the server archives... Please wait.",
    });

    try {
      const leader = teamData?.members?.find((m: any) => m.isLeader) || teamData?.members?.[0];
      await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          token: sessionToken,
          questionId: activeQuestionId,
          memberId: leader?.id,
          language,
          sourceCode,
          copyPasteCount,
          tabSwitchCount,
          isTimeout: true,
        }),
      });
    } catch (e) {
      console.warn("Auto-submit on event end warning:", e);
    }

    // Brief delay so saving progress is visible to the candidate
    await new Promise((r) => setTimeout(r, 1500));

    // Release all keys, unlock keyboard, and exit fullscreen

    // Automatically navigate to ended page (NO ALERT POPUP)
    router.push("/exam/ended");
  }, [teamId, sessionToken, teamData, language, sourceCode, copyPasteCount, tabSwitchCount, router, activeQuestionId, releaseAll]);

  // 7. Background Event State Polling (checks for admin END EVENT, TIMEOUT, or PAUSE)
  useEffect(() => {
    if (!teamId || !sessionToken || isLoading || initError) return;

    const checkEventLifecycle = async () => {
      try {
        const res = await fetch(`/api/exam/status?teamId=${teamId}`);
        const data = await res.json();
        if (data.success) {
          if (data.features) {
            setFeatures(data.features);
          }
          if (data.durationMinutes) {
            setDurationMinutes(Number(data.durationMinutes));
          }
          if (data.isExamGateOpen === false) {
            setInitError("The examination arena is currently locked by event administrators.");
            return;
          }
          if (data.isEnded) {
            handleEventEnded();
            return;
          }
          if (data.isExpired || data.remainingMs <= 0) {
            handleExpireTimeout();
            return;
          }
          if (!data.isLive && !data.isPaused) {
            router.push("/exam/waiting");
            return;
          }

          // Handle incoming live toast announcements
          if (data.announcements && Array.isArray(data.announcements)) {
            const unDismissed = data.announcements.filter(
              (a: Announcement) => !dismissedToastIds.includes(a.id)
            );
            setActiveToasts(unDismissed);

            unDismissed.forEach((a: Announcement) => {
              if (!chimedToastIdsRef.current.has(a.id)) {
                chimedToastIdsRef.current.add(a.id);
                playAlertChime(a.priority);
              }
            });
          }
        }
      } catch (e) { }
    };

    const interval = setInterval(checkEventLifecycle, 3500);
    return () => clearInterval(interval);
  }, [teamId, sessionToken, isLoading, initError, router, handleExpireTimeout, dismissedToastIds, playAlertChime]);

  // Copy sample case
  const copyTestCase = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-400" />
        <span className="text-xs font-mono tracking-wider text-slate-400">
          INITIALIZING SECURE COMPETITION ENVIRONMENT...
        </span>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 min-h-screen bg-[#06070a]">
        <div className="max-w-md w-full ww-card border border-[#c5a059]/40 rounded-2xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-rose-500/10 border-2 border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="font-cinzel text-xl font-bold text-white">Access Prohibited</h2>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">{initError}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="btn-ww-secondary !py-3 !px-6 text-xs font-cinzel tracking-wider rounded"
            >
              Return to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 1: Information Page (Pre-Fullscreen Briefing)
  // Fills the entire viewport (100vh / 100vw). Only ONE button: "Go to Fullscreen Mode".
  // =========================================================================
  if (stage === 1) {
    return (
      <div className="min-h-screen w-screen fixed inset-0 z-50 bg-[#06070a] text-slate-200 overflow-y-auto flex flex-col justify-between p-6 sm:p-10 select-none">
        {/* Background Ambience */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="ember-particle w-1.5 h-1.5 left-[15%] [animation:emberRise_7s_linear_infinite]" />
          <div className="ember-particle w-2 h-2 left-[80%] [animation:emberRise_10s_linear_infinite_1s]" />
        </div>

        {/* Top Header & Branding */}
        <div className="max-w-4xl mx-auto w-full text-center space-y-3 relative z-10 pt-4">
          <div className="ww-category-badge">✦ STAGE 1: EXAMINATION BRIEFING &amp; PROTOCOLS ✦</div>
          <h1 className="text-3xl sm:text-5xl font-cinzel font-extrabold text-[#ffd700] drop-shadow-[0_2px_15px_rgba(255,215,0,0.7)]">
            NATIONAL LEVEL CODATHAN 2k26 Terminal Access
          </h1>
          <div className="text-xs sm:text-sm font-sans max-w-2xl mx-auto space-y-0.5 pt-1">
            <div className="text-[#ffd700] font-cinzel font-bold">
              Ayya Nadar Janaki Ammal College (Autonomous)
            </div>
            <div className="text-amber-200/90 font-cinzel font-semibold text-xs">
              Department of Computer Applications (UG and PG)
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <span className="px-3 py-1 rounded bg-[#c5a059]/15 border border-[#ffd700]/40 text-[#ffd700] font-mono font-bold text-xs">
              TEAM: {teamId}
            </span>
            {teamData?.teamName && (
              <span className="text-slate-300 font-cinzel text-xs font-semibold">
                ({teamData.teamName})
              </span>
            )}
          </div>
        </div>

        {/* Core Instructions & Rules Box */}
        <div className="max-w-4xl mx-auto w-full space-y-6 my-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="ww-card p-5 space-y-2">
              <h3 className="font-cinzel text-sm font-bold text-[#ffd700] flex items-center gap-2">
                <span>✦</span> Duo Squad Collaboration &amp; Single PC
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Both 2 registered teammates must collaborate exclusively on this authorized workstation. Logging into another computer triggers an immediate session lock.
              </p>
            </div>

            <div className="ww-card p-5 space-y-2">
              <h3 className="font-cinzel text-sm font-bold text-[#ffd700] flex items-center gap-2">
                <span>✦</span> {durationMinutes}-Minute Server Countdown
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                The timer is server-authoritative. Use the SAVE CODE button to save your code drafts manually. Final submission will save and evaluate your solution.
              </p>
            </div>
          </div>

          {/* Strict Anti-Cheating & Violation Warnings */}
          <div className="p-6 rounded-xl bg-amber-950/40 border-2 border-amber-500/60 shadow-[0_0_30px_rgba(245,158,11,0.2)] space-y-3">
            <div className="flex items-center gap-2.5 text-amber-300 font-cinzel font-bold text-sm tracking-wide">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>STRICT ENVIRONMENT PROCTORING ACTIVE</span>
            </div>
            <p className="text-xs text-amber-100/90 leading-relaxed font-sans font-medium">
              Do not switch tabs or apps. Violations are recorded.
            </p>
            <div className="p-3.5 rounded-lg bg-[#0c0e15]/90 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="text-slate-300 font-sans">
                Maximum Allowed Violations: <strong className="text-amber-400 font-mono font-bold">{MAX_ALLOWED_VIOLATIONS}</strong>
              </span>
              <span className="text-[11px] text-amber-300/80 font-sans">
                Exceeding limit flags squad for proctor review &amp; disqualification
              </span>
            </div>
          </div>

          {/* Browser Error Notice */}
          {fullscreenError && (
            <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-300 text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-lg text-center font-sans">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{fullscreenError}</span>
            </div>
          )}
        </div>

        {/* Bottom Action Area: ONLY ONE BUTTON */}
        <div className="max-w-md mx-auto w-full text-center space-y-3 relative z-10 pb-4">
          <button
            type="button"
            onClick={enterFullscreen}
            className="btn-ww-primary w-full !py-4 !px-8 rounded-xl !text-sm font-cinzel font-bold tracking-widest uppercase flex items-center justify-center gap-3 shadow-[0_0_25px_rgba(255,215,0,0.5)] transition-all transform hover:scale-[1.02]"
          >
            <Maximize2 className="w-5 h-5" />
            <span>Go to Fullscreen Mode</span>
          </button>
          <p className="text-[11px] text-slate-400 font-sans">
            Entering fullscreen enables the secure examination terminal and locks unauthorized shortcuts.
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: Protected Content (Active Only in Fullscreen)
  // When fullscreen is exited, content is hidden and full-page overlay is shown.
  // =========================================================================
  return (
    <>
      {/* Anti-Screen Capture Print Blocker */}
      <style jsx global>{`
        @media print {
          html, body {
            display: none !important;
            visibility: hidden !important;
          }
        }
      `}</style>

      {/* Auto-Submission Loading Overlay (shown when countdown finishes) */}
      {autoSubmitLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#0c0e15] border-2 border-[#ffd700]/70 p-8 rounded-2xl max-w-md w-full mx-4 shadow-[0_0_50px_rgba(255,215,0,0.3)] text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#ffd700]/10 border border-[#ffd700]/50 flex items-center justify-center mx-auto relative">
              <Loader2 className="w-8 h-8 text-[#ffd700] animate-spin" />
              <Clock className="w-4 h-4 text-amber-300 absolute inset-0 m-auto" />
            </div>
            <div className="space-y-2">
              <div className="text-[11px] font-cinzel tracking-widest text-[#c5a059] uppercase font-bold">
                Time Limit Reached
              </div>
              <h3 className="text-xl font-cinzel font-bold text-[#ffd700]">
                {autoSubmitLoading.title}
              </h3>
              <p className="text-sm font-cinzel text-slate-300 leading-relaxed">
                {autoSubmitLoading.message}
              </p>
            </div>
            <div className="w-full bg-[#161922] rounded-full h-2 overflow-hidden border border-[#c5a059]/30">
              <div className="bg-gradient-to-r from-amber-500 via-[#ffd700] to-yellow-300 h-full w-full animate-pulse" />
            </div>
            <p className="text-[11px] font-mono text-[#c5a059]/90 uppercase tracking-wider">
              Autosubmission in progress... Please do not close this window
            </p>
          </div>
        </div>
      )}

      {/* Top Cursor Security Warning Banner */}
      {cursorNearTop && !showOverlay && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-gradient-to-r from-rose-950 via-rose-900 to-rose-950 border-b-2 border-rose-500 py-2 px-4 text-center text-rose-200 text-xs font-cinzel font-bold tracking-widest uppercase flex items-center justify-center gap-3 shadow-[0_4px_25px_rgba(244,63,94,0.7)] animate-pulse">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>Restricted Zone • Moving cursor to top window controls / exit buttons is strictly prohibited</span>
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
        </div>
      )}

      {/* Full-Page Overlay when candidate exits fullscreen in Stage 2 */}
      {showOverlay && (
        <div className="fixed inset-0 z-50 bg-[#06070a]/98 backdrop-blur-2xl flex items-center justify-center p-6 text-center select-none animate-fadeIn">
          <div className="max-w-md w-full ww-card p-8 space-y-6 border-2 border-rose-500/80 shadow-[0_0_50px_rgba(244,63,94,0.3)]">
            <div className="w-16 h-16 rounded-full bg-rose-500/15 border-2 border-rose-500/50 text-rose-400 flex items-center justify-center mx-auto animate-bounce">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-rose-400">
                Fullscreen exited. Click to return
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Examination workspace is paused. Exiting fullscreen mode has been recorded as a proctoring violation.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/30 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Recorded Violations:</span>
              <span className={`font-bold ${tabSwitchCount >= MAX_ALLOWED_VIOLATIONS ? "text-rose-400" : "text-[#ffd700]"}`}>
                {tabSwitchCount} / {MAX_ALLOWED_VIOLATIONS}
              </span>
            </div>

            {fullscreenError && (
              <div className="p-3 rounded-lg bg-rose-950/70 border border-rose-700 text-xs text-rose-300 font-sans">
                {fullscreenError}
              </div>
            )}

            <button
              type="button"
              onClick={enterFullscreen}
              className="btn-ww-primary w-full py-3.5 px-6 rounded-lg text-xs font-cinzel font-bold tracking-widest uppercase flex items-center justify-center gap-2"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Return to Fullscreen Mode</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Examination Workspace: Hidden if Fullscreen is Exited */}
      <div className={`${showOverlay ? "hidden" : "flex flex-col h-screen w-full bg-[#06070a] overflow-hidden select-none"}`}>
        {!activeQuestionId ? (
          /* ========================================================
             EVENT MISSIONS DASHBOARD (Codathon Gold & Obsidian Theme)
             ======================================================== */
          <div className="flex-1 flex flex-col h-full bg-[#06070a] overflow-y-auto p-4 sm:p-8 font-sans text-slate-200 select-none">
            {/* Header with Title, Live Total Timer Pill, Sector, Lot */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#c5a059]/30">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#ffd700] font-cinzel tracking-wider flex items-center gap-3">
                  <Sparkles className="w-7 h-7 text-[#ffd700]" />
                  <span>Event Missions</span>
                </h1>
                {deadlineAt > 0 && (
                  <ExamTimer
                    deadlineAt={deadlineAt}
                    isPaused={showOverlay}
                    onExpire={handleExpireTimeout}
                    label="EVENT TIMER"
                    theme="gold"
                  />
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-white font-cinzel">
                  Lot: <span className="text-[#ffd700] font-mono font-bold">{teamId}</span>
                </span>
              </div>
            </div>

            {/* Display ONLY Current Round Questions & Round Progression */}
            {(() => {
              const sortedRounds =
                roundsList.length > 0
                  ? [...roundsList].sort((a, b) => (a.order || 0) - (b.order || 0))
                  : [
                    { id: "round-1", name: "Round 1", order: 1, questionsTarget: 1, createdAt: 0, updatedAt: 0 },
                    { id: "round-2", name: "Round 2", order: 2, questionsTarget: 1, createdAt: 0, updatedAt: 0 },
                  ];
              const safeRoundIndex = Math.min(Math.max(0, currentRoundIndex), sortedRounds.length - 1);
              const currentRound = sortedRounds[safeRoundIndex] || sortedRounds[0];
              const roundQuestions = questionsList.filter(
                (q) => q.roundId === currentRound.id || (!q.roundId && currentRound.order === 1)
              );
              const completedInCurrentRound = roundQuestions.filter((q) =>
                completedQuestionIds.includes(q.id)
              );
              const isCurrentRoundFinished =
                roundQuestions.length > 0 &&
                roundQuestions.every((q) => completedQuestionIds.includes(q.id));
              const isLastRound = safeRoundIndex >= sortedRounds.length - 1;

              const getOrdinal = (n: number) => {
                const s = ["th", "st", "nd", "rd"];
                const v = n % 100;
                return n + (s[(v - 20) % 10] || s[v] || s[0]);
              };

              const harryMessage =
                completedInCurrentRound.length > 0
                  ? `${getOrdinal(completedInCurrentRound.length)} question complete! Choose next question.`
                  : `${currentRound.name || `Round ${currentRound.order}`} Started - Select one question`;

              return (
                <div className="space-y-6 mt-6 max-w-5xl mx-auto w-full">
                  {/* Round Header Bar with Progress Indicator */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#c5a059]/30 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#c5a059]/20 border border-[#ffd700]/40 flex items-center justify-center text-[#ffd700] shadow-[0_0_15px_rgba(255,215,0,0.25)]">
                        <Layers className="w-5 h-5 text-[#ffd700]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl font-extrabold text-white font-cinzel tracking-wide">
                            {currentRound.name || `Round ${currentRound.order}`}
                          </h2>
                          <span className="text-xs text-slate-400 font-mono">
                            (Round {safeRoundIndex + 1} of {sortedRounds.length})
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-sans">
                          {isCurrentRoundFinished
                            ? "All missions in this round have been successfully completed!"
                            : `Select a mission to begin. Complete all ${roundQuestions.length} missions to unlock the next round.`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isCurrentRoundFinished ? (
                        <span className="flex items-center gap-1.5 text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/50 px-4 py-1.5 rounded-full font-cinzel font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>ROUND COMPLETED</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs text-[#ffd700] bg-[#c5a059]/20 border border-[#ffd700]/50 px-4 py-1.5 rounded-full font-cinzel font-bold shadow-[0_0_12px_rgba(255,215,0,0.25)]">
                          <Unlock className="w-3.5 h-3.5 text-[#ffd700]" />
                          <span>ACTIVE ROUND</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Active Round Questions List */}
                  {roundQuestions.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-[#0c0e15] border border-[#c5a059]/30 text-center text-xs text-slate-400 font-cinzel">
                      No missions assigned in this round yet.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {roundQuestions.map((q) => {
                        const isDone = completedQuestionIds.includes(q.id);
                        const solveData = teamData?.questionSolveTimes?.[q.id];
                        return (
                          <div
                            key={q.id}
                            className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${isDone
                              ? "bg-[#0a140e] border-emerald-500/40 opacity-90 shadow-md"
                              : "bg-[#0c0e15] border-[#c5a059]/40 hover:border-[#ffd700] hover:shadow-[0_0_25px_rgba(255,215,0,0.18)] transform hover:-translate-y-0.5"
                              }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2.5">
                                <span className="text-white font-bold text-base font-cinzel tracking-wide">
                                  {q.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
                                <span className="text-[#ffd700] font-bold">{q.points || 10} Points</span>
                                <span>•</span>
                                <span className="flex items-center gap-1.5 text-slate-300">
                                  <Timer className="w-3.5 h-3.5 text-[#ffd700]" />
                                  <span>{timerSettings?.perQuestionMinutes || 30} Minutes Target</span>
                                </span>
                              </div>

                              {/* Question Finished Time Badge on Selection Card */}
                              {isDone && solveData?.timeTakenFormatted && (
                                <div className="flex items-center gap-2 pt-1">
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/50 text-xs font-mono text-emerald-300 font-bold shadow-[0_0_12px_rgba(16,185,129,0.25)]">
                                    <Clock className="w-3.5 h-3.5 text-[#ffd700]" />
                                    <span>Finished in: <strong className="text-[#ffd700]">{solveData.timeTakenFormatted}</strong></span>
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="shrink-0 flex flex-col sm:items-end gap-1.5">
                              {isDone ? (
                                <div className="flex flex-col sm:items-end gap-1">
                                  <span className="px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/60 font-cinzel font-bold text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    <span>COMPLETED</span>
                                  </span>
                                  {solveData?.timeTakenFormatted && (
                                    <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                                      Time: {solveData.timeTakenFormatted}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <Button
                                  type="button"
                                  variant="cyan"
                                  size="md"
                                  disabled={isSelectingMission}
                                  onClick={() => handleInitiateMissionSelection(q)}
                                  className="px-6 py-2.5 font-cinzel tracking-wider uppercase shadow-lg shadow-[#ffd700]/25 hover:brightness-110 active:scale-[0.98] transition-all"
                                >
                                  START MISSION
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Question Selection Lock Confirmation Modal (Styled in Second Image Style) */}
                  {showQuestionConfirmModal && pendingQuestionToConfirm && (
                    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none">
                      <div className="flex flex-col items-center w-full max-w-lg space-y-0 relative animate-modal-pop">
                        {/* 1. Speech Bubble on Top with Yellow Border */}
                        <div className="relative w-full p-5 sm:p-6 rounded-2xl bg-[#0b101d]/98 backdrop-blur-xl border-2 border-[#ffd700] shadow-[0_0_40px_rgba(255,215,0,0.35)] text-left space-y-4">
                          {/* Close Button */}
                          <button
                            onClick={() => {
                              setShowQuestionConfirmModal(false);
                              setPendingQuestionToConfirm(null);
                            }}
                            className="absolute top-3.5 right-3.5 p-1 rounded-full text-slate-400 hover:text-[#ffd700] hover:bg-white/10 transition-colors"
                            aria-label="Dismiss Modal"
                          >
                            <X className="w-4 h-4" />
                          </button>

                          {/* Character Header Pill */}
                          <div className="flex items-center gap-2 border-b border-[#ffd700]/25 pb-2.5">
                            <Wand2 className="w-4 h-4 text-[#ffd700]" />
                            <span className="font-cinzel font-bold text-xs sm:text-sm tracking-widest text-[#ffd700] uppercase">
                              Harry Potter
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 ml-auto uppercase bg-[#ffd700]/10 border border-[#ffd700]/30 px-2 py-0.5 rounded-full">
                              Mission Lock Decree
                            </span>
                          </div>

                          <div className="space-y-1">
                            <h3 className="font-cinzel text-lg sm:text-xl font-bold text-white tracking-wide">
                              Confirm Question Selection
                            </h3>
                            <p className="text-xs text-slate-300 font-sans">
                              Review your chosen problem parameters before locking into this mission.
                            </p>
                          </div>

                          {/* Selected Question Details */}
                          <div className="p-3.5 rounded-xl bg-[#070913] border border-[#c5a059]/30 space-y-2">
                            <div className="text-white font-cinzel font-bold text-base flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-[#ffd700]" />
                              <span>{pendingQuestionToConfirm.title}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-300 font-mono">
                              <span className="text-[#ffd700] font-bold">{pendingQuestionToConfirm.points || 10} Points</span>
                              <span>•</span>
                              <span className="flex items-center gap-1 text-slate-300">
                                <Timer className="w-3.5 h-3.5 text-[#ffd700]" />
                                <span>{timerSettings?.perQuestionMinutes || 30} Min Target</span>
                              </span>
                            </div>
                          </div>

                          {/* Strict Lock Warning Notice */}
                          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/50 flex items-start gap-2.5">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <div className="text-xs text-amber-200/90 leading-relaxed font-sans">
                              <strong className="text-amber-300 font-cinzel block mb-0.5">Strict Examination Lock:</strong>
                              Once confirmed, you <strong>cannot move to another question</strong> until you finish and submit this selected question!
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#c5a059]/20">
                            <Button
                              type="button"
                              variant="outline"
                              disabled={isSelectingMission}
                              onClick={() => {
                                setShowQuestionConfirmModal(false);
                                setPendingQuestionToConfirm(null);
                              }}
                              className="border-slate-700 text-slate-300 hover:bg-slate-800 font-cinzel !py-2 !px-4 text-xs"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              variant="cyan"
                              loading={isSelectingMission}
                              onClick={() => {
                                if (pendingQuestionToConfirm) {
                                  handleSelectMission(pendingQuestionToConfirm);
                                  setShowQuestionConfirmModal(false);
                                  setPendingQuestionToConfirm(null);
                                }
                              }}
                              className="font-cinzel tracking-wider uppercase shadow-[0_0_20px_rgba(255,215,0,0.3)] !bg-gradient-to-r !from-[#c5a059] !to-[#ffd700] !text-black font-bold !py-2 !px-5 text-xs"
                            >
                              Confirm &amp; Start Mission
                            </Button>
                          </div>
                        </div>

                        {/* 2. Downward Speech Bubble Triangular Notch pointing to Character */}
                        <div className="relative flex justify-center -mt-[2px] z-10 pointer-events-none">
                          <div className="w-0 h-0 border-l-[11px] border-l-transparent border-r-[11px] border-r-transparent border-t-[11px] border-t-[#ffd700]" />
                        </div>

                        {/* 3. Chibi Character in Center */}
                        <div className="relative w-28 h-36 sm:w-32 sm:h-40 flex items-center justify-center my-1 pointer-events-none">
                          <div className="absolute inset-0 rounded-full bg-[#ffd700]/25 blur-2xl animate-pulse" />
                          <Image
                            src="/hp-assets/harry-chibi.png"
                            alt="Harry Potter"
                            fill
                            sizes="128px"
                            className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.95)]"
                            priority
                          />
                        </div>

                        {/* 4. Bottom Character Role Label */}
                        <div className="text-center pointer-events-none">
                          <span className="font-cinzel text-xs font-extrabold tracking-widest text-[#ffd700] uppercase drop-shadow-[0_2px_10px_rgba(255,215,0,0.6)]">
                            Gryffindor Seeker
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Interactive Dynamic Character Guides */}
                  {/* Hermione (Girl Character) pops up when current round finishes */}
                  {isCurrentRoundFinished && (
                    <RoundCharacterGuide
                      character="hermione"
                      message={
                        isLastRound
                          ? `${currentRound.name || `Round ${currentRound.order}`} Complete! Outstanding brilliance! All tournament rounds have been completed!`
                          : `${currentRound.name || `Round ${currentRound.order}`} Complete! Splendid performance. Ready to proceed to the next round?`
                      }
                      nextRoundButtonLabel={isLastRound ? "FINISH TOURNAMENT" : "GO TO NEXT ROUND"}
                      onNextRoundClick={handleAdvanceToNextRound}
                    />
                  )}

                  {/* Harry (Boy Character) pops up at round start & updates when a question finishes */}
                  {!isCurrentRoundFinished && !isHarryDismissed && (
                    <RoundCharacterGuide
                      character="harry"
                      message={harryMessage}
                      autoHideAfterMs={7000}
                      onHide={() => setIsHarryDismissed(true)}
                    />
                  )}
                </div>
              );
            })()}
          </div>
        ) : (
          /* ========================================================
             CODING WORKSPACE (Locked Question + Dual Timers)
             ======================================================== */
          <>
            {/* Top Examination Control Ribbon */}
            <div className="h-14 bg-[#0c0e15] border-b border-[#c5a059]/30 px-4 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#ffd700]" />
                  <span className="font-cinzel font-bold text-sm tracking-wider text-[#ffd700] hidden sm:inline">
                    {siteConfig.name}
                  </span>
                </div>

                <span className="text-[#c5a059]/40">|</span>

                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-[#ffd700] font-bold bg-[#c5a059]/15 px-2 py-0.5 rounded border border-[#ffd700]/30">{teamId}</span>
                  <span className="text-slate-400 hidden md:inline font-sans">({teamData?.teamName})</span>
                </div>
              </div>

              {/* Center: Total Event Countdown Timer (Whole Time) */}
              <div className="flex items-center gap-3">
                {/* Total Event Timer */}
                {deadlineAt > 0 && (
                  <ExamTimer
                    deadlineAt={deadlineAt}
                    isPaused={showOverlay}
                    onExpire={handleExpireTimeout}
                    label="TOTAL"
                    theme="gold"
                  />
                )}

                {/* Question Lock Status */}
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-[11px] font-bold">
                  <Lock className="w-3 h-3 text-amber-400" />
                  <span>LOCKED TO QUESTION</span>
                </span>

                {/* Focus Editor Mode / View Question Toggle Button */}
                {features?.focusEditorMode !== false && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={toggleFocusMode}
                    className="text-xs"
                  >
                    {isFocusMode ? (
                      <>
                        <Minimize2 className="w-3.5 h-3.5 mr-1.5 text-[#ffd700]" />
                        <span>Split Screen</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-3.5 h-3.5 mr-1.5 text-[#ffd700]" />
                        <span>Focus Editor</span>
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Right: Submit Question Solution Button */}
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="cyan"
                  size="sm"
                  disabled={features?.finalSubmission === false}
                  onClick={() => setShowSubmitModal(true)}
                  title={
                    features?.finalSubmission === false
                      ? "Final submissions are currently locked by administrators."
                      : "Submit Question Solution"
                  }
                  className={`shadow-[#ffd700]/20 font-bold ${features?.finalSubmission === false ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                >
                  <Send className="w-3.5 h-3.5 mr-1.5" />
                  {features?.finalSubmission === false ? "Submissions Locked" : "Submit Solution"}
                </Button>
              </div>
            </div>

            {/* Main Workspace (Split-Screen / Focus Mode) */}
            <div className="flex-1 flex overflow-hidden relative">
              {/* Left Panel: Question Workspace */}
              <div
                className={`relative h-full overflow-y-auto border-r border-[#c5a059]/30 transition-all duration-300 ${isFocusMode ? "w-0 hidden" : "w-full md:w-[45%] lg:w-[42%]"
                  } bg-[#0c0e15]/95 text-slate-200 p-6 space-y-6 select-text`}
              >
                {/* Active Round Mission Indicator / Strict Question Lock Display */}
                {(() => {
                  const currentRoundQuestions = questionsList.filter(
                    (q) => (question?.roundId ? q.roundId === question.roundId : true)
                  );
                  const currentRoundName =
                    roundsList.find((r) => r.id === question?.roundId)?.name || "Current Round";

                  if (timerSettings?.strictQuestionLocking || currentRoundQuestions.length <= 1) {
                    return (
                      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-[#0c0e15] border border-[#c5a059]/40 relative z-10 shadow-sm">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="px-2.5 py-0.5 rounded bg-[#ffd700]/15 text-[#ffd700] border border-[#ffd700]/40 font-cinzel text-xs font-bold shrink-0 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffd700] animate-ping" />
                            {currentRoundName} Mission
                          </span>
                          <span className="text-xs font-cinzel text-slate-300 font-bold truncate">
                            {question?.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-cinzel tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/40 shrink-0">
                          <Lock className="w-3 h-3 text-amber-400" />
                          <span>LOCKED TO MISSION</span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 relative z-10 border-b border-[#c5a059]/30">
                      {currentRoundQuestions.map((q, idx) => {
                        const isActive = q.id === question?.id;
                        return (
                          <button
                            key={q.id || idx}
                            type="button"
                            onClick={() => {
                              setQuestion(q);
                              setActiveQuestionId(q.id);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-cinzel font-bold transition-all shrink-0 flex items-center gap-1.5 ${isActive
                              ? "bg-[#ffd700] text-[#06070a] shadow-[0_0_12px_rgba(255,215,0,0.4)] ring-1 ring-[#ffd700]"
                              : "bg-[#0c0e15] text-slate-300 border border-[#c5a059]/30 hover:border-[#ffd700]/50 hover:text-white"
                              }`}
                          >
                            <span>Problem {idx + 1}</span>
                            <span className="text-[10px] font-mono opacity-80 truncate max-w-[100px]">
                              {q.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Question Header */}
                <div className="space-y-2 relative z-10 border-b border-[#c5a059]/20 pb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-cinzel font-bold uppercase px-2.5 py-0.5 rounded bg-[#c5a059]/15 text-[#ffd700] border border-[#ffd700]/30">
                      {roundsList.find((r) => r.id === question?.roundId)?.name || "Competition"} Mission
                    </span>
                  </div>

                  <h1 className="text-xl font-cinzel font-bold text-[#ffd700] tracking-tight">
                    {question?.title}
                  </h1>
                </div>

                {/* Description */}
                {features?.questionViewing === false ? (
                  <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-300 text-xs text-center font-cinzel space-y-1">
                    <Lock className="w-5 h-5 mx-auto text-amber-400" />
                    <div className="font-bold">PROBLEM STATEMENT HIDDEN</div>
                    <div className="text-[11px] text-amber-200/80">Question viewing is restricted by competition administrators.</div>
                  </div>
                ) : (
                  <div className="space-y-2 relative z-10 text-xs sm:text-sm leading-relaxed text-slate-300 whitespace-pre-wrap font-sans">
                    <h3 className="font-cinzel text-xs uppercase font-bold text-[#e7ca7a] tracking-wider">
                      Problem Statement
                    </h3>
                    <p>{question?.description}</p>
                  </div>
                )}

                {/* Output Format */}
                {question?.outputFormat && (
                  <div className="space-y-2 relative z-10 text-xs sm:text-sm">
                    <h3 className="font-cinzel text-xs uppercase font-bold text-[#e7ca7a] tracking-wider mb-1">
                      Output Format
                    </h3>
                    <pre className="p-3 rounded-lg bg-[#06070a] border border-[#c5a059]/30 text-slate-200 font-mono text-xs whitespace-pre-wrap">
                      {question?.outputFormat}
                    </pre>
                  </div>
                )}

                {/* Sample Test Cases */}
                <div className="space-y-4 relative z-10">
                  <h3 className="font-cinzel text-xs uppercase font-bold text-[#e7ca7a] tracking-wider">
                    Sample Test Cases
                  </h3>

                  {question?.sampleTestCases?.map((tc, idx) => (
                    <div
                      key={tc.id || idx}
                      className="p-4 rounded-xl bg-[#06070a] border border-[#c5a059]/30 space-y-3 shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-cinzel font-bold text-[#ffd700]">
                          Sample Case {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyTestCase(tc.input, idx)}
                          className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#ffd700] transition-colors"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy Stdin
                            </>
                          )}
                        </button>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] text-[#e7ca7a] font-cinzel font-bold">Input:</span>
                          <button
                            type="button"
                            onClick={() => {
                              setCustomStdin(tc.input);
                              setConsoleTab("input");
                            }}
                            className="px-2.5 py-0.5 rounded bg-[#ffd700]/15 hover:bg-[#ffd700]/30 text-[#ffd700] border border-[#ffd700]/40 text-[11px] font-cinzel font-bold tracking-wider flex items-center gap-1 transition-all shadow-sm active:scale-95"
                            title="Click to automatically fill input into Custom Input console and switch to input tab"
                          >
                            <Terminal className="w-3 h-3 text-[#ffd700]" />
                            <span>Use</span>
                          </button>
                        </div>
                        <pre className="p-2.5 rounded bg-[#0c0e15] border border-[#c5a059]/20 font-mono text-xs text-slate-200 whitespace-pre-wrap">
                          {tc.input}
                        </pre>
                      </div>

                      <div>
                        <span className="text-[11px] text-[#e7ca7a] font-cinzel font-bold block mb-1">Expected Output:</span>
                        <pre className="p-2 rounded bg-[#0c0e15] border border-[#c5a059]/20 font-mono text-xs text-emerald-400 whitespace-pre-wrap">
                          {tc.expectedOutput}
                        </pre>
                      </div>

                      {tc.explanation && (
                        <div className="text-xs text-slate-400 pt-1 border-t border-[#c5a059]/20 font-sans">
                          <strong className="text-[#ffd700] font-cinzel">Explanation: </strong>
                          {tc.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Panel: Code Editor & Console */}
              <div
                className={`flex flex-col h-full ${isFocusMode ? "w-full" : "w-full md:w-[55%] lg:w-[58%]"
                  } transition-all duration-300`}
              >
                {/* Top Half: Monaco Editor */}
                <div className="flex-1 h-[62%] w-full min-h-[300px]">
                  <MonacoEditor
                    language={language}
                    onLanguageChange={handleLanguageChange}
                    sourceCode={sourceCode}
                    onChange={handleCodeChange}
                    autosaveStatus={autosaveStatus}
                    onSave={() => handleManualSaveCode(true)}
                    onPasteCode={handlePasteCode}
                    defaultTemplate={getStarterTemplate(language, question)}
                    cppDisabled={features?.cppCompiler === false}
                    javaDisabled={features?.javaCompiler === false}
                  />
                </div>

                {/* Bottom Half: Console & Execution Output */}
                <div className="h-[38%] w-full min-h-[220px]">
                  <ConsolePanel
                    onRun={handleRunCode}
                    isRunning={isRunning}
                    result={consoleResult}
                    onClear={() => {
                      setConsoleResult(null);
                      setSampleToast(null);
                      setCustomStdin("");
                    }}
                    sampleTestCase={question?.sampleTestCases?.[0]}
                    sampleMatch={sampleToast}
                    activeTab={consoleTab}
                    onTabChange={setConsoleTab}
                    customInput={customStdin}
                    onCustomInputChange={setCustomStdin}
                    disabled={
                      features?.customRun === false ||
                      (language === "cpp" && features?.cppCompiler === false) ||
                      (language === "java" && features?.javaCompiler === false)
                    }
                    disabledReason={
                      (language === "cpp" && features?.cppCompiler === false) ||
                        (language === "java" && features?.javaCompiler === false)
                        ? `${language.toUpperCase()} compiler is disabled by administrator`
                        : "Custom run execution is disabled by event administrator"
                    }
                  />
                </div>
              </div>
            </div>

            {/* Output Matched / Not Matched Floating Notification Toast */}
            {sampleToast && (
              <div
                className={`fixed top-16 right-6 z-50 p-4 rounded-xl shadow-2xl border flex items-start gap-3 max-w-md transition-all animate-in fade-in slide-in-from-top-4 backdrop-blur-md ${sampleToast.type === "success"
                  ? "bg-emerald-950/95 border-emerald-500/70 text-emerald-200 shadow-emerald-900/40"
                  : "bg-rose-950/95 border-rose-500/70 text-rose-200 shadow-rose-900/40"
                  }`}
              >
                {sampleToast.type === "success" ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className="font-bold text-xs uppercase tracking-wider font-cinzel">
                    {sampleToast.title}
                  </div>
                  <div className="text-xs mt-0.5 font-mono">
                    {sampleToast.message}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSampleToast(null)}
                  className="text-slate-400 hover:text-white text-xs font-bold ml-2 p-1"
                  title="Close Toast"
                >
                  ✕
                </button>
              </div>
            )}

            {/* FINAL SUBMIT CONFIRMATION MODAL (Styled in Second Image Style) */}
            {showSubmitModal && (
              <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none">
                <div className="flex flex-col items-center w-full max-w-lg space-y-0 relative animate-modal-pop">
                  {/* 1. Speech Bubble on Top with Yellow Border */}
                  <div className="relative w-full p-5 sm:p-6 rounded-2xl bg-[#0b101d]/98 backdrop-blur-xl border-2 border-[#ffd700] shadow-[0_0_40px_rgba(255,215,0,0.35)] text-left space-y-4">
                    {/* Close Button */}
                    <button
                      onClick={() => setShowSubmitModal(false)}
                      className="absolute top-3.5 right-3.5 p-1 rounded-full text-slate-400 hover:text-[#ffd700] hover:bg-white/10 transition-colors"
                      aria-label="Dismiss Modal"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    {/* Character Header Pill */}
                    <div className="flex items-center gap-2 border-b border-[#ffd700]/25 pb-2.5">
                      <Wand2 className="w-4 h-4 text-[#ffd700]" />
                      <span className="font-cinzel font-bold text-xs sm:text-sm tracking-widest text-[#ffd700] uppercase">
                        Harry Potter
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 ml-auto uppercase bg-[#ffd700]/10 border border-[#ffd700]/30 px-2 py-0.5 rounded-full">
                        Submission Decree
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-cinzel text-lg sm:text-xl font-bold text-white tracking-wide">
                        Final Solution Submission
                      </h3>
                      <p className="text-xs text-slate-300 font-sans">
                        Only the registered Team Leader can submit the final solution for <strong>{teamId}</strong>. Once submitted, further edits are locked.
                      </p>
                    </div>

                    {submitError && (
                      <div className="p-3 rounded-lg bg-rose-950/70 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="p-3.5 rounded-xl bg-[#0c0e15] border border-[#c5a059]/30 space-y-2 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span className="font-cinzel text-[#e7ca7a]">Selected Language:</span>
                        <span className="font-mono text-[#ffd700] font-bold uppercase">{language}</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span className="font-cinzel text-[#e7ca7a]">Evaluation Suite:</span>
                        <span className="text-emerald-400 font-semibold">Hidden Test Suite</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#c5a059]/20">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmittingFinal}
                        onClick={() => setShowSubmitModal(false)}
                        className="border-slate-700 text-slate-300 hover:bg-slate-800 font-cinzel !py-2 !px-4 text-xs"
                      >
                        Continue Coding
                      </Button>

                      <Button
                        type="button"
                        variant="cyan"
                        loading={isSubmittingFinal}
                        onClick={handleFinalSubmit}
                        className="font-cinzel tracking-wider uppercase shadow-[0_0_20px_rgba(255,215,0,0.3)] !bg-gradient-to-r !from-[#c5a059] !to-[#ffd700] !text-black font-bold !py-2 !px-5 text-xs"
                      >
                        Confirm &amp; Submit Solution
                      </Button>
                    </div>
                  </div>

                  {/* 2. Downward Speech Bubble Triangular Notch pointing to Character */}
                  <div className="relative flex justify-center -mt-[2px] z-10 pointer-events-none">
                    <div className="w-0 h-0 border-l-[11px] border-l-transparent border-r-[11px] border-r-transparent border-t-[11px] border-t-[#ffd700]" />
                  </div>

                  {/* 3. Chibi Character in Center */}
                  <div className="relative w-28 h-36 sm:w-32 sm:h-40 flex items-center justify-center my-1 pointer-events-none">
                    <div className="absolute inset-0 rounded-full bg-[#ffd700]/25 blur-2xl animate-pulse" />
                    <Image
                      src="/hp-assets/harry-chibi.png"
                      alt="Harry Potter"
                      fill
                      sizes="128px"
                      className="object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.95)]"
                      priority
                    />
                  </div>

                  {/* 4. Bottom Character Role Label */}
                  <div className="text-center pointer-events-none">
                    <span className="font-cinzel text-xs font-extrabold tracking-widest text-[#ffd700] uppercase drop-shadow-[0_2px_10px_rgba(255,215,0,0.6)]">
                      Gryffindor Seeker
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Real-Time Floating Proctor Toast Notifications */}
            {activeToasts.length > 0 && (
              <div className="fixed top-16 right-6 z-[9999] flex flex-col gap-3 max-w-md w-full pointer-events-none">
                {activeToasts.map((toast) => {
                  const isCritical = toast.priority === "critical";
                  const isHigh = toast.priority === "high";

                  return (
                    <div
                      key={toast.id}
                      className={`pointer-events-auto p-4 rounded-2xl bg-[#0c0e15]/95 backdrop-blur-xl border-2 transition-all transform animate-in fade-in slide-in-from-top-4 duration-300 ${isCritical
                        ? "border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.45)]"
                        : isHigh
                          ? "border-[#ffd700] shadow-[0_0_25px_rgba(255,215,0,0.3)]"
                          : "border-[#c5a059]/60 shadow-[0_0_15px_rgba(197,160,89,0.2)]"
                        }`}
                    >
                      {/* Toast Header */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isCritical
                              ? "bg-rose-500/20 text-rose-400 border border-rose-500/50 animate-pulse"
                              : "bg-[#c5a059]/20 text-[#ffd700] border border-[#c5a059]/50"
                              }`}
                          >
                            <Bell className="w-4 h-4" />
                          </div>
                          <div>
                            <span
                              className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${isCritical
                                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                : isHigh
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                                  : "bg-[#c5a059]/20 text-[#ffd700] border border-[#c5a059]/40"
                                }`}
                            >
                              {toast.priority.toUpperCase()} PROCTOR NOTICE
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => dismissToast(toast.id)}
                          className="text-slate-400 hover:text-white p-1 rounded transition-colors"
                          title="Dismiss alert"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Toast Title */}
                      <div className="font-cinzel font-bold text-white text-xs mb-1">
                        {toast.title}
                      </div>

                      {/* Toast Body */}
                      <div className="text-[11px] text-slate-200 font-sans leading-relaxed mb-3">
                        {toast.message}
                      </div>

                      {/* Toast Footer Action */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <span className="text-[9px] text-slate-400 font-mono">
                          {new Date(toast.createdAt).toLocaleTimeString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => dismissToast(toast.id)}
                          className="px-3 py-1 rounded-lg bg-[#c5a059] hover:bg-[#ffd700] text-black font-bold text-[10px] transition-all flex items-center gap-1 shadow-md"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Acknowledge
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
