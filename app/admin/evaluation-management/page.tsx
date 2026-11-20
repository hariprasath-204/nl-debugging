"use client";

import React, { useEffect, useState } from "react";
import {
  CheckSquare,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Play,
  FileCheck2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert, modalConfirm } from "@/components/ui/modal-popup";

export default function EvaluationManagementPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isReevaluating, setIsReevaluating] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchSubs = async () => {
    try {
      const res = await fetch("/api/admin/submissions");
      const data = await res.json();
      if (data.success) {
        setSubmissions(data.submissions || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubs();
  }, []);

  const handleReevaluateAll = async () => {
    const ok = await modalConfirm(
      "Are you sure you want to re-evaluate all submitted team solutions against the active hidden test suite? This will execute code on OnlineCompiler.",
      "Re-Evaluate Submissions",
      "warning"
    );
    if (!ok) {
      return;
    }
    setIsReevaluating(true);
    setMessage(null);

    try {
      // Re-trigger evaluations
      for (const sub of submissions) {
        await fetch("/api/compile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamId: sub.teamId,
            language: sub.language,
            sourceCode: sub.sourceCode,
            isFinalEvaluation: true,
          }),
        });
      }
      setMessage("All submissions successfully re-evaluated against the server test suite!");
      fetchSubs();
    } catch (e: any) {
      modalAlert("Re-evaluation failed: " + (e.message || "Unknown error"), "Evaluation Error", "error");
    } finally {
      setIsReevaluating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Evaluation Engine & Scoring Rules</h1>
          <p className="text-xs text-slate-400">
            Control automated scoring parameters, view test weights, and perform comprehensive solution re-evaluations.
          </p>
        </div>

        <Button variant="cyan" size="sm" loading={isReevaluating} onClick={handleReevaluateAll}>
          <RotateCcw className="w-3.5 h-3.5 mr-1" /> Re-Evaluate All Submissions
        </Button>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Rules Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl text-xs">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
          Scoring Logic & Priority
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-cyan-400 font-bold block mb-1">Rank Priority 1:</span>
            <p className="text-slate-300">100% Solved (all hidden test cases pass strictly).</p>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-cyan-400 font-bold block mb-1">Rank Priority 2:</span>
            <p className="text-slate-300">Proportional score percentage based on test case weights.</p>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-cyan-400 font-bold block mb-1">Rank Priority 3 (Tie-Breaker):</span>
            <p className="text-slate-300">Earliest successful submission timestamp.</p>
          </div>
        </div>
      </div>

      {/* Submissions summary */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Evaluated Submissions Summary ({submissions.length})
        </h3>

        <div className="space-y-2">
          {submissions.map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-navy-950 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-white block">{s.teamName} ({s.teamId})</span>
                <span className="text-[10px] text-slate-400 font-mono">Ref: {s.id} • {s.language?.toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-emerald-400 font-mono font-bold">
                  {s.passedCount || 0} / {s.totalHiddenTests || 4} Tests Passed
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-bold font-mono">
                  {s.score || 0}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
