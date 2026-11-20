"use client";

import React, { useEffect, useState } from "react";
import {
  Laptop,
  RefreshCw,
  Unlock,
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert, modalConfirm } from "@/components/ui/modal-popup";

export default function SessionsManagementPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/admin/sessions");
      const json = await res.json();
      if (json.success) {
        setSessions(json.sessions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleResetLock = async (teamId: string) => {
    const ok = await modalConfirm(
      `Are you sure you want to clear device lock for team ${teamId}? This will permit the team to log in from another computer.`,
      "Reset Device Lock",
      "warning"
    );
    if (!ok) {
      return;
    }

    try {
      const res = await fetch("/api/admin/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, action: "reset_lock" }),
      });
      const data = await res.json();
      if (data.success) {
        setResetMessage(data.message);
        fetchSessions();
        setTimeout(() => setResetMessage(null), 5000);
      }
    } catch (e) {
      modalAlert("Failed to reset session lock.", "Lock Error", "error");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">One-PC Session & Device Locks</h1>
          <p className="text-xs text-slate-400">
            Enforces the strict competition rule: Exactly ONE active computer per team. Reset locks here for authorized hardware swaps.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchSessions}>
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh Locks
        </Button>
      </div>

      {resetMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{resetMessage}</span>
        </div>
      )}

      {/* Sessions Grid */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-navy-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Team ID</th>
              <th className="p-3.5">Device Fingerprint</th>
              <th className="p-3.5">IP Address & Agent</th>
              <th className="p-3.5">Last Heartbeat</th>
              <th className="p-3.5">Lock State</th>
              <th className="p-3.5 text-right">Supervisory Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-slate-200">
            {sessions.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  No active team PC locks currently active. Teams acquire locks upon login.
                </td>
              </tr>
            ) : (
              sessions.map((sess) => {
                const diffSec = Math.round((Date.now() - sess.lastHeartbeat) / 1000);

                return (
                  <tr key={sess.teamId} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-cyan-400">
                      {sess.teamId}
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-300">
                      {sess.deviceId}
                    </td>
                    <td className="p-3.5 space-y-0.5">
                      <span className="font-mono text-white block">{sess.ipAddress || "127.0.0.1"}</span>
                      <span className="text-[10px] text-slate-500 block truncate max-w-xs">
                        {sess.userAgent}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-slate-300">
                      {diffSec}s ago
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        <Laptop className="w-3 h-3" /> Active Lock
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleResetLock(sess.teamId)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600/20 text-rose-300 border border-rose-600/40 hover:bg-rose-600/30 text-xs font-semibold flex items-center gap-1.5 ml-auto"
                      >
                        <Unlock className="w-3.5 h-3.5" /> Clear Device Lock
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
