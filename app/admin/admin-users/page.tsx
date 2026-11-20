"use client";

import React, { useEffect, useState } from "react";
import {
  UserCog,
  Plus,
  Shield,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminUser, AdminRole } from "@/types";

export default function AdminUsersManagementPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>("");
  const [newEmail, setNewEmail] = useState<string>("");
  const [newRole, setNewRole] = useState<AdminRole>("Event Admin");
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setUsers(data.config.adminUsers || []);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const newUser: AdminUser = {
      id: `usr-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      role: newRole,
      isActive: true,
      createdAt: Date.now(),
    };

    const updated = [...users, newUser];

    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "adminUsers",
          data: updated,
          reason: `Added new administrator: ${newUser.name} with role ${newUser.role}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.config.adminUsers);
        setShowAddModal(false);
        setNewName("");
        setNewEmail("");
        setSaveSuccess(`Admin account created for ${newUser.name}`);
        setTimeout(() => setSaveSuccess(null), 3000);
      }
    } catch (e) {
      alert("Failed to add administrator.");
    }
  };

  const handleToggleStatus = async (id: string) => {
    const updated = users.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u));
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "adminUsers",
          data: updated,
          reason: `Toggled admin account status for ID ${id}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.config.adminUsers);
      }
    } catch (e) {
      alert("Failed to update status.");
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
          <h1 className="text-2xl font-extrabold text-white">Administrator Role & Permission Management</h1>
          <p className="text-xs text-slate-400">
            Provision staff credentials and configure role-based access for NL- CODATHAN 2k26.
          </p>
        </div>

        <Button variant="cyan" size="sm" onClick={() => setShowAddModal(true)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Administrator
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Admin Users Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-navy-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Assigned Role</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-slate-200">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3.5 font-bold text-white flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{u.name}</span>
                </td>
                <td className="p-3.5 font-mono text-slate-300">{u.email}</td>
                <td className="p-3.5">
                  <span className="px-2 py-0.5 rounded font-bold text-[11px] bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    {u.role}
                  </span>
                </td>
                <td className="p-3.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    u.isActive
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                  }`}>
                    {u.isActive ? "ACTIVE" : "REVOKED"}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <button
                    onClick={() => handleToggleStatus(u.id)}
                    className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 font-semibold text-[11px]"
                  >
                    {u.isActive ? "Revoke Access" : "Restore Access"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddUser} className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Create Administrator Account</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Dr. S. Ramesh"
                  className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">College Email *</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. ramesh.mca@anjac.ac.in"
                  className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Role Permission *</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRole)}
                  className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-white"
                >
                  <option value="Event Admin">Event Admin</option>
                  <option value="Registration Admin">Registration Admin</option>
                  <option value="Examination Admin">Examination Admin</option>
                  <option value="Compiler Admin">Compiler Admin</option>
                  <option value="Evaluation Admin">Evaluation Admin</option>
                  <option value="Technical Support">Technical Support</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="cyan">
                Create Admin
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
