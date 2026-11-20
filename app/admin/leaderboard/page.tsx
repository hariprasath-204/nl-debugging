"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Trophy,
  Medal,
  CheckCircle2,
  Clock,
  Shield,
  Download,
  RefreshCw,
  Code2,
  ClipboardPaste,
  EyeOff,
  ExternalLink,
  Flame,
} from "lucide-react";
import { LeaderboardEntry } from "@/types";

export default function AdminLeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/submissions");
      const json = await res.json();
      if (json.success) {
        setLeaderboard(json.leaderboard || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="w-7 h-7 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-cinzel font-extrabold flex items-center justify-center text-xs shadow-lg shadow-amber-400/30 border border-amber-300">
          1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="w-7 h-7 rounded-full bg-gradient-to-r from-slate-200 to-slate-400 text-slate-950 font-cinzel font-extrabold flex items-center justify-center text-xs shadow-lg border border-slate-200">
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="w-7 h-7 rounded-full bg-gradient-to-r from-amber-700 to-amber-900 text-amber-100 font-cinzel font-extrabold flex items-center justify-center text-xs shadow-lg border border-amber-600">
          3
        </span>
      );
    }
    return (
      <span className="w-7 h-7 rounded-full bg-[#131722] text-[#ffd700] font-mono font-bold flex items-center justify-center text-xs border border-[#c5a059]/40">
        {rank}
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>STAFF-ONLY CONFIDENTIAL STANDINGS</span>
          </div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">
            Official Championship Leaderboard
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Multi-dimensional ranking evaluated by: 1. Full Solution Solved &bull; 2. Score &bull; 3. Test Cases Passed &bull; 4. Execution Time Taken &bull; 5. Integrity &amp; Copy-Paste Penalty &bull; 6. Lines of Code (LOC).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/testcase-results"
            className="btn-ww-secondary !py-2 !px-3.5 text-xs flex items-center gap-1.5"
          >
            <Code2 className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>INSPECT TEST OUTPUTS</span>
          </Link>
          <button
            onClick={fetchLeaderboard}
            className="btn-ww-primary !py-2 !px-3.5 text-xs flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>REFRESH RANKINGS</span>
          </button>
        </div>
      </div>

      {/* Leaderboard Table with all multi-dimensional metrics */}
      <div className="rounded-xl border border-[#c5a059]/30 bg-[#0c0e15] overflow-x-auto shadow-2xl">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="bg-[#06070a] text-[#ffd700] uppercase tracking-wider font-cinzel text-[11px] border-b border-[#c5a059]/30">
            <tr>
              <th className="p-3.5 text-center w-14">Rank</th>
              <th className="p-3.5">Team &amp; College</th>
              <th className="p-3.5 text-center">Language</th>
              <th className="p-3.5 text-center">Test Cases Passed</th>
              <th className="p-3.5 text-center">Score</th>
              <th className="p-3.5 text-center">LOC (Lines)</th>
              <th className="p-3.5 text-center">Start Time</th>
              <th className="p-3.5 text-center">End Time</th>
              <th className="p-3.5 text-center">Time Taken</th>
              <th className="p-3.5 text-center">Copy-Paste</th>
              <th className="p-3.5 text-center">Tab Switches</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#c5a059]/20 font-sans text-slate-300">
            {leaderboard.length === 0 ? (
              <tr>
                <td colSpan={12} className="p-8 text-center text-slate-500 font-cinzel">
                  No evaluated submissions available for ranking yet.
                </td>
              </tr>
            ) : (
              leaderboard.map((entry) => (
                <tr key={entry.teamId} className="hover:bg-[#131722]/60 transition-colors">
                  {/* Rank */}
                  <td className="p-3.5 text-center flex items-center justify-center">
                    {getRankBadge(entry.rank)}
                  </td>

                  {/* Team & College */}
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#ffd700] px-1.5 py-0.5 rounded bg-[#c5a059]/10 border border-[#c5a059]/30">
                        {entry.teamId}
                      </span>
                      <div>
                        <div className="font-bold text-white font-cinzel">{entry.teamName}</div>
                        <div className="text-[10px] text-slate-400 font-sans">{entry.collegeName}</div>
                      </div>
                    </div>
                  </td>

                  {/* Language */}
                  <td className="p-3.5 text-center font-mono uppercase text-slate-300 font-bold">
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-300 text-[11px]">
                      {entry.language}
                    </span>
                  </td>

                  {/* Test Cases Passed */}
                  <td className="p-3.5 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-xs font-bold ${
                        entry.solved
                          ? "bg-emerald-500/10 border border-emerald-500/40 text-emerald-400"
                          : "bg-amber-500/10 border border-amber-500/30 text-amber-300"
                      }`}
                    >
                      {entry.solved && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {entry.testCasesPassed} / {entry.totalTestCases} Passed
                    </span>
                  </td>

                  {/* Internal Score */}
                  <td className="p-3.5 text-center font-mono font-extrabold text-[#ffd700] text-sm">
                    {entry.score}%
                  </td>

                  {/* Lines of Code (LOC) */}
                  <td className="p-3.5 text-center font-mono text-cyan-300 font-semibold">
                    {entry.linesOfCode} LOC
                  </td>

                  {/* Starting Time */}
                  <td className="p-3.5 text-center font-mono text-slate-400 text-[11px]">
                    {entry.startTime ? (
                      new Date(entry.startTime).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })
                    ) : (
                      "—"
                    )}
                  </td>

                  {/* End Time */}
                  <td className="p-3.5 text-center font-mono text-slate-400 text-[11px]">
                    {entry.endTime ? (
                      new Date(entry.endTime).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })
                    ) : (
                      "—"
                    )}
                  </td>

                  {/* Time Taken */}
                  <td className="p-3.5 text-center font-mono text-amber-300 font-bold">
                    {entry.timeTakenFormatted || `${entry.timeTakenMinutes}m`}
                  </td>

                  {/* Copy-Paste Count */}
                  <td className="p-3.5 text-center">
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-xs font-semibold ${
                        entry.copyPasteCount === 0
                          ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                          : "bg-amber-500/10 border border-amber-500/30 text-amber-300"
                      }`}
                    >
                      {entry.copyPasteCount} paste{entry.copyPasteCount === 1 ? "" : "s"}
                    </span>
                  </td>

                  {/* Tab Switches */}
                  <td className="p-3.5 text-center">
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-xs font-semibold ${
                        entry.tabSwitchCount === 0
                          ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                          : entry.tabSwitchCount >= 3
                          ? "bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold"
                          : "bg-amber-500/10 border border-amber-500/30 text-amber-300"
                      }`}
                    >
                      {entry.tabSwitchCount} switch{entry.tabSwitchCount === 1 ? "" : "es"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="p-3.5 text-right">
                    <Link
                      href={`/admin/testcase-results?teamId=${entry.teamId}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#131722] hover:bg-[#1f2638] border border-[#c5a059]/40 text-[#ffd700] hover:text-white text-[11px] font-cinzel font-bold transition-colors"
                    >
                      <span>INSPECT OUTPUT</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
