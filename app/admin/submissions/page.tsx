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
  RotateCw,
  Check,
  AlertTriangle,
  Users,
  ChevronRight,
  Bug,
  Activity,
  Layers,
  Terminal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuestionBreakdownItem {
  questionId: string;
  questionTitle: string;
  roundName: string;
  difficulty: string;
  totalTests: number;
  passedCount: number;
  totalErrors: number;
  errorClearCount: number;
  executionCount: number;
  timeTakenSeconds: number;
  timeTakenFormatted: string;
  linesChanged: number;
  status: "completed" | "attempted" | "unattempted";
  latestSubmission: any | null;
}

export default function SubmissionsEvaluationPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [teamData, setTeamData] = useState<any | null>(null);
  const [questionBreakdown, setQuestionBreakdown] = useState<QuestionBreakdownItem[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedSub, setSelectedSub] = useState<any | null>(null);
  const [isReevaluatingAll, setIsReevaluatingAll] = useState<boolean>(false);
  const [reevaluatingSubId, setReevaluatingSubId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [teamSearchQuery, setTeamSearchQuery] = useState<string>("");

  // Fetch list of registered teams
  const fetchTeams = async () => {
    try {
      const res = await fetch("/api/admin/submissions");
      const json = await res.json();
      if (json.success && Array.isArray(json.teams)) {
        setTeams(json.teams);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch single team submission breakdown
  const fetchTeamSubmissions = async (tId: string) => {
    if (!tId) {
      setTeamData(null);
      setQuestionBreakdown([]);
      setSubmissions([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/submissions?teamId=${encodeURIComponent(tId)}`);
      const json = await res.json();
      if (json.success) {
        setTeamData(json.team || null);
        setQuestionBreakdown(json.questionBreakdown || []);
        setSubmissions(json.submissions || []);
        if (selectedSub) {
          const updatedSelected = (json.submissions || []).find((s: any) => s.id === selectedSub.id);
          if (updatedSelected) {
            setSelectedSub(updatedSelected);
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  useEffect(() => {
    if (selectedTeamId) {
      fetchTeamSubmissions(selectedTeamId);
      const interval = setInterval(() => fetchTeamSubmissions(selectedTeamId), 8000);
      return () => clearInterval(interval);
    } else {
      setIsLoading(false);
    }
  }, [selectedTeamId]);

  const handleReevaluateSingle = async (subId: string, qId?: string) => {
    setReevaluatingSubId(subId);
    setActionMessage(null);
    try {
      const res = await fetch("/api/admin/submissions/re-evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: subId, questionId: qId }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(data.message || "Re-evaluation completed successfully.");
        if (data.submission) {
          setSelectedSub(data.submission);
        }
        if (selectedTeamId) {
          await fetchTeamSubmissions(selectedTeamId);
        }
      } else {
        alert(data.error || "Failed to re-evaluate submission.");
      }
    } catch (err: any) {
      alert(err.message || "Network error occurred.");
    } finally {
      setReevaluatingSubId(null);
      setTimeout(() => setActionMessage(null), 4000);
    }
  };

  const handleReevaluateAllForTeam = async () => {
    if (!selectedTeamId) return;
    if (!confirm(`Re-evaluate all submissions for team ${teamData?.teamName || selectedTeamId}?`)) {
      return;
    }
    setIsReevaluatingAll(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/admin/submissions/re-evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: selectedTeamId }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(data.message || "Team submissions re-evaluated successfully.");
        await fetchTeamSubmissions(selectedTeamId);
      } else {
        alert(data.error || "Failed to re-evaluate submissions.");
      }
    } catch (err: any) {
      alert(err.message || "Network error occurred.");
    } finally {
      setIsReevaluatingAll(false);
      setTimeout(() => setActionMessage(null), 5000);
    }
  };

  const filteredTeams = teams.filter(
    (t) =>
      t.teamName.toLowerCase().includes(teamSearchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(teamSearchQuery.toLowerCase()) ||
      (t.collegeName && t.collegeName.toLowerCase().includes(teamSearchQuery.toLowerCase()))
  );

  // Compute summary stats for the selected team
  const totalCompletedQuestions = questionBreakdown.filter((q) => q.status === "completed").length;
  const totalTestsPassed = questionBreakdown.reduce((acc, q) => acc + q.passedCount, 0);
  const totalEventTests = questionBreakdown.reduce((acc, q) => acc + q.totalTests, 0);
  const totalErrorsCleared = questionBreakdown.reduce((acc, q) => acc + q.errorClearCount, 0);
  const totalErrorsAvailable = questionBreakdown.reduce((acc, q) => acc + q.totalErrors, 0);
  const totalExecutions = questionBreakdown.reduce((acc, q) => acc + q.executionCount, 0);
  const totalLinesChanged = questionBreakdown.reduce((acc, q) => acc + q.linesChanged, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5 mb-1">
            <Users className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>TEAM-SPECIFIC SUBMISSION DRILLDOWN</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">Submissions &amp; Code Evaluation</h1>
          <p className="text-xs text-slate-400">
            Select a specific participating team to examine question-by-question test cases, execution runs, error clearance, time taken, and source code.
          </p>
        </div>

        {selectedTeamId && (
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReevaluateAllForTeam}
              disabled={isReevaluatingAll || submissions.length === 0}
              className="border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs font-bold"
            >
              <RotateCw className={`w-3.5 h-3.5 mr-1.5 ${isReevaluatingAll ? "animate-spin" : ""}`} />
              {isReevaluatingAll ? "Re-evaluating Team..." : "Re-evaluate Team Solutions"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchTeamSubmissions(selectedTeamId)}
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
            </Button>
          </div>
        )}
      </div>

      {actionMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-fade-in shadow-lg">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TEAM SELECTOR BAR */}
      {/* ------------------------------------------------------------- */}
      <div className="p-4 rounded-2xl border border-[#c5a059]/40 bg-[#0d1017] shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#ffd700]" />
            <span className="font-cinzel font-bold text-white text-sm">
              Select Participating Team:
            </span>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* Team Dropdown */}
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-[#ffd700] w-full md:w-72"
            >
              <option value="">-- Choose a Team to Inspect --</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} - {t.teamName} ({t.collegeName || "Arena"})
                </option>
              ))}
            </select>

            {selectedTeamId && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedTeamId("")}
                className="text-slate-400 hover:text-white text-xs"
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* VIEW A: NO TEAM SELECTED -> SHOW QUICK-PICKER GRID */}
      {/* ------------------------------------------------------------- */}
      {!selectedTeamId ? (
        <div className="space-y-6">
          <div className="p-10 rounded-2xl border border-slate-800 bg-[#0c0e15] text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-[#ffd700]">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-cinzel font-bold text-white">
                No Team Selected
              </h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                Submissions are filtered by team for confidentiality and focused evaluation. Pick any team below or from the dropdown above to inspect their performance.
              </p>
            </div>

            {/* Quick search */}
            <div className="max-w-md mx-auto relative pt-2">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-5" />
              <input
                type="text"
                placeholder="Search teams by ID, squad name or college..."
                value={teamSearchQuery}
                onChange={(e) => setTeamSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#ffd700]"
              />
            </div>
          </div>

          {/* Teams Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {filteredTeams.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelectedTeamId(t.id)}
                className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-[#c5a059]/60 cursor-pointer transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#ffd700] px-2 py-0.5 rounded bg-[#ffd700]/10 border border-[#ffd700]/30">
                    {t.id}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    {t.examStatus === "finished" ? (
                      <span className="text-emerald-400 font-bold">Finished</span>
                    ) : t.examStatus === "in_progress" ? (
                      <span className="text-amber-400 font-bold">In Exam</span>
                    ) : (
                      "Registered"
                    )}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm group-hover:text-[#ffd700] transition-colors truncate">
                    {t.teamName}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">{t.collegeName}</p>
                </div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-[11px] font-mono">
                    {t.totalFinishTimeFormatted || "—"}
                  </span>
                  <span className="text-[#ffd700] text-xs flex items-center font-bold">
                    Inspect <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------------- */
        /* VIEW B: TEAM SELECTED -> SHOW COMPREHENSIVE BREAKDOWN */
        /* ------------------------------------------------------------- */
        <div className="space-y-6">
          {/* Team Summary Cards */}
          <div className="p-5 rounded-2xl border border-[#c5a059]/40 bg-gradient-to-b from-[#141824] to-[#0c0e15] shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#ffd700] px-2 py-0.5 rounded bg-[#ffd700]/10 border border-[#ffd700]/30">
                    {teamData?.id || selectedTeamId}
                  </span>
                  <h2 className="text-xl font-cinzel font-extrabold text-white">
                    {teamData?.teamName || `Team ${selectedTeamId}`}
                  </h2>
                </div>
                <p className="text-xs text-slate-400 font-sans">
                  {teamData?.collegeName || "Collegiate Arena"} &bull; Status:{" "}
                  <strong className="text-amber-300 uppercase">{teamData?.examStatus || "Active"}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
                  Language: <strong className="text-[#ffd700]">{submissions[0]?.language?.toUpperCase() || "JAVA"}</strong>
                </span>
                <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
                  Finish Time: <strong className="text-amber-300">{teamData?.totalFinishTimeFormatted || "In Progress"}</strong>
                </span>
              </div>
            </div>

            {/* Performance Metric Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-4">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">1º Solved</span>
                <span className="text-lg font-mono font-bold text-[#ffd700]">
                  {totalCompletedQuestions} / {questionBreakdown.length}
                </span>
                <span className="text-[9.5px] text-slate-500 block">Missions Done</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">2º Tests</span>
                <span className="text-lg font-mono font-bold text-blue-400">
                  {totalTestsPassed} / {totalEventTests || 27}
                </span>
                <span className="text-[9.5px] text-slate-500 block">Tests Passed</span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-center">
                <span className="text-[10px] text-emerald-300 uppercase font-bold block">3º Errors Cleared</span>
                <span className="text-lg font-mono font-extrabold text-emerald-400">
                  {totalErrorsCleared} / {totalErrorsAvailable || 18}
                </span>
                <span className="text-[9.5px] text-emerald-500/80 block font-bold">Bugs Fixed</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">4º Time</span>
                <span className="text-lg font-mono font-bold text-yellow-300">
                  {teamData?.totalFinishTimeFormatted || "—"}
                </span>
                <span className="text-[9.5px] text-slate-500 block">Total Elapsed</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">5º Lines (Δ)</span>
                <span className="text-lg font-mono font-bold text-cyan-300">
                  {totalLinesChanged} Δ
                </span>
                <span className="text-[9.5px] text-slate-500 block">Lines Changed</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">6º Executions</span>
                <span className="text-lg font-mono font-bold text-purple-400">
                  {totalExecutions}
                </span>
                <span className="text-[9.5px] text-slate-500 block">Total Runs</span>
              </div>
            </div>
          </div>

          {/* Question-by-Question Breakdown Table */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1017] shadow-xl overflow-hidden">
            <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#ffd700]" />
                <h3 className="text-sm font-cinzel font-bold text-white">
                  Mission-by-Mission Debugging Results
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {questionBreakdown.length} Active Challenges
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-navy-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[11px]">
                  <tr>
                    <th className="p-3.5">Mission / Challenge</th>
                    <th className="p-3.5 text-center">Status</th>
                    <th className="p-3.5 text-center">Test Cases Passed</th>
                    <th className="p-3.5 text-center bg-emerald-950/20 text-emerald-400">Errors Cleared</th>
                    <th className="p-3.5 text-center">Executions (Runs)</th>
                    <th className="p-3.5 text-center">Time Taken</th>
                    <th className="p-3.5 text-center">Lines Changed (Δ)</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-sans text-slate-300">
                  {questionBreakdown.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500">
                        No challenge data found for this team.
                      </td>
                    </tr>
                  ) : (
                    questionBreakdown.map((item, idx) => {
                      const isCompleted = item.status === "completed";
                      const isAttempted = item.status === "attempted";

                      return (
                        <tr key={item.questionId || idx} className="hover:bg-slate-900/50">
                          {/* Mission Title */}
                          <td className="p-3.5">
                            <div>
                              <div className="font-bold text-white flex items-center gap-2">
                                <span className="font-mono text-[10px] text-[#ffd700] px-1.5 py-0.5 rounded bg-slate-800">
                                  Q{idx + 1}
                                </span>
                                <span>{item.questionTitle}</span>
                              </div>
                              <div className="text-[10px] text-slate-400 font-sans flex items-center gap-1.5 mt-0.5">
                                <span>{item.roundName}</span>
                                <span>&bull;</span>
                                <span className={
                                  item.difficulty === "Easy"
                                    ? "text-emerald-400"
                                    : item.difficulty === "Medium"
                                    ? "text-amber-400"
                                    : "text-rose-400"
                                }>
                                  {item.difficulty}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="p-3.5 text-center">
                            {isCompleted ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-mono text-[10.5px] font-bold">
                                <CheckCircle2 className="w-3 h-3" />
                                PASSED
                              </span>
                            ) : isAttempted ? (
                              <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-[10.5px] font-bold">
                                IN PROGRESS
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-500 font-mono text-[10px]">
                                UNATTEMPTED
                              </span>
                            )}
                          </td>

                          {/* Test Cases Passed */}
                          <td className="p-3.5 text-center font-mono">
                            <span className={`font-bold text-xs ${
                              item.passedCount >= item.totalTests
                                ? "text-emerald-400"
                                : item.passedCount > 0
                                ? "text-amber-300"
                                : "text-slate-500"
                            }`}>
                              {item.passedCount} / {item.totalTests} Passed
                            </span>
                          </td>

                          {/* Errors Cleared */}
                          <td className="p-3.5 text-center font-mono bg-emerald-950/20">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-extrabold text-xs">
                              <Bug className="w-3 h-3 text-emerald-400" />
                              {item.errorClearCount} / {item.totalErrors} Bugs
                            </span>
                          </td>

                          {/* Executions / Runs */}
                          <td className="p-3.5 text-center font-mono">
                            <span className="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/30 text-purple-300 font-bold text-xs">
                              {item.executionCount} runs
                            </span>
                          </td>

                          {/* Time Taken */}
                          <td className="p-3.5 text-center font-mono text-amber-300 font-bold">
                            {item.timeTakenFormatted || "0s"}
                          </td>

                          {/* Lines Changed (Δ) */}
                          <td className="p-3.5 text-center font-mono text-cyan-300 font-bold">
                            {item.linesChanged} Δ
                          </td>

                          {/* Actions */}
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {item.latestSubmission ? (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSelectedSub(item.latestSubmission)}
                                    className="border-slate-700 bg-slate-800 hover:bg-slate-700 text-white text-xs h-7 px-2.5"
                                  >
                                    <Eye className="w-3 h-3 mr-1 text-[#ffd700]" /> View Code
                                  </Button>

                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleReevaluateSingle(item.latestSubmission.id, item.questionId)}
                                    disabled={reevaluatingSubId === item.latestSubmission.id}
                                    className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs h-7 px-2"
                                    title="Re-run hidden test cases against latest code"
                                  >
                                    <RotateCw className={`w-3 h-3 ${reevaluatingSubId === item.latestSubmission.id ? "animate-spin" : ""}`} />
                                  </Button>
                                </>
                              ) : (
                                <span className="text-[10px] text-slate-500 italic">No solution submitted</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* CODE & TEST CASE INSPECTION MODAL */}
      {/* ------------------------------------------------------------- */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0c0e15] border border-[#c5a059]/50 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 bg-[#131722] border-b border-[#c5a059]/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#ffd700]" />
                <h3 className="font-cinzel font-bold text-white text-sm">
                  Candidate Submission Code &amp; Test Result Inspection
                </h3>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* Submission Metadata Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Team</span>
                  <span className="text-white font-bold">{selectedSub.teamName || selectedSub.teamId}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Language</span>
                  <span className="text-[#ffd700] font-bold">{selectedSub.language?.toUpperCase() || "JAVA"}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Errors Cleared</span>
                  <span className="text-emerald-400 font-bold">{selectedSub.errorClearCount !== undefined ? selectedSub.errorClearCount : 0} Bugs</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Lines Changed</span>
                  <span className="text-cyan-300 font-bold">{selectedSub.linesChanged || 0} Δ</span>
                </div>
              </div>

              {/* Source Code Viewer */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-cinzel font-bold text-slate-300 text-xs">Submitted Solution Code:</span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {selectedSub.sourceCode ? selectedSub.sourceCode.split("\n").length : 0} Lines
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 max-h-80 overflow-y-auto font-mono text-[11.5px] leading-relaxed text-slate-200">
                  <pre className="whitespace-pre">{selectedSub.sourceCode || "// No code available"}</pre>
                </div>
              </div>

              {/* Test Case Evaluation Results */}
              {Array.isArray(selectedSub.evaluations) && selectedSub.evaluations.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="font-cinzel font-bold text-slate-300 text-xs">Evaluated Test Cases:</span>
                  <div className="space-y-2">
                    {selectedSub.evaluations.map((tc: any, i: number) => (
                      <div
                        key={tc.testCaseId || i}
                        className={`p-3 rounded-xl border text-xs font-mono space-y-1.5 ${
                          tc.passed
                            ? "bg-emerald-950/20 border-emerald-500/40"
                            : "bg-rose-950/20 border-rose-500/40"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className={tc.passed ? "text-emerald-400" : "text-rose-400"}>
                            {tc.passed ? "✓ Passed" : "✗ Failed"} &bull; Test Case #{i + 1} {tc.isHidden ? "(Hidden)" : "(Sample)"}
                          </span>
                          <span className="text-slate-400 text-[10px]">
                            {tc.executionTimeMs ? `${tc.executionTimeMs}ms` : ""}
                          </span>
                        </div>
                        {tc.input && (
                          <div className="text-slate-300">
                            <span className="text-slate-500 block text-[10px]">Input:</span>
                            <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-[11px]">
                              {tc.input}
                            </div>
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <span className="text-slate-500 block text-[10px]">Expected:</span>
                            <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-emerald-300">
                              {tc.expectedOutput || "(none)"}
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Actual Output:</span>
                            <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200">
                              {tc.actualOutput || "(none)"}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3.5 bg-[#131722] border-t border-slate-800 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleReevaluateSingle(selectedSub.id, selectedSub.questionId)}
                disabled={reevaluatingSubId === selectedSub.id}
                className="border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs"
              >
                <RotateCw className={`w-3.5 h-3.5 mr-1.5 ${reevaluatingSubId === selectedSub.id ? "animate-spin" : ""}`} />
                {reevaluatingSubId === selectedSub.id ? "Re-evaluating..." : "Re-evaluate Solution"}
              </Button>
              <Button
                size="sm"
                onClick={() => setSelectedSub(null)}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
