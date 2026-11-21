"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { WebsiteMenuItem } from "@/types";

export function Navbar() {
  const pathname = usePathname();
  const isExam = pathname?.startsWith("/exam");
  const isAdmin = pathname?.startsWith("/admin");

  const [menuItems, setMenuItems] = useState<WebsiteMenuItem[]>([]);
  const [general, setGeneral] = useState<any>(null);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(true);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          if (data.config.features?.maintenanceMode) {
            setIsMaintenance(true);
          } else {
            setIsMaintenance(false);
          }

          if (
            data.config.features?.registration === false ||
            data.config.event?.status === "registration_closed"
          ) {
            setIsRegistrationOpen(false);
          } else {
            setIsRegistrationOpen(true);
          }

          if (data.config.general) {
            setGeneral(data.config.general);
          }
          if (data.config.menus) {
            // Hide Verification and Admin Portal from public navigation (candidates go to verification automatically after login)
            const visible = data.config.menus.filter(
              (m: WebsiteMenuItem) =>
                m.enabled &&
                m.href !== "/verify" &&
                !m.href.startsWith("/admin")
            );
            if (visible.length > 0) {
              setMenuItems(
                visible.map((m: WebsiteMenuItem) => ({
                  ...m,
                  label: m.label.toUpperCase(),
                }))
              );
            }
          }
        }
      })
      .catch(() => { });
  }, []);

  if (isExam || isAdmin) {
    return null;
  }

  return (
    <>
      {/* Owl Post Marquee Banner */}
      {(general?.departmentName || general?.eventName) && (
        <div className="w-full bg-gradient-to-r from-[#0d101d] via-[#161b2e] to-[#0d101d] border-b border-[#c5a059]/30 py-1.5 px-4 flex items-center gap-3 overflow-hidden text-xs relative z-50">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-[#ffd700]/50 bg-[#c5a059]/15 text-[#ffd700] font-cinzel font-bold tracking-wider shrink-0 text-[11px] shadow-[0_0_10px_rgba(255,215,0,0.25)]">
            <span>🦉</span>
            <span>OWL POST</span>
          </div>
          <div className="owl-ticker-wrap flex-1 overflow-hidden">
            <div className="owl-ticker-track flex items-center gap-12 font-cinzel text-[#ffd700] text-[11px] font-semibold tracking-wider whitespace-nowrap">
              {general?.departmentName && (
                <span>
                  {general.departmentName.toUpperCase()}
                  {general?.institutionName ? ` • ${general.institutionName.toUpperCase()}` : ""} ✦
                </span>
              )}
              {general?.eventName && (
                <span>
                  {general.eventName.toUpperCase()}
                  {general?.statTeamSize ? ` • ${general.statTeamSize}-MEMBER TEAMS` : ""}
                  {general?.statDuration ? ` • ${general.statDuration} MINUTES` : ""} ✦
                </span>
              )}
              {general?.departmentName && (
                <span>
                  {general.departmentName.toUpperCase()}
                  {general?.institutionName ? ` • ${general.institutionName.toUpperCase()}` : ""} ✦
                </span>
              )}
              {general?.eventName && (
                <span>
                  {general.eventName.toUpperCase()}
                  {general?.statTeamSize ? ` • ${general.statTeamSize}-MEMBER TEAMS` : ""}
                  {general?.statDuration ? ` • ${general.statDuration} MINUTES` : ""} ✦
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Navbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 49,
          background: "rgba(7, 9, 19, 0.96)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(212, 175, 55, 0.3)",
          width: "100%",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-4">
          {/* Brand Golden Wand Logo */}
          <Link href="/" className="flex items-center shrink-0">
            <div className="relative h-14 w-44 sm:w-52">
              <Image
                src="/hp-assets/codathon-gold-logo.png"
                alt="NL- CODATHAN 2k26"
                fill
                priority
                sizes="220px"
                className="object-contain drop-shadow-[0_0_16px_rgba(255,215,0,0.75)] drop-shadow-[0_0_30px_rgba(212,175,55,0.5)]"
              />
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
            {menuItems.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.id || link.href}
                  href={link.href}
                  className={`font-cinzel text-[13.5px] font-bold tracking-wider relative flex flex-col items-center py-2 px-1 transition-all duration-200 ${isActive
                    ? "text-[#ffd700] drop-shadow-[0_0_12px_rgba(255,215,0,0.75)]"
                    : "text-slate-300 hover:text-[#ffd700] hover:drop-shadow-[0_0_10px_rgba(255,215,0,0.4)]"
                    }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-gradient-to-r from-transparent via-[#ffd700] to-transparent shadow-[0_0_8px_#ffd700]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Badge / Button */}
          <div className="hidden sm:flex items-center gap-3">
            {isMaintenance ? (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-rose-950/80 border border-rose-600/70 text-rose-300 font-cinzel text-xs font-bold shadow-[0_0_15px_rgba(225,29,72,0.3)] animate-pulse">
                <span>🔒</span>
                <span>MAINTENANCE ACTIVE</span>
              </div>
            ) : !isRegistrationOpen ? (
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#121520] border border-[#c5a059]/40 text-[#c5a059] font-cinzel text-xs font-bold select-none">
                <span>🔒</span>
                <span>REGISTRATION CLOSED</span>
              </div>
            ) : (
              <Link
                href="/register"
                className="btn-ww-primary !py-2.5 !px-5 !text-xs !tracking-wider rounded shadow-[0_0_20px_rgba(197,160,89,0.4)]"
              >
                <span>⚡</span>
                <span>ENROL TEAM</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex lg:hidden items-center gap-2">
            {isMaintenance ? (
              <span className="px-2 py-1 rounded bg-rose-950/80 border border-rose-600/70 text-rose-300 font-cinzel text-[10px] font-bold">
                🔒 LOCKED
              </span>
            ) : !isRegistrationOpen ? (
              <span className="px-2 py-1 rounded bg-[#121520] border border-[#c5a059]/40 text-[#c5a059] font-cinzel text-[10px] font-bold">
                🔒 CLOSED
              </span>
            ) : (
              <Link
                href="/register"
                className="btn-ww-primary !py-2 !px-3 !text-[11px] rounded"
              >
                ENROL
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded border border-[#ffd700]/50 bg-[#ffd700]/10 text-[#ffd700] text-lg hover:bg-[#ffd700]/20 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Flyout Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#c5a059]/30 bg-[#070913]/98 backdrop-blur-xl px-4 py-4 space-y-2">
            {menuItems.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.id || link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded font-cinzel text-sm font-bold tracking-wider transition-all ${isActive
                    ? "bg-[#c5a059]/20 text-[#ffd700] border-l-4 border-[#ffd700]"
                    : "text-slate-300 hover:text-[#ffd700] hover:bg-slate-800/40"
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>
    </>
  );
}
