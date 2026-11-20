"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { Printer, ArrowRight, Crown, Users, Sparkles, Check } from "lucide-react";

export default function ConfirmationPage() {
  const [teamData, setTeamData] = useState<any>(null);

  useEffect(() => {
    // 1. Check query parameter e.g. /register/confirmation?teamId=COD27-T01
    const params = new URLSearchParams(window.location.search);
    const qTeamId = params.get("teamId");

    if (qTeamId) {
      fetch(`/api/admin/registrations?teamId=${encodeURIComponent(qTeamId)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.team) {
            setTeamData(data.team);
            return;
          }
        })
        .catch(() => {});
    }

    // 2. Fallback to transient registration memory
    const raw = sessionStorage.getItem("codathan_reg_confirmation");
    if (raw) {
      try {
        setTeamData(JSON.parse(raw));
      } catch (e) {}
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full bg-[#06070a]">
      {/* Top Animation Characters & Announcement */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-8 text-center sm:text-left print:hidden">
        <div className="flex items-center gap-3">
          <div className="relative w-24 h-32 shrink-0 [animation:candleFloat_4s_ease-in-out_infinite]">
            <Image
              src="/hp-assets/harry-chibi.png"
              alt="Harry Potter"
              fill
              sizes="96px"
              className="object-contain drop-shadow-[0_0_20px_rgba(255,215,0,0.4)]"
            />
          </div>
          <div className="relative w-24 h-32 shrink-0 [animation:candleFloat_4s_ease-in-out_infinite_1.5s]">
            <Image
              src="/hp-assets/hermione-chibi.png"
              alt="Hermione Granger"
              fill
              sizes="96px"
              className="object-contain drop-shadow-[0_0_20px_rgba(255,215,0,0.4)]"
            />
          </div>
        </div>
        <div className="space-y-1">
          <div className="ww-category-badge">ENROLMENT SEALED</div>
          <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#ffd700]">
            Registration Decree Confirmed!
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-sans max-w-md">
            &quot;Your team is officially recorded in the Great Registry of NL- CODATHAN 2k26. Harry &amp; Hermione wish you clean compilations!&quot;
          </p>
        </div>
      </div>

      {/* Authentic Parchment Scroll Receipt */}
      <div className="parchment-scroll p-6 sm:p-10 shadow-2xl space-y-6 text-[#1a1612]">
        {/* Header with Round Hogwarts Crest */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-b-2 border-[#8c6d3b] pb-6 gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#8c6d3b] shrink-0 shadow-md">
              <Image
                src="/hp-assets/battle-of-hogwarts-crest.jpg"
                alt="Championship Crest"
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div>
              <span className="font-cinzel text-[11px] font-bold tracking-[2px] text-[#785e2b] uppercase block">
                Official Enrolment Decree
              </span>
              <h1 className="font-cinzel text-xl sm:text-2xl font-black text-[#1a1612] tracking-wider">
                {siteConfig.name}
              </h1>
              <p className="text-xs text-[#5c4623] font-sans">
                {siteConfig.institution} • {siteConfig.department}
              </p>
            </div>
          </div>

          <div className="text-center sm:text-right">
            <span className="text-[10px] font-cinzel font-bold text-[#785e2b] block uppercase tracking-wider">
              Assigned Squad ID
            </span>
            <span className="font-mono text-2xl font-black text-[#740001] tracking-wider">
              {teamData?.id || "COD27-T01"}
            </span>
          </div>
        </div>

        {/* Team Details Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-[#f0e4cc] border border-[#8c6d3b]/50 text-xs sm:text-sm">
          <div>
            <span className="text-[11px] font-cinzel font-bold text-[#785e2b] block">
              Squad Name
            </span>
            <span className="font-bold text-[#1a1612] text-base">
              {teamData?.teamName || "Binary Dynamos"}
            </span>
          </div>

          <div>
            <span className="text-[11px] font-cinzel font-bold text-[#785e2b] block">
              Enrolment Status
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[#740001]">
              <Sparkles className="w-3.5 h-3.5" />
              Verified &amp; Pending Examination Day Entry
            </span>
          </div>

          <div className="sm:col-span-2">
            <span className="text-[11px] font-cinzel font-bold text-[#785e2b] block">
              Representing Institution
            </span>
            <span className="font-medium text-[#2d2419]">
              {teamData?.collegeName || "Ayya Nadar Janaki Ammal College (Autonomous)"}
            </span>
          </div>
        </div>

        {/* Registered Members List */}
        <div className="space-y-3">
          <h3 className="font-cinzel text-xs font-bold text-[#1a1612] uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-[#785e2b]" /> Registered Triad Members (Exact 3)
          </h3>

          <div className="divide-y divide-[#8c6d3b]/30 rounded-lg bg-[#f7efdc] border border-[#8c6d3b]/40 overflow-hidden">
            {(teamData?.members || [
              { name: "Arun Kumar S", registerNumber: "24MCA001", isLeader: true },
              { name: "Bala Subramanian M", registerNumber: "24MCA002", isLeader: false },
              { name: "Chitra Devi P", registerNumber: "24MCA003", isLeader: false },
            ]).map((member: any, i: number) => (
              <div key={i} className="p-3 flex items-center justify-between text-xs sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#8c6d3b] text-[#fbf5e6] flex items-center justify-center text-xs font-bold font-cinzel">
                    {i + 1}
                  </span>
                  <div>
                    <span className="font-bold text-[#1a1612]">{member.name}</span>
                    <span className="text-xs text-[#5c4623] block font-mono">
                      Roll/Reg: {member.registerNumber}
                    </span>
                  </div>
                </div>

                {member.isLeader && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#740001] text-amber-200 text-xs font-cinzel font-bold tracking-wider">
                    <Crown className="w-3.5 h-3.5 text-amber-300" /> SQUAD LEADER
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Examination Day Instructions */}
        <div className="p-4 rounded-lg bg-[#f0e4cc] border border-[#8c6d3b]/50 text-xs text-[#2d2419] space-y-1">
          <p className="font-cinzel font-bold text-[#1a1612]">Examination Protocols:</p>
          <p>1. Present this receipt or your <strong>Team ID ({teamData?.id || "COD27-T01"})</strong> at the PG Lab desk.</p>
          <p>2. All 3 members must sit together at the designated computer and complete webcam face verification.</p>
          <p>3. Only 1 PC per team is allowed. Multi-device logins will trigger immediate disqualification wards.</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#8c6d3b]/40 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded font-cinzel text-xs font-bold uppercase tracking-wider text-[#1a1612] bg-[#e7ca7a] border border-[#8c6d3b] hover:bg-[#ffd700] transition-colors cursor-pointer shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print Enrolment Decree</span>
          </button>

          <Link
            href="/login"
            className="btn-ww-primary !py-2.5 !px-6 rounded !text-xs font-cinzel tracking-wider"
          >
            <span>PROCEED TO TEAM LOGIN</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
