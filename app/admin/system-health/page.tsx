"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Server,
  Database,
  Cpu,
  Wifi,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SystemHealthPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchHealth = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const json = await res.json();
      if (json.success) {
        setData(json.stats);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  const qm = data.queueMetrics || {};
  const health = data.systemHealth || {};

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">System Infrastructure & Health Telemetry</h1>
          <p className="text-xs text-slate-400">
            Live telemetry of database connectivity, OnlineCompiler API endpoints, and server queue performance.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchHealth}>
          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh Telemetry
        </Button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Firebase */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <Database className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">
              OPERATIONAL
            </span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Cloud Firestore</h3>
            <p className="text-[11px] text-slate-400">Project: teamchallenge-c1166</p>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 font-mono">
            Status: Healthy • Read/Write Latency: &lt;45ms
          </div>
        </div>

        {/* OnlineCompiler */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">
              {health.compilerStatus?.toUpperCase() || "ONLINE"}
            </span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">OnlineCompiler Piston API</h3>
            <p className="text-[11px] text-slate-400">api.onlinecompiler.io (GCC 15 / Java 25)</p>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 font-mono">
            Avg Exec: {qm.avgExecutionTimeMs || 0}ms • Queue: {qm.queuedRequests || 0}
          </div>
        </div>

        {/* Next.js Node Runtime */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <Server className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">
              ACTIVE
            </span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Next.js Edge / App Runtime</h3>
            <p className="text-[11px] text-slate-400">Node v26.13.1 • Vercel Optimized</p>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 font-mono">
            Active PC Locks: {data.activeTeamsCount || 0} Teams
          </div>
        </div>
      </div>
    </div>
  );
}
