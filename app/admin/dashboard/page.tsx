"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import {
  Users,
  CheckCircle2,
  Clock,
  Laptop,
  Cpu,
  AlertTriangle,
  Play,
  FileCheck2,
  Trophy,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const json = await res.json();
      if (json.success) {
        setData(json.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-[#ffd700] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const qm = data?.queueMetrics || {};
  const health = data?.systemHealth || {};

  return (
    <div className="space-y-8 max-w-7xl mx-auto text-slate-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge">SUPERVISORY HIGH COMMAND</div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">Competition Control Center</h1>
          <p className="text-xs text-slate-400 font-sans">
            Real-time telemetry and supervisory control for {siteConfig.name} ({siteConfig.institution}).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchStats}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh Telemetry
          </Button>
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-cinzel font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            LIVE MONITORING
          </div>
        </div>
      </div>

      {/* Team Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 ww-card space-y-1">
          <span className="font-cinzel text-xs text-[#e7ca7a] font-bold">Total Enrolled</span>
          <div className="text-3xl font-extrabold text-[#ffd700] font-mono">{data?.totalTeams || 0}</div>
          <span className="text-[11px] text-[#c5a059]">Target: 34 Teams</span>
        </div>

        <div className="p-5 ww-card space-y-1">
          <span className="font-cinzel text-xs text-[#e7ca7a] font-bold">Approved Squads</span>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">
            {data?.approvedTeams || 0}
          </div>
          <span className="text-[11px] text-slate-400">Verified &amp; Eligible</span>
        </div>

        <div className="p-5 ww-card space-y-1">
          <span className="font-cinzel text-xs text-[#e7ca7a] font-bold">Pending Review</span>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">
            {data?.pendingTeams || 0}
          </div>
          <Link href="/admin/registrations" className="text-[11px] text-amber-300 hover:underline">
            Review submissions →
          </Link>
        </div>

        <div className="p-5 ww-card space-y-1">
          <span className="font-cinzel text-xs text-[#e7ca7a] font-bold">Active Device Wards</span>
          <div className="text-3xl font-extrabold text-[#ffd700] font-mono">
            {data?.activeTeamsCount || 0}
          </div>
          <span className="text-[11px] text-slate-400">Single-PC Rule Locked</span>
        </div>
      </div>

      {/* Examination Live Telemetry */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Lab Progression */}
        <div className="p-6 ww-card space-y-4">
          <h3 className="font-cinzel text-sm font-bold text-[#ffd700] uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#ffd700]" /> Arena Hall Status
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/25 font-sans">
              <span className="text-slate-400">Not Started:</span>
              <span className="font-mono font-bold text-slate-200">{data?.notStartedTeams || 0}</span>
            </div>

            <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/25 font-sans">
              <span className="text-[#ffd700] font-semibold">Currently Coding:</span>
              <span className="font-mono font-bold text-[#ffd700]">{data?.codingTeams || 0}</span>
            </div>

            <div className="flex justify-between items-center p-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/25 font-sans">
              <span className="text-emerald-400 font-semibold">Submitted &amp; Evaluated:</span>
              <span className="font-mono font-bold text-emerald-400">{data?.submittedTeams || 0}</span>
            </div>
          </div>
        </div>

        {/* OnlineCompiler Execution Engine Queue */}
        <div className="p-6 ww-card space-y-4 md:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-cinzel text-sm font-bold text-[#ffd700] uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#ffd700]" /> OnlineCompiler.io Execution Queue
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
              Provider: {health.compilerStatus?.toUpperCase() || "ONLINE"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#0c0e15] border border-[#c5a059]/30">
              <span className="text-slate-400 block text-[11px] font-cinzel">Total Runs</span>
              <span className="text-lg font-bold text-white font-mono">{qm.totalRequests || 0}</span>
            </div>

            <div className="p-3 rounded-lg bg-[#0c0e15] border border-[#c5a059]/30">
              <span className="text-slate-400 block text-[11px] font-cinzel">Active Executions</span>
              <span className="text-lg font-bold text-[#ffd700] font-mono">
                {qm.activeExecutions || 0} / 6
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[#0c0e15] border border-[#c5a059]/30">
              <span className="text-slate-400 block text-[11px] font-cinzel">Avg Queue Wait</span>
              <span className="text-lg font-bold text-white font-mono">{qm.avgQueueWaitMs || 0}ms</span>
            </div>

            <div className="p-3 rounded-lg bg-[#0c0e15] border border-[#c5a059]/30">
              <span className="text-slate-400 block text-[11px] font-cinzel">Avg Exec Time</span>
              <span className="text-lg font-bold text-white font-mono">{qm.avgExecutionTimeMs || 0}ms</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#06070a] border border-[#c5a059]/25 text-[11px] text-slate-400 flex items-center justify-between font-sans">
            <span>Official Engine: <code className="text-[#ffd700]">api.onlinecompiler.io</code></span>
            <span className="text-emerald-400">Verified C++ (GCC 15) &amp; Java (OpenJDK 25)</span>
          </div>
        </div>
      </div>

      {/* Quick Access Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/registrations"
          className="p-5 ww-card hover:border-[#ffd700] transition-colors flex items-center justify-between"
        >
          <div>
            <h4 className="font-cinzel text-sm font-bold text-white">Manage Registrations</h4>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">Approve or reject squad entries.</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#ffd700]" />
        </Link>

        <Link
          href="/admin/sessions"
          className="p-5 ww-card hover:border-[#ffd700] transition-colors flex items-center justify-between"
        >
          <div>
            <h4 className="font-cinzel text-sm font-bold text-white">Reset Device Locks</h4>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">Resolve "Already Logged In" blocks.</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#ffd700]" />
        </Link>

        <Link
          href="/admin/submissions"
          className="p-5 ww-card hover:border-[#ffd700] transition-colors flex items-center justify-between"
        >
          <div>
            <h4 className="font-cinzel text-sm font-bold text-white">Private Evaluations</h4>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">Inspect code, test results &amp; marks.</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#ffd700]" />
        </Link>
      </div>
    </div>
  );
}
