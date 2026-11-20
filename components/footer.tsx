"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { GeneralSettings } from "@/types";
import { MapPin, Mail, Phone } from "lucide-react";

const defaultFooterDecrees = [
  "Exactly 3 members per team",
  "Strict 1 PC / Laptop per team",
  "120-minute server countdown",
  "Biometric face verification",
  "Leader-only final submission",
];

export function Footer() {
  const pathname = usePathname();
  const [general, setGeneral] = useState<GeneralSettings | null>(null);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config?.general) {
          setGeneral(data.config.general);
        }
      })
      .catch(() => {});
  }, []);

  // Hide footer completely on editor/exam coding pages and admin dashboard
  if (!pathname || pathname.startsWith("/exam") || pathname.startsWith("/admin")) {
    return null;
  }

  const decrees =
    general?.footerDecrees && general.footerDecrees.length > 0
      ? general.footerDecrees
      : defaultFooterDecrees;

  return (
    <footer
      style={{
        background: "linear-gradient(180deg, #090c1a 0%, #05060d 100%)",
        borderTop: "1px solid rgba(212, 175, 55, 0.35)",
        marginTop: 0,
        width: "100%",
        position: "relative",
        zIndex: 20,
        boxShadow: "0 -10px 40px rgba(0, 0, 0, 0.8)",
      }}
      className="text-slate-400 py-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand & Institution */}
        <div className="space-y-4 md:col-span-2">
          <div className="relative h-12 w-48">
            <Image
              src="/hp-assets/codathon-gold-logo.png"
              alt={general?.eventName || "CODATHAN 2K27"}
              fill
              sizes="200px"
              className="object-contain drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]"
            />
          </div>
          <p className="font-cinzel text-sm text-[#e7ca7a] font-bold tracking-wider">
            {general?.institutionName || siteConfig.institution}
          </p>
          <p className="text-xs text-slate-400 font-sans">
            {general?.departmentName
              ? `${general.departmentName} • Autonomous College with Excellence`
              : "Department of Computer Applications (UG & PG) • Autonomous College with Excellence"}
          </p>
          <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-1">
            <MapPin className="w-3.5 h-3.5 text-[#ffd700] shrink-0" />
            {general?.location || siteConfig.location}
          </p>
        </div>

        {/* Competition Decrees */}
        <div>
          <h4 className="font-cinzel text-xs font-bold text-[#ffd700] mb-3 tracking-widest uppercase border-b border-[#c5a059]/30 pb-1 inline-block">
            Competition Decrees
          </h4>
          <ul className="text-xs space-y-2 text-slate-300 font-sans">
            {decrees.map((item, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <span className="text-[#ffd700]">✦</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Support & Contacts */}
        <div>
          <h4 className="font-cinzel text-xs font-bold text-[#ffd700] mb-3 tracking-widest uppercase border-b border-[#c5a059]/30 pb-1 inline-block">
            Ministry of Contest
          </h4>
          <div className="text-xs space-y-2 text-slate-300 font-sans">
            <p className="text-slate-200 font-medium">
              Convener: {general?.convenorName || siteConfig.contact.convenor}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#ffd700] shrink-0" />
              <span>{general?.contactEmail || siteConfig.contact.email}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#ffd700] shrink-0" />
              <span>
                {general?.contactPhone || siteConfig.contact.studentCoordinators[0].phone}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-[#c5a059]/20 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
        <p className="font-sans">
          {general?.footerText ||
            "© 2027 Department of Computer Applications, ANJAC. All rights reserved."}
        </p>
        <div className="flex items-center gap-4 font-cinzel font-semibold tracking-wider text-[#e7ca7a]">
          <Link href="/login" className="hover:text-[#ffd700] transition-colors">
            TEAM LOGIN
          </Link>
          <span>•</span>
          <Link href="/register" className="hover:text-[#ffd700] transition-colors">
            REGISTRATION
          </Link>
          <span>•</span>
          <Link href="/admin/login" className="hover:text-[#ffd700] transition-colors">
            ADMIN PORTAL
          </Link>
        </div>
      </div>
    </footer>
  );
}
