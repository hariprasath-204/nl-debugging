"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import {
  Users,
  User,
  Upload,
  Crown,
  School,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Lock,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";

interface MemberForm {
  name: string;
  registerNumber: string;
  email: string;
  mobile: string;
  photoUrl: string;
}

export default function RegisterPage() {
  const router = useRouter();

  const [requiredCount, setRequiredCount] = useState<number>(0);
  const [eventName, setEventName] = useState<string>("");
  const [isRegistrationClosed, setIsRegistrationClosed] = useState<boolean>(false);
  const [closedMessage, setClosedMessage] = useState<string>("");

  const [teamName, setTeamName] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [department, setDepartment] = useState("");
  const [leaderIndex, setLeaderIndex] = useState<number>(0);

  const [members, setMembers] = useState<MemberForm[]>([]);

  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState<boolean>(true);

  // Dynamically load active event & team size configuration from DB
  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          const cfg = data.config;
          const count = cfg.team?.requiredMembers || cfg.team?.minMembers || 0;
          setRequiredCount(count);
          setEventName(cfg.event?.name || cfg.general?.eventName || "");

          if (cfg.features?.registration === false || cfg.event?.status === "registration_closed") {
            setIsRegistrationClosed(true);
            setClosedMessage("Team registration for NATIONAL LEVEL CODATHAN 2k26 has been officially closed by event administrators.");
          } else if (cfg.features?.maintenanceMode) {
            setIsRegistrationClosed(true);
            setClosedMessage(
              (cfg.features.maintenanceMessage || "Portal under maintenance.")
                .replace(/2K27/g, "2k26")
                .replace(/2027/g, "2026")
            );
          } else {
            setIsRegistrationClosed(false);
          }

          if (count > 0) {
            const initialMembers = Array.from({ length: count }, () => ({
              name: "",
              registerNumber: "",
              email: "",
              mobile: "",
              photoUrl: "",
            }));
            setMembers(initialMembers);
          }
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setIsLoadingConfig(false));
  }, []);

  const updateMember = (index: number, field: keyof MemberForm, value: string) => {
    setMembers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handlePhotoUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      modalAlert("Please upload a valid image file (JPEG, PNG).", "Invalid File Type", "warning");
      return;
    }

    setUploadingIndex(index);

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new (window as any).Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_DIM = 256;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_DIM) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            }
          } else {
            if (height > MAX_DIM) {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);

          // Get compressed data URL (~12-20 KB)
          const compressed = canvas.toDataURL("image/jpeg", 0.75);
          updateMember(index, "photoUrl", compressed);
          setUploadingIndex(null);
        };
        img.onerror = () => {
          setUploadingIndex(null);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch (err) {
      modalAlert("Error processing photo. Please choose another image.", "Photo Error", "error");
      setUploadingIndex(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!teamName.trim() || !collegeName.trim() || !department.trim()) {
      setErrorMessage("Please complete all Team & College details.");
      return;
    }

    const activeCount = Math.min(members.length, requiredCount);
    for (let i = 0; i < activeCount; i++) {
      const m = members[i];
      if (!m.name.trim() || !m.registerNumber.trim() || !m.email.trim() || !m.mobile.trim()) {
        setErrorMessage(`Please fill out all personal details for Member ${i + 1}.`);
        return;
      }
    }

    // Auto-fill fallback avatar if photo was omitted
    const sanitizedMembers = members.slice(0, activeCount).map((m) => ({
      ...m,
      photoUrl:
        m.photoUrl?.trim() ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(m.name.trim())}&backgroundColor=121624&textColor=ffd700`,
    }));

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamName: teamName.trim(),
          collegeName: collegeName.trim(),
          department: department.trim(),
          leaderIndex,
          members: sanitizedMembers,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Failed to submit team registration.");
        setIsSubmitting(false);
        return;
      }

      sessionStorage.setItem("codathan_reg_confirmation", JSON.stringify(data.team));
      router.push(`/register/confirmation?teamId=${encodeURIComponent(data.team.id)}`);
    } catch (err: any) {
      setErrorMessage(err.message || "Network error. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (isLoadingConfig) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh] bg-transparent">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#c5a059] animate-spin" />
          <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
        </div>
      </div>
    );
  }

  if (isRegistrationClosed) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-transparent">
        <div className="max-w-md w-full ww-card p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#c5a059]/15 border border-[#ffd700]/40 text-[#ffd700] flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(255,215,0,0.3)]">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-cinzel text-xl font-bold text-[#ffd700]">NATIONAL LEVEL CODATHAN 2k26 Registration Closed</h2>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">{closedMessage}</p>
          <Button variant="outline" onClick={() => router.push("/")}>
            Return to Homepage
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full bg-transparent text-slate-200">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <div className="ww-category-badge">
          <span>✦ ENROLMENT PROTOCOL ✦</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-cinzel font-extrabold text-[#ffd700] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          {eventName ? `Register for ${eventName}` : "Team Registration"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 font-sans">
          Current competition rule: Each squad must register exactly <strong className="text-[#ffd700]">{requiredCount} members</strong>. A unique Team ID will be issued upon registration.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-8 p-4 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-300 text-xs sm:text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Team & College Info */}
        <div className="ww-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 border-b border-[#c5a059]/30 pb-3">
            <School className="w-5 h-5 text-[#ffd700]" />
            <h2 className="font-cinzel text-lg font-bold text-[#ffd700]">Team &amp; College Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
                Team Name *
              </label>
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. Binary Dynamos"
                className="w-full px-3.5 py-2.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-slate-100 text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
              />
            </div>

            <div>
              <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
                College / Institution Name *
              </label>
              <input
                type="text"
                required
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g. Ayya Nadar Janaki Ammal College"
                className="w-full px-3.5 py-2.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-slate-100 text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
              />
            </div>

            <div>
              <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
                Department *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Computer Applications (MCA)"
                className="w-full px-3.5 py-2.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-slate-100 text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Dynamically Rendered Members */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#ffd700]" />
              <h2 className="font-cinzel text-lg font-bold text-[#ffd700]">{requiredCount} Team Members</h2>
            </div>
            <span className="text-xs text-slate-400 font-sans">
              Select radio to designate the official <strong className="text-[#ffd700]">Team Leader</strong>.
            </span>
          </div>

          <div className={`grid grid-cols-1 ${requiredCount <= 2 ? "sm:grid-cols-2" : requiredCount === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"} gap-6`}>
            {members.slice(0, requiredCount).map((member, idx) => {
              const isLeader = leaderIndex === idx;

              return (
                <div
                  key={idx}
                  className={`ww-card p-5 space-y-4 transition-all ${
                    isLeader
                      ? "!border-[#ffd700] shadow-[0_0_20px_rgba(255,215,0,0.25)]"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[#c5a059]/25 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#c5a059]/25 border border-[#ffd700]/50 text-[#ffd700] text-xs font-bold flex items-center justify-center font-cinzel">
                        {idx + 1}
                      </span>
                      <h3 className="font-cinzel text-sm font-bold text-[#e7ca7a]">Member {idx + 1}</h3>
                    </div>

                    <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold select-none">
                      <input
                        type="radio"
                        name="leaderRadio"
                        checked={isLeader}
                        onChange={() => setLeaderIndex(idx)}
                        className="accent-[#ffd700]"
                      />
                      <Crown className={`w-3.5 h-3.5 ${isLeader ? "text-[#ffd700]" : "text-slate-500"}`} />
                      <span className={isLeader ? "text-[#ffd700] font-cinzel font-bold" : "text-slate-400 font-cinzel"}>
                        {isLeader ? "Leader" : "Make Leader"}
                      </span>
                    </label>
                  </div>

                  {/* Photo Upload Area */}
                  <div className="flex flex-col items-center">
                    <div className="w-28 h-28 rounded-xl border border-dashed border-[#c5a059]/50 bg-[#0c0e15] flex flex-col items-center justify-center overflow-hidden relative mb-2 shadow-inner">
                      {member.photoUrl ? (
                        <img
                          src={member.photoUrl}
                          alt={`Member ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ) : uploadingIndex === idx ? (
                        <Loader2 className="w-6 h-6 animate-spin text-[#ffd700]" />
                      ) : (
                        <div className="text-center p-2">
                          <User className="w-8 h-8 text-slate-500 mx-auto mb-1" />
                          <span className="text-[10px] text-slate-400 font-sans">Student Photo</span>
                        </div>
                      )}
                    </div>

                    <label className="cursor-pointer font-cinzel text-xs font-bold text-[#ffd700] hover:text-[#ffe89e] flex items-center gap-1 transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{member.photoUrl ? "Change Photo" : "Upload Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(idx, e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Member Input Fields */}
                  <div className="space-y-3 font-sans">
                    <div>
                      <label className="block font-cinzel text-[11px] font-bold text-[#e7ca7a] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={member.name}
                        onChange={(e) => updateMember(idx, "name", e.target.value)}
                        placeholder="e.g. Student Name"
                        className="w-full px-3 py-1.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-slate-100 text-xs focus:outline-none focus:border-[#ffd700]"
                      />
                    </div>

                    <div>
                      <label className="block font-cinzel text-[11px] font-bold text-[#e7ca7a] mb-1">
                        Register / Roll Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={member.registerNumber}
                        onChange={(e) => updateMember(idx, "registerNumber", e.target.value)}
                        placeholder="e.g. 24MCA001"
                        className="w-full px-3 py-1.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-slate-100 text-xs focus:outline-none focus:border-[#ffd700]"
                      />
                    </div>

                    <div>
                      <label className="block font-cinzel text-[11px] font-bold text-[#e7ca7a] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={member.email}
                        onChange={(e) => updateMember(idx, "email", e.target.value)}
                        placeholder="e.g. student@college.ac.in"
                        className="w-full px-3 py-1.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-slate-100 text-xs focus:outline-none focus:border-[#ffd700]"
                      />
                    </div>

                    <div>
                      <label className="block font-cinzel text-[11px] font-bold text-[#e7ca7a] mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={member.mobile}
                        onChange={(e) => updateMember(idx, "mobile", e.target.value)}
                        placeholder="e.g. 9842100001"
                        className="w-full px-3 py-1.5 rounded bg-[#0c0e15] border border-[#c5a059]/40 text-slate-100 text-xs focus:outline-none focus:border-[#ffd700]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Button Section */}
        <div className="ww-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-300 max-w-lg leading-relaxed font-sans">
            By submitting this registration, you certify that all {requiredCount} members are current bonafide students and agree to participate under the strict 1-PC-per-team competition rules.
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-ww-primary w-full sm:w-auto shrink-0 !py-3.5 !px-8 rounded-lg !text-xs tracking-wider"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                <span>Enrolling Squad...</span>
              </>
            ) : (
              <>
                <span>⚡ ENROL SQUAD NOW</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
