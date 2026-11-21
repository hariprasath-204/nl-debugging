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
  Lock,
  Key,
  Layers,
  Crown,
  Edit2,
  Check,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { modalAlert, modalConfirm } from "@/components/ui/modal-popup";
import { AdminUser } from "@/types";

// Master reference of all 26 administrative nav modules
const ALL_MODULES = [
  { id: "/admin/dashboard", label: "1. Overview", category: "Event & Setup" },
  { id: "/admin/event", label: "2. Event Management", category: "Event & Setup" },
  { id: "/admin/general-settings", label: "3. General Settings", category: "Event & Setup" },
  { id: "/admin/registration-settings", label: "4. Registration Settings", category: "Teams & Identity" },
  { id: "/admin/team-config", label: "5. Team Configuration", category: "Teams & Identity" },
  { id: "/admin/registrations", label: "6. Participant Management", category: "Teams & Identity" },
  { id: "/admin/examination-settings", label: "8. Examination Management", category: "Examination & Evaluation" },
  { id: "/admin/rounds", label: "9. Round Setting", category: "Examination & Evaluation" },
  { id: "/admin/questions", label: "10. Question Setting", category: "Examination & Evaluation" },
  { id: "/admin/timer-settings", label: "11. Timer & Duration Settings", category: "Examination & Evaluation" },
  { id: "/admin/submissions", label: "12. Submission Management", category: "Examination & Evaluation" },
  { id: "/admin/evaluation-management", label: "13. Evaluation Management", category: "Examination & Evaluation" },
  { id: "/admin/leaderboard", label: "14. Leaderboard Management", category: "Examination & Evaluation" },
  { id: "/admin/testcase-results", label: "15. Test Case & Code Results", category: "Examination & Evaluation" },
  { id: "/admin/copy-paste", label: "16. Copy-Paste Logs", category: "Proctoring & Integrity" },
  { id: "/admin/tab-switching", label: "17. Tab Switching Monitor", category: "Proctoring & Integrity" },
  { id: "/admin/sessions", label: "18. Session & Device Locks", category: "Proctoring & Integrity" },
  { id: "/admin/compiler-management", label: "19. OnlineCompiler.io Usage", category: "Engine & Hardware" },
  { id: "/admin/cloudinary-storage", label: "20. Cloudinary Storage Settings", category: "Engine & Hardware" },
  { id: "/admin/execution-queue", label: "21. Execution Queue", category: "Engine & Hardware" },
  { id: "/admin/api-keys", label: "22. API Key Management", category: "Engine & Hardware" },
  { id: "/admin/notifications", label: "23. Notification Broadcast", category: "Platform Control & Logs" },
  { id: "/admin/feature-management", label: "24. Website & Feature Control", category: "Platform Control & Logs" },
  { id: "/admin/activity-logs", label: "25. Activity Audit Logs", category: "Platform Control & Logs" },
  { id: "/admin/admin-users", label: "26. Admin User Management", category: "Platform Control & Logs" },
];

