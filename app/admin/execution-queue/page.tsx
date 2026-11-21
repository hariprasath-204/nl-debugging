"use client";

import React, { useEffect, useState } from "react";
import {
  Layers,
  Pause,
  Play,
  RotateCcw,
  CheckCircle2,
  Clock,
  Cpu,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";

export default function ExecutionQueuePage() {
  const [stats, setStats] = useState<any>(null);
  const [features, setFeatures] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchQueueTelemetry = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.stats.queueMetrics);
      }
      const cfgRes = await fetch("/api/config");
      const cfgData = await cfgRes.json();
      if (cfgData.success) {
        setFeatures(cfgData.config.features);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueTelemetry();
    const interval = setInterval(fetchQueueTelemetry, 4000);
    return () => clearInterval(interval);
  }, []);

  const toggleCustomRun = async () => {
    if (!features) return;
    const updated = { ...features, customRun: !features.customRun };
    try {
      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "features",
          data: updated,
          reason: `Admin ${updated.customRun ? "resumed" : "paused"} custom RUN executions`,
        }),
      });
      setFeatures(updated);
    } catch (e: any) {
      modalAlert(e.message || "Failed to toggle queue execution state.", "Queue Error", "error");
    }
  };

  if (isLoading || !stats) {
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
          <h1 className="text-2xl font-extrabold text-white">Execution Queue Telemetry</h1>
          <p className="text-xs text-slate-400">
            Real-time scheduler monitoring, concurrency throttle, and custom run throttling.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant={features?.customRun ? "outline" : "cyan"}
            size="sm"
            onClick={toggleCustomRun}
          >
            {features?.customRun ? (
              <>
                <Pause className="w-3.5 h-3.5 mr-1" /> Pause Custom RUN
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 mr-1" /> Resume Custom RUN
              </>
            )}
          </Button>

          <Button variant="outline" size="sm" onClick={fetchQueueTelemetry}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400">Total Program Executions</span>
          <div className="text-3xl font-extrabold text-white font-mono">{stats.totalRequests}</div>
          <span className="text-[10px] text-cyan-400">Lifetime runs</span>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400">Active Executing Jobs</span>
          <div className="text-3xl font-extrabold text-cyan-400 font-mono">
            {stats.activeExecutions} / 6
          </div>
          <span className="text-[10px] text-slate-500">Max parallel limit: 6</span>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400">Pending in Queue</span>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">
            {stats.queuedRequests}
          </div>
          <span className="text-[10px] text-slate-500">Waiting for worker</span>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400">Avg Queue Wait</span>
          <div className="text-3xl font-extrabold text-white font-mono">{stats.avgQueueWaitMs}ms</div>
          <span className="text-[10px] text-emerald-400">Low latency</span>
        </div>
      </div>

      {/* Worker Health Status Box */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center justify-between">
          <span>Worker State & Rate Limits</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            PROVIDER: {stats.providerStatus.toUpperCase()}
          </span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-400 block mb-0.5">Completed Runs:</span>
            <span className="font-mono font-bold text-emerald-400 text-lg">
              {stats.completedExecutions}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-400 block mb-0.5">Timed Out:</span>
            <span className="font-mono font-bold text-amber-400 text-lg">
              {stats.timedOutExecutions}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-400 block mb-0.5">Rate Limit Warnings:</span>
            <span className="font-mono font-bold text-cyan-400 text-lg">
              {stats.rateLimitWarnings}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
