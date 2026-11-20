"use client";

import React, { useEffect, useState } from "react";
import {
  ClipboardCopy,
  AlertTriangle,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { CopyPasteLog } from "@/types";

export default function AdminCopyPastePage() {
  const [logs, setLogs] = useState<CopyPasteLog[]>([]);
  const [stats, setStats] = useState({ totalPastes: 0, totalLinesPasted: 0, totalTabSwitches: 0 });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/proctor?type=copy_paste");
      const data = await res.json();
      if (data.success) {
        setLogs(data.copyPasteLogs || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const teamsList = Array.from(new Set(logs.map((l) => l.teamId)));

  const filteredLogs = logs.filter((log) => {
    const matchesTeam = selectedTeam === "all" || log.teamId === selectedTeam;
    const matchesSearch =
      log.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.teamId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.pastedText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTeam && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>EXAMINATION PROCTORING &amp; INTEGRITY</span>
          </div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">
            Code Copy-Paste Incident Tracker
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Real-time inspection of all code snippets pasted into the candidate editor during the examination.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="btn-ww-secondary !py-2 !px-4 text-xs flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>REFRESH LOGS</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="ww-card p-4 space-y-1">
          <span className="text-[10px] font-cinzel font-bold text-[#c5a059] uppercase tracking-wider block">
            Total Paste Events
          </span>
          <div className="text-2xl font-cinzel font-extrabold text-[#ffd700]">
            {stats.totalPastes}
          </div>
          <span className="text-[11px] text-slate-400 font-sans">
            Logged across all candidate terminals
          </span>
        </div>

        <div className="ww-card p-4 space-y-1">
          <span className="text-[10px] font-cinzel font-bold text-[#c5a059] uppercase tracking-wider block">
            Total Lines of Code Pasted
          </span>
          <div className="text-2xl font-cinzel font-extrabold text-amber-300">
            {stats.totalLinesPasted}
          </div>
          <span className="text-[11px] text-slate-400 font-sans">
            Aggregated lines inserted via clipboard
          </span>
        </div>

        <div className="ww-card p-4 space-y-1">
          <span className="text-[10px] font-cinzel font-bold text-[#c5a059] uppercase tracking-wider block">
            Monitored Squads
          </span>
          <div className="text-2xl font-cinzel font-extrabold text-emerald-400">
            {teamsList.length}
          </div>
          <span className="text-[11px] text-slate-400 font-sans">
            Active squads with recorded clipboard activity
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="ww-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[#ffd700]" />
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="bg-[#0c0e15] border border-[#c5a059]/40 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#ffd700]"
          >
            <option value="all">All Teams ({logs.length} incidents)</option>
            {teamsList.map((tid) => (
              <option key={tid} value={tid}>
                Team {tid} ({logs.filter((l) => l.teamId === tid).length} pastes)
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search code snippet, team, ID..."
            className="w-full bg-[#0c0e15] border border-[#c5a059]/40 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#ffd700]"
          />
        </div>
      </div>

      {/* Logs Feed */}
      {filteredLogs.length === 0 ? (
        <div className="ww-card p-12 text-center space-y-3">
          <ClipboardCopy className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="font-cinzel text-base font-bold text-slate-300">
            No Copy-Paste Incidents Recorded
          </h3>
          <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
            Candidates write code directly in the Monaco Editor. Any external or internal clipboard paste will be stored here with the exact code lines.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="ww-card p-5 space-y-3 border-l-4 border-l-amber-500/80 transition-all hover:border-[#ffd700]"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#c5a059]/20 pb-3">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-bold">
                    {log.teamId}
                  </span>
                  <div>
                    <h4 className="font-cinzel text-sm font-bold text-[#ffd700]">
                      {log.teamName}
                    </h4>
                    {log.collegeName && (
                      <span className="text-[11px] text-slate-400 font-sans block">
                        {log.collegeName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                    <Clock className="w-3.5 h-3.5 text-[#ffd700]" />
                    <span className="font-mono">
                      {new Date(log.timestamp).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </span>
                  </div>

                  <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-300 text-[11px] font-mono">
                    {log.linesCount} lines ({log.charCount} chars)
                  </span>

                  <button
                    onClick={() => handleCopyCode(log.pastedText, log.id)}
                    className="p-1.5 rounded bg-[#131722] hover:bg-[#1f2638] text-slate-300 hover:text-white border border-[#c5a059]/30 transition-colors"
                    title="Copy pasted code"
                  >
                    {copiedId === log.id ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Exact Pasted Code Lines */}
              <div className="relative rounded-lg bg-[#06070a] border border-[#c5a059]/30 p-3 overflow-x-auto">
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-1.5 select-none border-b border-slate-800 pb-1">
                  <span>Pasted Code Content</span>
                  <span>{log.linesCount} lines</span>
                </div>
                <pre className="font-mono text-xs text-amber-200/90 whitespace-pre leading-relaxed overflow-x-auto">
                  {log.pastedText}
                </pre>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
