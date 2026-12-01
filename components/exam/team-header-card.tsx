"use client";

import React from "react";
import { Crown } from "lucide-react";

interface TeamMember {
  id?: string;
  name: string;
  registerNumber: string;
  isLeader?: boolean;
}

interface TeamData {
  id: string;
  teamName: string;
  college?: string;
  members?: TeamMember[];
}

export function TeamHeaderCard({ team }: { team: TeamData | null }) {
  if (!team) return null;

  const members = team.members || [];
  const member1 = members.find((m) => m.isLeader) || members[0];
  const member2 = members.find((m) => m !== member1) || members[1];

  return (
    <div className="ww-card p-4 sm:p-5 rounded-2xl border border-[#c5a059]/35 bg-[#0b0e17]/90 shadow-xl backdrop-blur-sm">
      <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
        {/* Left: Member 1 */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0c0e15]/80 border border-[#c5a059]/20">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c5a059]/30 to-[#ffd700]/10 border border-[#ffd700]/60 text-[#ffd700] flex items-center justify-center shrink-0 font-cinzel font-bold text-sm shadow-[0_0_12px_rgba(255,215,0,0.2)]">
            {member1?.isLeader ? <Crown className="w-4 h-4 text-[#ffd700]" /> : "1"}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="flex items-center gap-1.5">
              <span className="font-cinzel font-bold text-xs sm:text-sm text-white truncate">
                {member1?.name || "Member 1"}
              </span>
              {member1?.isLeader && (
                <span className="px-1.5 py-0.5 rounded bg-[#ffd700]/15 border border-[#ffd700]/40 text-[#ffd700] font-cinzel text-[9px] font-bold uppercase tracking-wider shrink-0">
                  Leader
                </span>
              )}
            </div>
            <span className="font-mono text-[11px] text-slate-400 block truncate">
              {member1?.registerNumber || "—"}
            </span>
          </div>
        </div>

        {/* Center: Team Details */}
        <div className="text-center space-y-0.5 px-2">
          <span className="font-mono text-xs font-bold text-[#ffd700] tracking-widest uppercase block">
            {team.id}
          </span>
          <h2 className="font-cinzel text-sm sm:text-base font-extrabold text-[#ffd700] tracking-wide truncate">
            {team.teamName}
          </h2>
          {team.college && (
            <p className="font-sans text-[11px] text-slate-400 truncate">
              {team.college}
            </p>
          )}
        </div>

        {/* Right: Member 2 */}
        <div className="flex items-center md:flex-row-reverse gap-3 p-2.5 rounded-xl bg-[#0c0e15]/80 border border-[#c5a059]/20">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c5a059]/20 to-[#ffd700]/5 border border-[#c5a059]/50 text-[#e7ca7a] flex items-center justify-center shrink-0 font-cinzel font-bold text-sm">
            2
          </div>
          <div className="min-w-0 flex-1 text-left md:text-right">
            <div className="flex items-center md:justify-end gap-1.5">
              <span className="font-cinzel font-bold text-xs sm:text-sm text-white truncate">
                {member2?.name || "Member 2"}
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-400 block truncate">
              {member2?.registerNumber || "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
