"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileCode2,
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  Terminal,
  ShieldCheck,
  ChevronDown,
  RefreshCw,
  Code2,
  AlertCircle,
  FileText,
  ClipboardPaste,
  EyeOff,
} from "lucide-react";
import { Submission, TestCaseResult } from "@/types";

function TestCaseResultsContent() {
  const searchParams = useSearchParams();
  const qTeamId = searchParams.get("teamId");

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedSubId, setSelectedSubId] = useState<string>("");
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isReevaluating, setIsReevaluating] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const fetchSubmissions = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/submissions?type=testcases");
      const data = await res.json();
      if (data.success && data.submissions) {
        setSubmissions(data.submissions);
        const match = qTeamId
          ? data.submissions.find((s: Submission) => s.teamId === qTeamId) || data.submissions[0]
          : data.submissions[0];
        if (match) {
          setSelectedSubId(match.id);
          setSelectedSubmission(match);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [qTeamId]);

  const handleSelectSubmission = (subId: string) => {
    setSelectedSubId(subId);
    const match = submissions.find((s) => s.id === subId);
    setSelectedSubmission(match || null);
  };

  const handleReevaluate = async (subId: string, qId?: string) => {
    setIsReevaluating(true);
    try {
      const res = await fetch("/api/admin/submissions/re-evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: subId, questionId: qId }),
      });
      const data = await res.json();
      if (data.success && data.submission) {
        setSelectedSubmission(data.submission);
        setSubmissions((prev) =>
          prev.map((s) => (s.id === data.submission.id ? data.submission : s))
        );
      } else {
        alert(data.error || "Failed to re-evaluate submission.");
      }
    } catch (e: any) {
      alert(e.message || "Network error.");
    } finally {
      setIsReevaluating(false);
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-[#ffd700]" />
        <span className="font-cinzel text-xs tracking-wider">Loading Test Evaluation Suite...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>ADMINISTRATIVE EVALUATION TERMINAL</span>
          </div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">
            Team Test Case Results &amp; Code Inspector
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Inspect per-team test case execution, exact inputs, expected versus actual program outputs, and source code metrics.
          </p>
        </div>

        {/* Submission Selector Dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-cinzel text-[#ffd700] font-bold">Select Submission:</label>
          <select
            value={selectedSubId}
            onChange={(e) => handleSelectSubmission(e.target.value)}
            className="bg-[#0c0e15] border border-[#c5a059]/40 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#ffd700] max-w-md"
          >
            {submissions.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.teamId} — {sub.teamName} [{sub.questionTitle || sub.questionId || "Mission"}] ({sub.passedCount ?? 0}/{sub.totalHiddenTests ?? sub.totalTests ?? 0} Passed) - {new Date(sub.submittedAt).toLocaleTimeString()}
              </option>
            ))}
          </select>
          <button
            onClick={fetchSubmissions}
            className="p-1.5 rounded bg-[#131722] hover:bg-[#1c2333] border border-[#c5a059]/30 text-[#ffd700]"
            title="Refresh submissions"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!selectedSubmission ? (
        <div className="ww-card p-12 text-center space-y-3">
          <FileCode2 className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="font-cinzel text-base font-bold text-slate-300">
            No Submissions Found to Inspect
          </h3>
          <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
            Once teams submit solutions or run compiler tests, their full code and outputs will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Team Overview Card & High-Density Metrics Bar */}
          <div className="ww-card p-5 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#c5a059]/30 pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 rounded bg-[#c5a059]/20 border border-[#ffd700]/50 text-[#ffd700] font-mono text-xs font-bold">
                    {selectedSubmission.teamId}
                  </span>
                  <h2 className="font-cinzel text-lg font-bold text-white">
                    {selectedSubmission.teamName}
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-300 font-mono text-xs">
                    {selectedSubmission.language.toUpperCase()}
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-sans mt-1">
                  {selectedSubmission.collegeName} • Submitted by {selectedSubmission.submittedBy} • ID: {selectedSubmission.id}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-0.5 rounded bg-[#c5a059]/20 border border-[#ffd700]/50 text-[#ffd700] text-xs font-bold font-cinzel">
                    {selectedSubmission.questionTitle || selectedSubmission.questionId || "Mission Challenge"}
                  </span>
                  <span className="text-xs font-mono text-slate-400">({selectedSubmission.questionId || "q-101-even-odd"})</span>
                </div>
              </div>

              {/* Status Badge & Re-evaluate Action */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={() => handleReevaluate(selectedSubmission.id, selectedSubmission.questionId)}
                  disabled={isReevaluating}
                  className="px-3 py-1 rounded bg-[#131722] hover:bg-[#1c2333] border border-[#c5a059]/40 text-[#ffd700] text-xs font-cinzel font-bold flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isReevaluating ? "animate-spin" : ""}`} />
                  {isReevaluating ? "Re-testing..." : "Re-test Test Cases"}
                </button>

                {selectedSubmission.allPassed ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-cinzel text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" /> ALL TEST CASES PASSED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-400 font-cinzel text-xs font-bold">
                    <AlertCircle className="w-4 h-4" /> PARTIAL PASS ({selectedSubmission.passedCount ?? 0}/{selectedSubmission.totalHiddenTests ?? selectedSubmission.totalTests ?? 0})
                  </span>
                )}
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              <div className="bg-[#06070a] p-3 rounded-lg border border-[#c5a059]/20">
                <span className="text-[10px] font-cinzel text-[#c5a059] block uppercase">Test Cases Passed</span>
                <span className="text-lg font-cinzel font-bold text-[#ffd700]">
                  {selectedSubmission.passedCount ?? 0} / {selectedSubmission.totalHiddenTests ?? selectedSubmission.totalTests ?? 0}
                </span>
              </div>

              <div className="bg-[#06070a] p-3 rounded-lg border border-[#c5a059]/20">
                <span className="text-[10px] font-cinzel text-[#c5a059] block uppercase">Final Score</span>
                <span className="text-lg font-cinzel font-bold text-emerald-400">
                  {selectedSubmission.score || 0}%
                </span>
              </div>

              <div className="bg-[#06070a] p-3 rounded-lg border border-[#c5a059]/20">
                <span className="text-[10px] font-cinzel text-[#c5a059] block uppercase">Lines of Code (LOC)</span>
                <span className="text-lg font-mono font-bold text-cyan-300">
                  {selectedSubmission.linesOfCode || selectedSubmission.sourceCode.split("\n").length}
                </span>
              </div>

              <div className="bg-[#06070a] p-3 rounded-lg border border-[#c5a059]/20">
                <span className="text-[10px] font-cinzel text-[#c5a059] block uppercase">Time Taken</span>
                <span className="text-lg font-mono font-bold text-amber-300">
                  {selectedSubmission.timeTakenFormatted || `${selectedSubmission.timeTakenMinutes || 45}m`}
                </span>
              </div>

              <div className="bg-[#06070a] p-3 rounded-lg border border-[#c5a059]/20">
                <span className="text-[10px] font-cinzel text-[#c5a059] block uppercase flex items-center gap-1">
                  <ClipboardPaste className="w-3 h-3 text-[#ffd700]" /> Pastes
                </span>
                <span className="text-lg font-mono font-bold text-white">
                  {selectedSubmission.copyPasteCount || 0}
                </span>
              </div>

              <div className="bg-[#06070a] p-3 rounded-lg border border-[#c5a059]/20">
                <span className="text-[10px] font-cinzel text-[#c5a059] block uppercase flex items-center gap-1">
                  <EyeOff className="w-3 h-3 text-[#ffd700]" /> Tab Switches
                </span>
                <span className="text-lg font-mono font-bold text-white">
                  {selectedSubmission.tabSwitchCount || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Test Case Evaluation Results List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-cinzel text-base font-bold text-[#ffd700] uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#ffd700]" />
                <span>Test Case Breakdown &amp; Output Comparison</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                Evaluated against server-side hidden suites
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {selectedSubmission.evaluations?.map((res, idx) => (
                <div
                  key={res.testCaseId || idx}
                  className={`ww-card p-5 space-y-3 border-l-4 ${
                    res.passed ? "border-l-emerald-500" : "border-l-rose-500"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#c5a059]/20 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#c5a059]/20 text-[#ffd700] font-cinzel font-bold text-xs flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <h4 className="font-cinzel text-sm font-bold text-white">
                        Test Case #{idx + 1} ({res.testCaseId})
                      </h4>
                    </div>

                    <div className="flex items-center gap-3">
                      {res.executionTimeMs && (
                        <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#ffd700]" />
                          {res.executionTimeMs}ms
                        </span>
                      )}
                      {res.passed ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-cinzel font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> PASSED
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-cinzel font-bold flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> FAILED
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Input / Expected Output / Actual Output Triple Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Standard Input */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-cinzel font-bold text-slate-400 uppercase tracking-wider block">
                        Standard Input (stdin)
                      </span>
                      <pre className="p-2.5 rounded bg-[#06070a] border border-slate-800 text-[11px] font-mono text-slate-300 whitespace-pre overflow-x-auto min-h-[60px]">
                        {res.input || "No input provided"}
                      </pre>
                    </div>

                    {/* Expected Output */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-cinzel font-bold text-emerald-400 uppercase tracking-wider block">
                        Expected Output
                      </span>
                      <pre className="p-2.5 rounded bg-[#06070a] border border-emerald-500/30 text-[11px] font-mono text-emerald-300 whitespace-pre overflow-x-auto min-h-[60px]">
                        {res.expectedOutput || "—"}
                      </pre>
                    </div>

                    {/* Actual Output */}
                    <div className="space-y-1">
                      <span
                        className={`text-[10px] font-cinzel font-bold uppercase tracking-wider block ${
                          res.passed ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        Actual Team Output (stdout)
                      </span>
                      <pre
                        className={`p-2.5 rounded bg-[#06070a] text-[11px] font-mono whitespace-pre overflow-x-auto min-h-[60px] border ${
                          res.passed
                            ? "border-emerald-500/30 text-emerald-300"
                            : "border-rose-500/30 text-rose-300"
                        }`}
                      >
                        {res.actualOutput || (res.error ? `Error: ${res.error}` : "(No output generated)")}
                      </pre>
                    </div>
                  </div>

                  {res.error && (
                    <div className="p-2.5 rounded bg-rose-950/40 border border-rose-800 text-rose-300 text-xs font-mono">
                      <strong>Execution Error:</strong> {res.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Submitted Code Viewer */}
          <div className="ww-card p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#c5a059]/30 pb-3">
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#ffd700]" />
                <h3 className="font-cinzel text-base font-bold text-[#ffd700]">
                  Submitted Solution Source Code ({selectedSubmission.language.toUpperCase()})
                </h3>
              </div>

              <button
                onClick={() => handleCopy(selectedSubmission.sourceCode)}
                className="btn-ww-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5"
              >
                {copiedCode ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>COPY CODE</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative rounded-lg bg-[#06070a] border border-[#c5a059]/30 p-4 overflow-x-auto max-h-[500px]">
              <pre className="font-mono text-xs text-slate-200 whitespace-pre leading-relaxed">
                {selectedSubmission.sourceCode.split("\n").map((line, lIdx) => (
                  <div key={lIdx} className="table-row">
                    <span className="table-cell pr-4 text-slate-600 select-none text-right font-mono text-[11px]">
                      {lIdx + 1}
                    </span>
                    <span className="table-cell">{line}</span>
                  </div>
                ))}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminTestCaseResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin text-[#ffd700]" />
          <span className="font-cinzel text-xs tracking-wider">Loading Evaluation Console...</span>
        </div>
      }
    >
      <TestCaseResultsContent />
    </Suspense>
  );
}
