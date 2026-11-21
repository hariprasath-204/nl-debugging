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
  CheckSquare,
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
  Cloud,
  Sliders,
  Shield,
  ShieldCheck,
  Crown,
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
  const [searchMenu, setSearchMenu] = useState<string>("");

  useEffect(() => {
    if (pathname === "/admin/login") {
      setIsAuthorized(true);
      return;
    }
    const auth = sessionStorage.getItem("codathan_admin_auth");
    if (!auth) {
      router.push("/admin/login");
      return;
    }

    // Load admin user profile
    const userStr =
      sessionStorage.getItem("codathan_admin_user") ||
      localStorage.getItem("codathan_admin_user");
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
        { label: "1. Overview", href: "/admin/dashboard", icon: LayoutDashboard },
        { label: "2. Event Management", href: "/admin/event", icon: Calendar },
        { label: "3. General Settings", href: "/admin/general-settings", icon: Settings },
      ],
    },
    {
      category: "Teams & Identity",
      items: [
        { label: "4. Registration Settings", href: "/admin/registration-settings", icon: ClipboardList },
        { label: "5. Team Configuration", href: "/admin/team-config", icon: Users },
        { label: "6. Participant Management", href: "/admin/registrations", icon: UserCheck },
        { label: "7. Face Recognition Settings", href: "/admin/face-recognition", icon: Camera },
      ],
    },
    {
      category: "Examination & Evaluation",
      items: [
        { label: "8. Examination Management", href: "/admin/examination-settings", icon: FileCode },
        { label: "9. Round Setting", href: "/admin/rounds", icon: Layers },
        { label: "10. Question Setting", href: "/admin/questions", icon: HelpCircle },
        { label: "11. Timer & Duration Settings", href: "/admin/timer-settings", icon: Clock },
        { label: "12. Submission Management", href: "/admin/submissions", icon: FileCheck2 },
        { label: "13. Evaluation Management", href: "/admin/evaluation-management", icon: CheckSquare },
        { label: "14. Leaderboard Management", href: "/admin/leaderboard", icon: Trophy },
        { label: "15. Test Case & Code Results", href: "/admin/testcase-results", icon: FileCode2 },
      ],
    },
    {
      category: "Proctoring & Integrity",
      items: [
        { label: "16. Copy-Paste Logs", href: "/admin/copy-paste", icon: ClipboardCopy },
        { label: "17. Tab Switching Monitor", href: "/admin/tab-switching", icon: EyeOff },
        { label: "18. Session & Device Locks", href: "/admin/sessions", icon: Laptop },
      ],
    },
    {
      category: "Engine & Hardware",
      items: [
        { label: "19. OnlineCompiler.io Usage", href: "/admin/compiler-management", icon: Cpu },
        { label: "20. Cloudinary Storage Settings", href: "/admin/cloudinary-storage", icon: Cloud },
        { label: "21. Execution Queue", href: "/admin/execution-queue", icon: Layers },
        { label: "22. API Key Management", href: "/admin/api-keys", icon: Key },
      ],
    },
    {
      category: "Platform Control & Logs",
      items: [
        { label: "23. Notification Broadcast", href: "/admin/notifications", icon: Bell },
        { label: "24. Website & Feature Control", href: "/admin/feature-management", icon: Sliders },
        { label: "25. Activity Audit Logs", href: "/admin/activity-logs", icon: History },
        { label: "26. Admin User Management", href: "/admin/admin-users", icon: UserCog },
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

  const totalVisibleModules = menuCategories.reduce(
    (acc, group) => acc + group.items.length,
    0
  );

  const handleLogout = () => {
    sessionStorage.removeItem("codathan_admin_auth");
    sessionStorage.removeItem("codathan_admin_user");
    localStorage.removeItem("codathan_admin_user");
    router.push("/admin/login");
  };

  return (
    <div className="fixed inset-0 flex flex-row h-screen w-screen bg-[#06070a] overflow-hidden select-none">
      {/* Dynamic Left Sidebar with RBAC Filtering */}
      <aside className="w-72 bg-[#0c0e15] border-r border-[#c5a059]/30 p-3 shrink-0 flex flex-col justify-between h-full overflow-y-auto">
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
              <span className="text-[10px] text-[#e7ca7a] font-mono block">
                {isSuperAdmin
                  ? "26 Working Modules (Full Access)"
                  : `${totalVisibleModules} Permitted Modules`}
              </span>
            </div>
          </div>

          {/* Current Staff User Card */}
          {currentUser && (
            <div className="px-2 py-2 rounded-lg bg-[#121520] border border-[#c5a059]/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate max-w-[150px]">
                  {currentUser.name}
                </span>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                    isSuperAdmin
                      ? "bg-[#ffd700]/20 text-[#ffd700] border border-[#ffd700]/40"
                      : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                  }`}
                >
                  {currentUser.role}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono truncate">
                {currentUser.email}
              </div>
            </div>
          )}

          {/* Quick Menu Filter */}
          <div className="px-1 shrink-0">
            <input
              type="text"
              value={searchMenu}
              onChange={(e) => setSearchMenu(e.target.value)}
              placeholder={`Search ${totalVisibleModules} modules...`}
              className="w-full bg-[#06070a] px-2.5 py-1.5 rounded-lg border border-[#c5a059]/30 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#ffd700]"
            />
          </div>

          {/* Navigation Categories */}
          <div className="space-y-4">
            {menuCategories.map((group, gIdx) => {
              const filteredItems = group.items.filter((item) =>
                item.label.toLowerCase().includes(searchMenu.toLowerCase())
              );
              if (filteredItems.length === 0) return null;

              return (
                <div key={gIdx} className="space-y-1">
                  <span className="px-2 text-[10px] font-cinzel font-bold text-[#c5a059] uppercase tracking-widest block">
                    {group.category}
                  </span>
                  <nav className="space-y-0.5">
                    {filteredItems.map((item) => {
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
              );
            })}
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
      <main className="flex-1 h-full overflow-y-auto p-6 md:p-8 bg-[#06070a]">
        {children}
      </main>
    </div>
  );
}
