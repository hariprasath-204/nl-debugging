"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Download,
  AlertCircle,
  Crown,
  Eye,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert } from "@/components/ui/modal-popup";

export default function RegistrationsManagementPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTeam, setSelectedTeam] = useState<any | null>(null);

  const fetchTeams = async () => {
    try {
      const res = await fetch("/api/admin/registrations");
      const json = await res.json();
      if (json.success) {
        setTeams(json.teams);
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

  const handleStatusChange = async (teamId: string, action: "approve" | "reject") => {
    let reason = "";
    if (action === "reject") {
      const input = prompt("Enter reason for rejecting this team registration:");
      if (!input) return;
      reason = input;
    }

    try {
      const res = await fetch("/api/admin/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, action, rejectionReason: reason }),
      });
      const data = await res.json();
      if (data.success) {
        fetchTeams();
        if (selectedTeam?.id === teamId) {
          setSelectedTeam(data.team);
        }
      }
    } catch (e: any) {
      modalAlert(e.message || "Failed to update team status.", "Status Error", "error");
    }
  };

  const exportCSV = () => {
    const headers = "Team ID,Team Name,College,Department,Status,Leader Name,Leader RegNo,Leader Email\n";
    const rows = teams
      .map(
        (t) =>
          `"${t.id}","${t.teamName}","${t.collegeName}","${t.department}","${t.status}","${t.members?.find((m: any) => m.isLeader)?.name || ""}","${t.leaderRegisterNumber}","${t.leaderEmail}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `codathan_teams_export_${Date.now()}.csv`;
    a.click();
  };

  const filteredTeams = teams.filter((t) => {
    const matchesSearch =
      t.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.teamName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.collegeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.members?.some((m: any) => m.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Registration Management</h1>
          <p className="text-xs text-slate-400">
            Review student registrations, verify 2-member team compositions, and approve eligibility.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={exportCSV}>
          <Download className="w-3.5 h-3.5 mr-1.5" /> Export Teams CSV
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2 flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Team ID, team name, student name, or college..."
            className="w-full bg-navy-950 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-navy-950 border border-slate-700 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            <option value="all">All Statuses ({teams.length})</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Teams Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-navy-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Team ID</th>
              <th className="p-3.5">Team & College</th>
              <th className="p-3.5">Team Members</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-slate-200">
            {filteredTeams.map((team) => (
              <tr key={team.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3.5 font-mono font-bold text-cyan-400">
                  {team.id}
                </td>
                <td className="p-3.5">
                  <span className="font-bold text-white block">{team.teamName}</span>
                  <span className="text-[11px] text-slate-400 block">{team.collegeName}</span>
                </td>
                <td className="p-3.5 space-y-1">
                  {team.members?.map((m: any, i: number) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="text-slate-400">•</span>
                      <span className="font-medium">{m.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono">({m.registerNumber})</span>
                      {m.isLeader && (
                        <span title="Leader">
                          <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                        </span>
                      )}
                    </div>
                  ))}
                </td>
                <td className="p-3.5">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${team.status === "approved"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      : team.status === "rejected"
                        ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                        : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      }`}
                  >
                    {team.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-2">
                  <button
                    onClick={() => setSelectedTeam(team)}
                    className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 hover:text-white hover:bg-slate-700 font-semibold"
                  >
                    Inspect
                  </button>
                  {team.status !== "approved" && (
                    <button
                      onClick={() => handleStatusChange(team.id, "approve")}
                      className="px-2.5 py-1 rounded bg-emerald-600/20 text-emerald-400 border border-emerald-600/40 hover:bg-emerald-600/30 font-semibold"
                    >
                      Approve
                    </button>
                  )}
                  {team.status !== "rejected" && (
                    <button
                      onClick={() => handleStatusChange(team.id, "reject")}
                      className="px-2.5 py-1 rounded bg-rose-600/20 text-rose-400 border border-rose-600/40 hover:bg-rose-600/30 font-semibold"
                    >
                      Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Team Details & Photos Inspection Modal */}
      {selectedTeam && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">{selectedTeam.teamName}</h3>
                <span className="text-xs font-mono text-cyan-400">{selectedTeam.id}</span>
              </div>
              <button
                onClick={() => setSelectedTeam(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Team Members &amp; Reference Photographs
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {selectedTeam.members?.map((m: any, i: number) => (
                  <div key={i} className="p-3 rounded-xl bg-navy-950 border border-slate-800 text-center space-y-2">
                    <div className="w-24 h-28 mx-auto rounded-lg bg-slate-800 border border-slate-700 overflow-hidden">
                      {m.photoUrl ? (
                        <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                          No Photo
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{m.name}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">{m.registerNumber}</span>
                      <span className="text-[10px] text-slate-400 block">{m.email}</span>
                      <span className="text-[10px] text-slate-400 block">{m.mobile}</span>
                      {m.isLeader && (
                        <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                          Team Leader
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <Button variant="outline" onClick={() => setSelectedTeam(null)}>
                Close
              </Button>
              {selectedTeam.status !== "approved" && (
                <Button variant="cyan" onClick={() => handleStatusChange(selectedTeam.id, "approve")}>
                  Approve Registration
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
