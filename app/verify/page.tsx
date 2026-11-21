"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { CameraCapture } from "@/components/camera-capture";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Users,
  ArrowRight,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FaceVerificationPage() {
  const router = useRouter();

  const [team, setTeam] = useState<any>(null);
  const [currentMemberIndex, setCurrentMemberIndex] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "warning" | "error"; msg: string } | null>(null);
  const [allDone, setAllDone] = useState<boolean>(false);
  const [isFaceDisabledByAdmin, setIsFaceDisabledByAdmin] = useState<boolean>(false);
  const [redirectSeconds, setRedirectSeconds] = useState<number>(3);

  // Automatically navigate to next page (Competition Rules) once verification is complete
  useEffect(() => {
    if (!allDone) return;

    const timer = setInterval(() => {
      setRedirectSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    const redirectTimeout = setTimeout(() => {
      router.push("/exam/instructions");
    }, 3000);

    return () => {
      clearInterval(timer);
      clearTimeout(redirectTimeout);
    };
  }, [allDone, router]);

  useEffect(() => {
    const teamId = sessionStorage.getItem("codathan_team_id") || localStorage.getItem("codathan_team_id");
    const token = sessionStorage.getItem("codathan_session_token") || localStorage.getItem("codathan_session_token");

    if (!teamId || !token) {
      router.push("/login");
      return;
    }

    // Check if face recognition is globally disabled by admin
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          const faceCfg = data.config.faceRecognition;
          const features = data.config.features;
          const isFaceDisabled =
            features?.faceRecognition === false ||
            !faceCfg?.enabled ||
            faceCfg?.mode === "disabled";
          if (isFaceDisabled) {
            setIsFaceDisabledByAdmin(true);
            setAllDone(true);
            router.replace("/exam/instructions");
            return;
          }
        }
      })
      .catch((e) => console.error(e));

    // Fetch authoritative live team data from Firebase via server API
    fetch("/api/auth/verify-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId, token }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.team) {
          setTeam(data.team);
          const unverifiedIdx = data.team.members.findIndex((m: any) => !m.verified);
          if (unverifiedIdx !== -1) {
            setCurrentMemberIndex(unverifiedIdx);
          } else {
            setAllDone(true);
          }
        } else if (data.code === "INVALID_TOKEN" || data.code === "ALREADY_LOGGED_IN") {
          router.push("/login");
        }
      })
      .catch((err) => {
        console.warn("Session check retry warning:", err);
      });
  }, [router]);

  const handleCapture = async (liveSnapshotBase64: string) => {
    if (!team) return;
    const member = team.members[currentMemberIndex];
    if (!member) return;

    setIsVerifying(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/face-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: team.id,
          participantId: member.id,
          memberId: member.id,
          memberIndex: currentMemberIndex,
          livePhotoBase64: liveSnapshotBase64,
          liveImage: liveSnapshotBase64,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.verified) {
        setFeedback({
          type: "error",
          msg: data.error || data.message || "Face verification failed. Please align your face in good light and retry.",
        });
        setIsVerifying(false);
        return;
      }

      // Mark current member as verified in local state
      const updatedMembers = [...team.members];
      updatedMembers[currentMemberIndex] = {
        ...updatedMembers[currentMemberIndex],
        verified: true,
        confidence: data.confidence,
      };

      const updatedTeam = { ...team, members: updatedMembers };
      setTeam(updatedTeam);

      setFeedback({
        type: "success",
        msg: `Match Confirmed for ${member.name}! (Confidence: ${Math.round((data.confidence || 0.95) * 100)}%)`,
      });

      // Move to next unverified member or complete
      const nextUnverifiedIdx = updatedMembers.findIndex(
        (m: any, idx: number) => idx > currentMemberIndex && !m.verified
      );
      if (nextUnverifiedIdx !== -1) {
        setTimeout(() => {
          setCurrentMemberIndex(nextUnverifiedIdx);
          setFeedback(null);
        }, 1500);
      } else {
        const anyRemaining = updatedMembers.findIndex((m: any) => !m.verified);
        if (anyRemaining !== -1) {
          setTimeout(() => {
            setCurrentMemberIndex(anyRemaining);
            setFeedback(null);
          }, 1500);
        } else {
          setAllDone(true);
        }
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message || "Face verification request failed." });
    } finally {
      setIsVerifying(false);
    }
  };

  if (!team) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh] bg-[#06070a]">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
      </div>
    );
  }

  const currentMember = team.members[currentMemberIndex];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8 bg-[#06070a] text-slate-200">
      {/* Top Banner */}
      <div className="text-center space-y-2">
        <div className="ww-category-badge">
          <span>✦ IDENTITY &amp; BIOMETRIC GATE ✦</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-cinzel font-extrabold text-[#ffd700] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          Team Member Identity Verification
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto font-sans">
          {isFaceDisabledByAdmin
            ? "Face verification has been waived by event configuration. You may enter directly."
            : `All registered members of ${team.teamName} (${team.id}) must verify live biometric identity.`}
        </p>
      </div>

      {/* Member Progress Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {team.members.map((m: any, idx: number) => {
          const isCurrent = currentMemberIndex === idx;
          const isDone = m.verified || isFaceDisabledByAdmin;

          return (
            <div
              key={m.id || idx}
              className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${
                isDone
                  ? "bg-[#1a472a]/40 border-emerald-500/50 text-emerald-300"
                  : isCurrent
                  ? "bg-[#0c0e15] border-[#ffd700] shadow-[0_0_15px_rgba(255,215,0,0.3)] text-white"
                  : "bg-[#0c0e15]/50 border-[#c5a059]/25 text-slate-500"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 font-cinzel ${
                  isDone
                    ? "bg-emerald-500 text-slate-950"
                    : isCurrent
                    ? "bg-[#ffd700] text-[#06070a]"
                    : "bg-[#131722] text-slate-400 border border-[#c5a059]/30"
                }`}
              >
                {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>

              <div className="truncate">
                <span className="text-xs font-bold block truncate font-cinzel text-slate-100">{m.name}</span>
                <span className="text-[10px] text-slate-400 block font-mono">
                  {m.registerNumber}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Verification Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl text-sm flex items-center gap-3 font-sans ${
            feedback.type === "success"
              ? "bg-[#1a472a]/70 border border-emerald-600 text-emerald-200"
              : feedback.type === "warning"
              ? "bg-amber-950/70 border border-amber-600 text-amber-200"
              : "bg-rose-950/70 border border-rose-600 text-rose-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Main Verification Frame or Completion Box */}
      {!allDone && !isFaceDisabledByAdmin ? (
        <CameraCapture
          key={currentMember.id}
          participantName={currentMember.name}
          referencePhotoUrl={currentMember.photoUrl}
          onCapture={handleCapture}
          isVerifying={isVerifying}
        />
      ) : (
        <div className="ww-card p-8 text-center space-y-5">
          <div className="relative w-28 h-36 mx-auto [animation:candleFloat_5s_ease-in-out_infinite]">
            <Image
              src="/hp-assets/hermione-chibi.png"
              alt="Hermione Granger"
              fill
              sizes="112px"
              className="object-contain drop-shadow-[0_0_20px_rgba(255,215,0,0.5)]"
            />
          </div>

          <div className="w-14 h-14 rounded-full bg-emerald-500/15 border-2 border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <h2 className="text-2xl font-cinzel font-bold text-[#ffd700]">
            {isFaceDisabledByAdmin ? "Biometrics Waived by Admin" : "Identity Verified!"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed font-sans">
            {isFaceDisabledByAdmin
              ? "Event administrator has waived camera face checks. Your team is authorized to enter the workspace."
              : "Biometric credentials verified successfully for all teammates. You are now authorized to enter the team arena."}
          </p>

          {/* Automatic Transfer Indicator */}
          <div className="p-3.5 rounded-xl bg-[#131722] border border-[#c5a059]/40 max-w-sm mx-auto space-y-2">
            <div className="flex items-center justify-between text-xs font-cinzel text-[#ffd700]">
              <span>Transferring to Competition Rules</span>
              <span className="font-mono font-bold">{redirectSeconds}s</span>
            </div>
            <div className="w-full h-1.5 bg-[#06070a] rounded-full overflow-hidden border border-[#c5a059]/20 relative">
              <div
                className="h-full bg-gradient-to-r from-[#8c6d3b] via-[#ffd700] to-[#fff2cc] transition-all duration-1000 ease-linear rounded-full"
                style={{ width: `${((3 - redirectSeconds) / 3) * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push("/exam/instructions")}
            className="btn-ww-primary !py-3 !px-8 text-xs font-cinzel font-bold tracking-wider inline-flex items-center gap-2 rounded-lg"
          >
            <span>ENTER COMPETITION RULES NOW</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
