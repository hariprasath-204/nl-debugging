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
  Menu,
  ToggleLeft,
  Activity,
  History,
  UserCog,
  Settings,
  LogOut,
  ClipboardCopy,
  EyeOff,
  FileCode2,
  Cloud,
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [searchMenu, setSearchMenu] = useState<string>("");

  useEffect(() => {
    if (pathname === "/admin/login") {
      setIsAuthorized(true);
      return;
    }
    const auth = sessionStorage.getItem("codathan_admin_auth");
    if (!auth) {
      router.push("/admin/login");
    } else {
      setIsAuthorized(true);
    }
  }, [pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!isAuthorized) {
    return null;
  }

  // 28 Complete Working Administrative Menus Categorized
  const menuCategories = [
    {
      category: "Event & Schedule",
      items: [
        { label: "1. Overview", href: "/admin/dashboard", icon: LayoutDashboard },
        { label: "2. Event Management", href: "/admin/event", icon: Calendar },
        { label: "3. Event Schedule", href: "/admin/schedule", icon: Clock },
        { label: "4. General Settings", href: "/admin/general-settings", icon: Settings },
      ],
    },
    {
      category: "Teams & Identity",
      items: [
        { label: "5. Registration Settings", href: "/admin/registration-settings", icon: ClipboardList },
        { label: "6. Team Configuration", href: "/admin/team-config", icon: Users },
        { label: "7. Participant Management", href: "/admin/registrations", icon: UserCheck },
        { label: "8. Face Recognition Settings", href: "/admin/face-recognition", icon: Camera },
      ],
    },
    {
      category: "Examination & Evaluation",
      items: [
        { label: "9. Examination Management", href: "/admin/examination-settings", icon: FileCode },
        { label: "10. Round Setting", href: "/admin/rounds", icon: Layers },
        { label: "11. Question Setting", href: "/admin/questions", icon: HelpCircle },
        { label: "12. Timer & Duration Settings", href: "/admin/timer-settings", icon: Clock },
        { label: "13. Submission Management", href: "/admin/submissions", icon: FileCheck2 },
        { label: "14. Evaluation Management", href: "/admin/evaluation-management", icon: CheckSquare },
        { label: "15. Leaderboard Management", href: "/admin/leaderboard", icon: Trophy },
        { label: "16. Test Case & Code Results", href: "/admin/testcase-results", icon: FileCode2 },
      ],
    },
    {
      category: "Proctoring & Integrity",
      items: [
        { label: "17. Copy-Paste Logs", href: "/admin/copy-paste", icon: ClipboardCopy },
        { label: "18. Tab Switching Monitor", href: "/admin/tab-switching", icon: EyeOff },
        { label: "19. Session & Device Locks", href: "/admin/sessions", icon: Laptop },
      ],
    },
    {
      category: "Engine & Hardware",
      items: [
        { label: "20. OnlineCompiler.io Usage", href: "/admin/compiler-management", icon: Cpu },
        { label: "21. Cloudinary Storage Settings", href: "/admin/cloudinary-storage", icon: Cloud },
        { label: "22. Execution Queue", href: "/admin/execution-queue", icon: Layers },
        { label: "23. API Key Management", href: "/admin/api-keys", icon: Key },
      ],
    },
    {
      category: "Platform Control & Logs",
      items: [
        { label: "24. Notification Broadcast", href: "/admin/notifications", icon: Bell },
        { label: "25. Website Menu Control", href: "/admin/menu-management", icon: Menu },
        { label: "26. Feature Switches", href: "/admin/feature-management", icon: ToggleLeft },
        { label: "27. Activity Audit Logs", href: "/admin/activity-logs", icon: History },
        { label: "28. Admin User Management", href: "/admin/admin-users", icon: UserCog },
      ],
    },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("codathan_admin_auth");
    router.push("/admin/login");
  };

  return (
    <div className="fixed inset-0 flex flex-row h-screen w-screen bg-[#06070a] overflow-hidden select-none">
      {/* 28-Menu Left Sidebar with its OWN independent scrollbar */}
      <aside className="w-72 bg-[#0c0e15] border-r border-[#c5a059]/30 p-3 shrink-0 flex flex-col justify-between h-full overflow-y-auto">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-2 py-1.5 border-b border-[#c5a059]/30 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#c5a059]/20 border border-[#ffd700]/40 text-[#ffd700] flex items-center justify-center font-bold">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <span className="font-cinzel font-bold text-xs text-[#ffd700] block tracking-wider">
                ADMIN CONTROL CENTER
              </span>
              <span className="text-[10px] text-[#e7ca7a] font-mono block">28 Working Modules</span>
            </div>
          </div>

          {/* Quick Menu Filter */}
          <div className="px-1 shrink-0">
            <input
              type="text"
              value={searchMenu}
              onChange={(e) => setSearchMenu(e.target.value)}
              placeholder="Search 28 menu modules..."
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
                          className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            isActive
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
        <div className="pt-4 mt-6 border-t border-[#c5a059]/20 shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Exit Admin Center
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