// Role Presets
const ROLE_PRESETS: Record<string, { role: string; navs: string[]; desc: string }> = {
  super: {
    role: "Super Admin",
    navs: ["*"],
    desc: "Full access to all 26 administrative controls, user accounts, and database sync.",
  },
  question: {
    role: "Question Manager",
    navs: ["/admin/dashboard", "/admin/questions", "/admin/rounds", "/admin/testcase-results"],
    desc: "Access strictly to Question Setting, Round Setting, and Test Case outputs.",
  },
  event: {
    role: "Event Coordinator",
    navs: ["/admin/dashboard", "/admin/event", "/admin/timer-settings", "/admin/notifications"],
    desc: "Access strictly to Event start/stop, schedule countdown, and urgent broadcasts.",
  },
  notification: {
    role: "Notification Lead",
    navs: ["/admin/dashboard", "/admin/notifications"],
    desc: "Access strictly to Notification broadcast center and participant announcements.",
  },
  registration: {
    role: "Registration Admin",
    navs: [
      "/admin/dashboard",
      "/admin/registration-settings",
      "/admin/team-config",
      "/admin/registrations",
      "/admin/face-recognition",
    ],
    desc: "Access to participant approvals, team configuration, and facial biometrics.",
  },
  proctor: {
    role: "Proctoring Officer",
    navs: ["/admin/dashboard", "/admin/copy-paste", "/admin/tab-switching", "/admin/sessions"],
    desc: "Access to clipboard logs, tab switching incidents, and one-PC lock control.",
  },
  evaluation: {
    role: "Evaluation Admin",
    navs: [
      "/admin/dashboard",
      "/admin/submissions",
      "/admin/evaluation-management",
      "/admin/leaderboard",
      "/admin/testcase-results",
    ],
    desc: "Access to code submissions, manual grading matrix, and leaderboard ranking.",
  },
  custom: {
    role: "Custom Staff",
    navs: ["/admin/dashboard"],
    desc: "Customized selective access configured manually.",
  },
};

