"use client";

import React, { useEffect, useState } from "react";
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
  Cpu,
  Code2,
  RefreshCw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SubmissionsEvaluationPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedSub, setSelectedSub] = useState<any | null>(null);

  const fetchSubmissions = async () => {
    try {
      const res = await fetch("/api/admin/submissions");
      const json = await res.json();
      if (json.success) {
        setSubmissions(json.submissions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
    const interval = setInterval(fetchSubmissions, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Private Evaluation Dashboard</h1>
          <p className="text-xs text-slate-400">
            Confidential evaluation logs, hidden test-case verification results, internal marks, and participant source code.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchSubmissions}>
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh Submissions
        </Button>
      </div>

      {/* Submissions List */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-navy-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Submission Ref</th>
              <th className="p-3.5">Team & College</th>
              <th className="p-3.5">Language</th>
              <th className="p-3.5">Hidden Tests Passed</th>
              <th className="p-3.5">Internal Score</th>
              <th className="p-3.5">Submitted Timestamp</th>
              <th className="p-3.5 text-right">Inspect Code & Output</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-slate-200">
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">
                  No final submissions evaluated yet. Teams submit solutions before 120-minute deadline.
                </td>
              </tr>
            ) : (
              submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-cyan-400">
                    {sub.id}
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold text-white block">{sub.teamName} ({sub.teamId})</span>
                    <span className="text-[11px] text-slate-400 block">{sub.collegeName}</span>
                  </td>
                  <td className="p-3.5 font-mono uppercase text-slate-300 font-semibold">
                    {sub.language}
                  </td>
                  <td className="p-3.5">
                    <span className="font-mono font-bold text-emerald-400">
                      {sub.passedCount || 0} / {sub.totalHiddenTests || 4}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold font-mono ${
                        sub.allPassed
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {sub.score || 0}%
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-slate-400">
                    {new Date(sub.submittedAt).toLocaleTimeString()}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedSub(sub)}
                      className="px-2.5 py-1 rounded bg-slate-800 text-cyan-300 hover:text-white hover:bg-slate-700 font-semibold"
                    >
                      Review Evaluation
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detailed Evaluation & Code Viewer Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-3xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Evaluation: {selectedSub.teamName} ({selectedSub.teamId})
                </h3>
                <span className="text-xs font-mono text-cyan-400">{selectedSub.id}</span>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="text-slate-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            {/* Test Results Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Hidden Test Suite Breakdown
              </h4>

              <div className="space-y-2">
                {selectedSub.evaluations?.map((res: any, idx: number) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border text-xs ${
                      res.passed
                        ? "bg-emerald-950/30 border-emerald-800/50 text-emerald-200"
                        : "bg-rose-950/30 border-rose-800/50 text-rose-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-semibold">
                      <div className="flex items-center gap-2">
                        {res.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400" />
                        )}
                        <span>Hidden Test #{idx + 1}</span>
                      </div>
                      <span className="font-mono text-[11px]">
                        {res.passed ? "PASSED" : "FAILED / MISMATCH"} ({res.executionTimeMs || 0}ms)
                      </span>
                    </div>

                    {!res.passed && (
                      <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-rose-900/40 text-[11px] font-mono">
                        <div>
                          <span className="text-slate-400 block">Actual Output:</span>
                          <pre className="bg-slate-950 p-1.5 rounded text-rose-300 whitespace-pre-wrap">
                            {res.actualOutput || "[Empty / Error]"}
                          </pre>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Expected Output:</span>
                          <pre className="bg-slate-950 p-1.5 rounded text-emerald-400 whitespace-pre-wrap">
                            {res.expectedOutput}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Submitted Source Code */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Submitted Solution Code</span>
                <span className="text-cyan-400 font-mono uppercase">{selectedSub.language}</span>
              </h4>
              <pre className="p-4 rounded-xl bg-navy-950 border border-slate-800 font-mono text-xs text-slate-100 overflow-x-auto max-h-72">
                {selectedSub.sourceCode}
              </pre>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <Button variant="outline" onClick={() => setSelectedSub(null)}>
                Close Review
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
