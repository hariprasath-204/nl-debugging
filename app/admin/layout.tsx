"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  ClipboardList,
  Users,
  UserCheck,
  Camera,
  FileCode,
  HelpCircle,
  Cpu,
  Key,
  Layers,
  FileCheck2,
  Sparkles,
  Laptop,
  Trophy,
  Bell,
  History,
  UserCog,
  Settings,
  LogOut,
  ClipboardCopy,
  EyeOff,
  FileCode2,
  Code2,
  Cloud,
  Sliders,
  Shield,
  ShieldCheck,
  Crown,
  AlertTriangle,
} from "lucide-react";

interface CurrentAdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  allowedNavs?: string[];
  isMainAdmin?: boolean;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<CurrentAdminUser | null>(null);

  // Global 00:00 Event Conclusion & 1-Minute Grace Period State
  const [globalZeroExpired, setGlobalZeroExpired] = useState<boolean>(false);
  const [globalShowModal, setGlobalShowModal] = useState<boolean>(false);
  const [globalGraceSec, setGlobalGraceSec] = useState<number | null>(null);
  const [isConcludingGlobal, setIsConcludingGlobal] = useState<boolean>(false);
  const promptedDeadlineRef = React.useRef<number | null>(null);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setIsAuthorized(true);
      return;
    }
    const auth = sessionStorage.getItem("debugging_admin_auth");
    if (!auth) {
      router.push("/admin/login");
      return;
    }

    // Load admin user profile
    const userStr =
      sessionStorage.getItem("debugging_admin_user") ||
      localStorage.getItem("debugging_admin_user");
    if (userStr) {
      try {
        const parsed: CurrentAdminUser = JSON.parse(userStr);
        setCurrentUser(parsed);

        // RBAC Route Protection:
        // Super Admin / Main Admin has access to all routes ("*")
        const isSuperAdmin =
          parsed.isMainAdmin ||
          parsed.role === "Super Admin" ||
          parsed.allowedNavs?.includes("*");

        if (!isSuperAdmin) {
          const allowed = parsed.allowedNavs || ["/admin/dashboard"];
          // Always allow dashboard and login
          const isAllowed =
            pathname === "/admin/dashboard" ||
            pathname === "/admin/login" ||
            allowed.some((nav) => pathname === nav || pathname.startsWith(nav + "/"));

          if (!isAllowed) {
            // Redirect to their first allowed menu or dashboard
            const fallback =
              allowed.find((n) => n !== "*") || "/admin/dashboard";
            router.replace(fallback);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to parse admin profile:", err);
      }
    }

    setIsAuthorized(true);
  }, [pathname, router]);

  // Global polling for 00:00 countdown expiry and 1-Minute Grace Period across all admin pages
  useEffect(() => {
    if (!isAuthorized || pathname === "/admin/login") return;

    const checkGlobalStatus = async () => {
      try {
        const res = await fetch("/api/exam/status", { cache: "no-store" });
        const data = await res.json();
        if (!data.success) return;

        if (data.isLive && (data.isExpired || data.remainingSeconds === 0)) {
          setGlobalZeroExpired(true);
          setGlobalGraceSec(null);
          if (promptedDeadlineRef.current !== data.deadlineAt) {
            promptedDeadlineRef.current = data.deadlineAt || 1;
            setGlobalShowModal(true);
          }
        } else if (data.isEnded && typeof data.graceSecondsRemaining === "number" && data.graceSecondsRemaining > 0) {
          setGlobalZeroExpired(false);
          setGlobalShowModal(false);
          setGlobalGraceSec(data.graceSecondsRemaining);
        } else {
          setGlobalZeroExpired(false);
          setGlobalShowModal(false);
          if (!data.isEnded || (data.graceSecondsRemaining ?? 0) <= 0) {
            setGlobalGraceSec(null);
          }
        }
      } catch (_) {}
    };

    checkGlobalStatus();
    const interval = setInterval(checkGlobalStatus, 3000);
    return () => clearInterval(interval);
  }, [isAuthorized, pathname]);

  // Smooth 1s tick for global grace countdown
  useEffect(() => {
    if (globalGraceSec === null || globalGraceSec <= 0) return;
    const t = setInterval(() => {
      setGlobalGraceSec((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [globalGraceSec]);

  const handleGlobalConclude = async () => {
    setIsConcludingGlobal(true);
    try {
      const cfgRes = await fetch("/api/config", { cache: "no-store" });
      const cfgData = await cfgRes.json();
      const currentEvent = cfgData?.config?.event || {};
      const nowIso = new Date().toISOString();
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "event",
          data: {
            ...currentEvent,
            status: "ended",
            eventEndAt: nowIso,
            examEndAt: nowIso,
          },
          reason: "Admin confirmed 00:00 conclusion with 1-minute grace period",
        }),
      });
      const result = await res.json();
      if (result.success) {
        setGlobalZeroExpired(false);
        setGlobalShowModal(false);
        setGlobalGraceSec(60);
      }
    } catch (_) {} finally {
      setIsConcludingGlobal(false);
    }
  };

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!isAuthorized) {
    return null;
  }

  // 26 Complete Working Administrative Menus Categorized
  const allMenuCategories = [
    {
      category: "Event & Setup",
      items: [
        { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
        { label: "Event Management", href: "/admin/event", icon: Calendar },
        { label: "General Settings", href: "/admin/general-settings", icon: Settings },
      ],
    },
    {
      category: "Teams & Identity",
      items: [
        { label: "Team Configuration", href: "/admin/team-config", icon: Users },
        { label: "Add Participant", href: "/admin/registrations", icon: UserCheck },
      ],
    },
    {
      category: "Examination & Evaluation",
      items: [
        { label: "Language Settings", href: "/admin/languages", icon: Code2 },
        { label: "Round Setting", href: "/admin/rounds", icon: Layers },
        { label: "Question Setting", href: "/admin/questions", icon: HelpCircle },
        { label: "Timer & Duration Settings", href: "/admin/timer-settings", icon: Clock },
        { label: "Submission Management", href: "/admin/submissions", icon: FileCheck2 },
        { label: "Leaderboard Management", href: "/admin/leaderboard", icon: Trophy },
        { label: "Test Case & Code Results", href: "/admin/testcase-results", icon: FileCode2 },
      ],
    },
    {
      category: "Proctoring & Integrity",
      items: [
        { label: "Copy-Paste Logs", href: "/admin/copy-paste", icon: ClipboardCopy },
        { label: "Tab Switching Monitor", href: "/admin/tab-switching", icon: EyeOff },
        { label: "Session & Device Locks", href: "/admin/sessions", icon: Laptop },
      ],
    },
    {
      category: "Engine & Hardware",
      items: [
        { label: "Execution Queue", href: "/admin/execution-queue", icon: Layers },
        { label: "API Key Management", href: "/admin/api-keys", icon: Key },
      ],
    },
    {
      category: "Platform Control & Logs",
      items: [
        { label: "Notification Broadcast", href: "/admin/notifications", icon: Bell },
        { label: "Activity Audit Logs", href: "/admin/activity-logs", icon: History },
      ],
    },
  ];

  // RBAC Menu Filtering:
  // If Super Admin or Main Admin -> view all 26 modules.
  // Otherwise -> filter items strictly matching allowedNavs. Overview is always allowed.
  const isSuperAdmin =
    !currentUser ||
    currentUser.isMainAdmin ||
    currentUser.role === "Super Admin" ||
    currentUser.allowedNavs?.includes("*");

  const allowedNavSet = new Set(currentUser?.allowedNavs || ["/admin/dashboard"]);

  const menuCategories = allMenuCategories
    .map((group) => {
      const allowedItems = group.items.filter((item) => {
        if (isSuperAdmin) return true;
        if (item.href === "/admin/dashboard") return true;
        return allowedNavSet.has(item.href);
      });
      return {
        ...group,
        items: allowedItems,
      };
    })
    .filter((group) => group.items.length > 0);

  const handleLogout = () => {
    sessionStorage.removeItem("debugging_admin_auth");
    sessionStorage.removeItem("debugging_admin_user");
    localStorage.removeItem("debugging_admin_user");
    router.push("/admin/login");
  };

  return (
    <div className="fixed inset-0 flex flex-row h-screen w-screen bg-transparent overflow-hidden select-none">
      {/* Dynamic Left Sidebar with RBAC Filtering */}
      <aside className="w-72 bg-[#0c0e15]/90 backdrop-blur-xl border-r border-[#c5a059]/30 p-3 shrink-0 flex flex-col justify-between h-full overflow-y-auto z-10">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-2 py-1.5 border-b border-[#c5a059]/30 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#c5a059]/20 border border-[#ffd700]/40 text-[#ffd700] flex items-center justify-center font-bold">
              {isSuperAdmin ? (
                <Crown className="w-4 h-4 text-[#ffd700]" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-cinzel font-bold text-xs text-[#ffd700] block tracking-wider truncate">
                {isSuperAdmin ? "ADMIN CONTROL CENTER" : "STAFF CONTROL PORTAL"}
              </span>
            </div>
          </div>

          {/* Navigation Categories */}
          <div className="space-y-4">
            {menuCategories.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <span className="px-2 text-[10px] font-cinzel font-bold text-[#c5a059] uppercase tracking-widest block">
                  {group.category}
                </span>
                <nav className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${isActive
                          ? "bg-[#c5a059]/25 text-[#ffd700] border border-[#ffd700]/50 shadow-[0_0_10px_rgba(255,215,0,0.2)] font-semibold"
                          : "text-slate-400 hover:text-[#ffd700] hover:bg-[#c5a059]/10"
                          }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0 text-[#ffd700]" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Logout */}
        <div className="pt-4 mt-6 border-t border-[#c5a059]/20 shrink-0 space-y-2">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out Portal
          </button>
        </div>
      </aside>

      {/* Main Workspace with its OWN independent right-side scrollbar */}
      <main className="flex-1 h-full overflow-y-auto p-6 md:p-8 bg-[#06070a]/70 backdrop-blur-sm z-10">
        {pathname !== "/admin/event" && globalZeroExpired && (
          <div className="mb-6 p-4 rounded-xl bg-rose-950/85 border-2 border-rose-500/80 text-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_0_25px_rgba(244,63,94,0.35)] animate-pulse">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <p className="font-cinzel font-bold text-sm text-rose-200 uppercase tracking-wider">
                  Event Countdown Reached 00:00 — Confirmation Required
                </p>
                <p className="text-xs text-rose-300 font-sans">
                  Participant terminals are awaiting confirmation to start the 1-minute grace period and conclude.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isConcludingGlobal}
              onClick={() => setGlobalShowModal(true)}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-cinzel font-bold text-xs tracking-wider shrink-0 transition-colors"
            >
              Yes — Give 1 Min Grace &amp; Conclude
            </button>
          </div>
        )}

        {pathname !== "/admin/event" && globalGraceSec !== null && globalGraceSec > 0 && (
          <div className="mb-6 p-4 rounded-xl bg-amber-950/85 border-2 border-amber-500/70 text-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_0_25px_rgba(245,158,11,0.25)]">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400 animate-spin shrink-0" />
              <div>
                <p className="font-cinzel font-bold text-sm text-amber-300 uppercase tracking-wider">
                  1-Minute Grace Period Active
                </p>
                <p className="text-xs text-amber-200 font-sans">
                  Participants are completing final edits before automatic submission &amp; conclusion.
                </p>
              </div>
            </div>
            <div className="px-4 py-2 rounded-lg bg-[#0c0e15] border border-amber-500/50 font-mono text-lg font-extrabold text-amber-300 shrink-0">
              00:{String(globalGraceSec).padStart(2, "0")}
            </div>
          </div>
        )}

        {pathname !== "/admin/event" && globalShowModal && globalZeroExpired && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="max-w-md w-full rounded-2xl bg-[#0c1020] border-2 border-rose-500/70 p-6 shadow-[0_0_50px_rgba(244,63,94,0.35)] space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/60 flex items-center justify-center mx-auto text-rose-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-cinzel text-lg font-bold text-[#ffd700] tracking-wider uppercase">
                Event Countdown Reached 00:00
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
                The synchronized event timer has reached <strong className="font-mono text-rose-300">00:00:00</strong>. Confirm below to grant all active participants a <strong className="text-amber-300">1-minute grace period</strong> before auto-submitting and concluding the event.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setGlobalShowModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-semibold transition-colors"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  disabled={isConcludingGlobal}
                  onClick={handleGlobalConclude}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold transition-colors"
                >
                  {isConcludingGlobal ? "Concluding..." : "Yes — Give 1 Min Grace & Conclude"}
                </button>
              </div>
            </div>
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