export default function AdminUsersManagementPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [formName, setFormName] = useState<string>("");
  const [formEmail, setFormEmail] = useState<string>("");
  const [formPassword, setFormPassword] = useState<string>("Password123!");
  const [formRole, setFormRole] = useState<string>("Question Manager");
  const [formAllowedNavs, setFormAllowedNavs] = useState<string[]>([
    "/admin/dashboard",
    "/admin/questions",
    "/admin/rounds",
  ]);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/config");
      const data = await res.json();
      if (data.success && data.config) {
        const adminUsers = Array.isArray(data.config.adminUsers)
          ? data.config.adminUsers
          : Object.values(data.config.adminUsers || {});
        setUsers(adminUsers as AdminUser[]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormName("");
    setFormEmail("");
    setFormPassword("Password123!");
    setFormRole("Question Manager");
    setFormAllowedNavs(ROLE_PRESETS.question.navs);
    setModalOpen(true);
  };

  const handleOpenEdit = (user: AdminUser) => {
    setEditingId(user.id);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormPassword(user.password || "Password123!");
    setFormRole(user.role);
    setFormAllowedNavs(user.allowedNavs || ["/admin/dashboard"]);
    setModalOpen(true);
  };

  const handlePresetSelect = (presetKey: string) => {
    const preset = ROLE_PRESETS[presetKey];
    if (!preset) return;
    setFormRole(preset.role);
    setFormAllowedNavs(preset.navs);
  };

  const handleToggleNav = (navHref: string) => {
    // If currently has wildcard, expand to all or clear
    if (formAllowedNavs.includes("*")) {
      const allExceptThis = ALL_MODULES.map((m) => m.id).filter((id) => id !== navHref);
      setFormAllowedNavs(allExceptThis);
      return;
    }

    if (formAllowedNavs.includes(navHref)) {
      setFormAllowedNavs(formAllowedNavs.filter((n) => n !== navHref));
    } else {
      setFormAllowedNavs([...formAllowedNavs, navHref]);
    }
  };

  const handleSelectAllNavs = () => {
    setFormAllowedNavs(["*"]);
  };

  const handleClearAllNavs = () => {
    setFormAllowedNavs(["/admin/dashboard"]);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) return;

    setIsSaving(true);
    const cleanEmail = formEmail.trim().toLowerCase();

    let updatedUsers: AdminUser[];
    if (editingId) {
      updatedUsers = users.map((u) => {
        if (u.id === editingId) {
          return {
            ...u,
            name: formName.trim(),
            email: cleanEmail,
            password: formPassword.trim() || "Password123!",
            role: formRole,
            allowedNavs: formAllowedNavs,
          };
        }
        return u;
      });
    } else {
      const newUser: AdminUser = {
        id: `usr-${Date.now()}`,
        name: formName.trim(),
        email: cleanEmail,
        password: formPassword.trim() || "Password123!",
        role: formRole,
        allowedNavs: formAllowedNavs,
        isActive: true,
        createdAt: Date.now(),
      };
      updatedUsers = [...users, newUser];
    }

    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "adminUsers",
          data: updatedUsers,
          reason: editingId
            ? `Updated administrator permissions: ${formName}`
            : `Provisioned new staff account: ${formName} (${formRole})`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setUsers(
          Array.isArray(data.config.adminUsers)
            ? data.config.adminUsers
            : Object.values(data.config.adminUsers || {})
        );
        setModalOpen(false);
        setSaveSuccess(
          editingId
            ? `Administrator account for ${formName} successfully updated.`
            : `New administrator account created for ${formName}.`
        );
        setTimeout(() => setSaveSuccess(null), 3500);
      } else {
        modalAlert(data.error || "Failed to update administrator accounts.", "Save Error", "error");
      }
    } catch (err: any) {
      modalAlert("Network error: " + err.message, "Network Error", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (user: AdminUser) => {
    if (user.email === "softtech.admin.st@gamil.com" || user.email === "softtech.admin.st@gmail.com") {
      modalAlert("The Main Administrator account cannot be revoked.", "Protected Account", "warning");
      return;
    }

    const updated = users.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u));
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "adminUsers",
          data: updated,
          reason: `Changed access status for ${user.name} to ${!user.isActive ? "ACTIVE" : "REVOKED"}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers(
          Array.isArray(data.config.adminUsers)
            ? data.config.adminUsers
            : Object.values(data.config.adminUsers || {})
        );
      }
    } catch (e: any) {
      modalAlert(e.message || "Failed to toggle status.", "Status Error", "error");
    }
  };

  const handleDeleteUser = async (user: AdminUser) => {
    if (user.email === "softtech.admin.st@gamil.com" || user.email === "softtech.admin.st@gmail.com") {
      modalAlert("The Main Administrator account cannot be deleted.", "Protected Account", "warning");
      return;
    }

    const ok = await modalConfirm(
      `Are you sure you want to delete administrator account ${user.name}?`,
      "Delete Administrator",
      "warning"
    );
    if (!ok) {
      return;
    }

    const updated = users.filter((u) => u.id !== user.id);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "adminUsers",
          data: updated,
          reason: `Deleted administrator account ${user.name}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers(
          Array.isArray(data.config.adminUsers)
            ? data.config.adminUsers
            : Object.values(data.config.adminUsers || {})
        );
        setSaveSuccess(`Deleted administrator ${user.name}.`);
        setTimeout(() => setSaveSuccess(null), 3000);
      }
    } catch (e: any) {
      modalAlert(e.message || "Failed to delete user.", "Delete Error", "error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-slate-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="ww-category-badge flex items-center gap-1.5">
            <UserCog className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>STAFF &amp; PERMISSION ARCHITECTURE</span>
          </div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">
            Multi-Member Admin &amp; Role Access Control
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Provision staff accounts with targeted access (Question Management, Event Start/Stop,
            Proctoring, Notifications, etc.). Non-super members see only their assigned modules.
          </p>
        </div>

        <Button variant="gold" size="sm" onClick={handleOpenAdd} className="font-bold">
          <Plus className="w-4 h-4 mr-1.5" /> Add New Staff Member
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2.5 font-sans">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Main Admin Highlight Banner */}
      <div className="p-4 rounded-xl bg-[#121520] border border-[#ffd700]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#ffd700]/20 border border-[#ffd700]/50 flex items-center justify-center text-[#ffd700] shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-cinzel font-bold text-sm text-[#ffd700]">
                Main Administrator Authority
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-[#ffd700]/20 text-[#ffd700] border border-[#ffd700]/50 font-bold">
                ROOT SUPER ADMIN
              </span>
            </div>
            <div className="text-xs text-slate-300 font-mono mt-0.5">
              Login ID: <strong className="text-white">softtech.admin.st@gmail.com</strong> | Password: <span className="text-amber-300">Password123!</span>
            </div>
          </div>
        </div>
        <div className="text-xs text-slate-400">
          Unrestricted access across all 26 modules &amp; user management.
        </div>
      </div>

      {/* Admin Users Table */}
      <div className="rounded-xl border border-[#c5a059]/30 bg-[#0c0e15] overflow-hidden shadow-2xl">
        <div className="p-3.5 border-b border-[#c5a059]/20 flex items-center justify-between">
          <span className="text-xs font-cinzel font-bold text-[#ffd700] tracking-wider">
            CONFIGURED ADMINISTRATOR ACCOUNTS ({users.length})
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            All accounts sync server-authoritatively via Cloud Firestore
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#121520] text-[#c5a059] uppercase tracking-wider font-semibold border-b border-[#c5a059]/20">
              <tr>
                <th className="p-3.5">Administrator</th>
                <th className="p-3.5">Email / Login ID</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Assigned Panels</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c5a059]/10 text-slate-200">
              {users.map((u) => {
                const isMain =
                  u.email === "softtech.admin.st@gamil.com" ||
                  u.email === "softtech.admin.st@gmail.com";
                const isAll =
                  u.allowedNavs?.includes("*") ||
                  u.role === "Super Admin" ||
                  isMain;
                const navCount = isAll ? 26 : u.allowedNavs?.length || 1;

                return (
                  <tr key={u.id} className="hover:bg-[#151926]/60 transition-colors">
                    <td className="p-3.5 font-bold text-white flex items-center gap-2">
                      {isMain ? (
                        <Crown className="w-4 h-4 text-[#ffd700] shrink-0" />
                      ) : (
                        <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
                      )}
                      <div>
                        <div>{u.name}</div>
                        {u.password && (
                          <div className="text-[10px] text-slate-500 font-mono">
                            Pass: {u.password}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-[#ffd700]">{u.email}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                          isMain
                            ? "bg-[#ffd700]/20 text-[#ffd700] border border-[#ffd700]/40"
                            : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap max-w-xs">
                        {isAll ? (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                            All 26 Modules (Unrestricted)
                          </span>
                        ) : (
                          <>
                            <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-950/70 text-cyan-300 border border-cyan-700 font-mono font-bold">
                              {navCount} Modules
                            </span>
                            {u.allowedNavs?.slice(0, 3).map((nav) => {
                              const mod = ALL_MODULES.find((m) => m.id === nav);
                              return (
                                <span
                                  key={nav}
                                  className="px-1.5 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300 border border-slate-700 truncate max-w-[120px]"
                                >
                                  {mod?.label.replace(/^\d+\.\s*/, "") || nav}
                                </span>
                              );
                            })}
                            {u.allowedNavs && u.allowedNavs.length > 3 && (
                              <span className="text-[10px] text-slate-500">
                                +{u.allowedNavs.length - 3} more
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.isActive
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                        }`}
                      >
                        {u.isActive ? "ACTIVE" : "REVOKED"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="px-2.5 py-1 rounded bg-[#1e2333] text-[#ffd700] hover:bg-[#282e44] font-semibold text-[11px] border border-[#c5a059]/30 inline-flex items-center gap-1"
                      >
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                      {!isMain && (
                        <>
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 font-semibold text-[11px]"
                          >
                            {u.isActive ? "Revoke" : "Restore"}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u)}
                            className="px-2 py-1 rounded bg-rose-950/60 text-rose-300 hover:bg-rose-900/80 font-semibold text-[11px] border border-rose-800"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add / Edit User */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveUser}
            className="max-w-2xl w-full bg-[#0c0e15] border border-[#c5a059]/50 rounded-2xl p-6 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#c5a059]/30 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#ffd700]/20 border border-[#ffd700]/40 flex items-center justify-center text-[#ffd700]">
                  <UserCog className="w-4 h-4" />
                </div>
                <h3 className="text-base font-cinzel font-bold text-[#ffd700]">
                  {editingId ? "Edit Administrator Account" : "Provision New Staff Member"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
              <div>
                <label className="block text-[#e7ca7a] font-bold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Dr. S. Ramesh"
                  className="w-full px-3 py-2 rounded-lg bg-[#06070a] border border-[#c5a059]/40 text-white focus:outline-none focus:border-[#ffd700]"
                />
              </div>

              <div>
                <label className="block text-[#e7ca7a] font-bold mb-1">Email / Login ID *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="e.g. question.lead@anjac.ac.in"
                  className="w-full px-3 py-2 rounded-lg bg-[#06070a] border border-[#c5a059]/40 text-white focus:outline-none focus:border-[#ffd700]"
                />
              </div>

              <div>
                <label className="block text-[#e7ca7a] font-bold mb-1">
                  Staff Password (Default: Password123!) *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="w-full px-3 py-2 pr-9 rounded-lg bg-[#06070a] border border-[#c5a059]/40 text-white font-mono focus:outline-none focus:border-[#ffd700]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[#e7ca7a] font-bold mb-1">Staff Role Title *</label>
                <input
                  type="text"
                  required
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  placeholder="e.g. Question Manager"
                  className="w-full px-3 py-2 rounded-lg bg-[#06070a] border border-[#c5a059]/40 text-white focus:outline-none focus:border-[#ffd700]"
                />
              </div>
            </div>

            {/* 1-Click Role Presets */}
            <div className="space-y-2">
              <label className="block text-xs font-cinzel font-bold text-[#ffd700]">
                QUICK ROLE &amp; PERMISSION TEMPLATES
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(ROLE_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handlePresetSelect(key)}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                      formRole === preset.role
                        ? "bg-[#c5a059]/25 border-[#ffd700] text-[#ffd700] font-bold shadow-[0_0_10px_rgba(255,215,0,0.2)]"
                        : "bg-[#06070a] border-slate-800 text-slate-300 hover:border-[#c5a059]/50"
                    }`}
                  >
                    <div className="font-bold truncate">{preset.role}</div>
                    <div className="text-[10px] text-slate-400 mt-1 truncate">{preset.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Granular Module Checkboxes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-cinzel font-bold text-[#ffd700]">
                  SELECT ACCESSIBLE MODULES ({formAllowedNavs.includes("*") ? "All 26" : formAllowedNavs.length} Selected)
                </label>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={handleSelectAllNavs}
                    className="text-[11px] text-[#ffd700] hover:underline font-mono"
                  >
                    Select All (Super Admin)
                  </button>
                  <span className="text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={handleClearAllNavs}
                    className="text-[11px] text-rose-400 hover:underline font-mono"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-2 rounded-xl bg-[#06070a] border border-[#c5a059]/30">
                {ALL_MODULES.map((mod) => {
                  const isChecked =
                    formAllowedNavs.includes("*") || formAllowedNavs.includes(mod.id);
                  return (
                    <label
                      key={mod.id}
                      className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer text-xs transition-colors ${
                        isChecked
                          ? "bg-[#c5a059]/15 border-[#ffd700]/50 text-white"
                          : "bg-transparent border-slate-800/80 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleNav(mod.id)}
                        className="rounded border-slate-700 text-[#ffd700] focus:ring-[#ffd700]"
                      />
                      <span className="truncate">{mod.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-[#c5a059]/30">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalOpen(false)}
                className="border-slate-700 text-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                size="sm"
                className="bg-[#ffd700] hover:bg-[#e6c200] text-black font-bold"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> Saving...
                  </>
                ) : editingId ? (
                  "Update Administrator"
                ) : (
                  "Create Staff Account"
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
