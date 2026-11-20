"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Shield, Lock, ArrowRight, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [secretKey, setSecretKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Secure administrative secret check
    if (secretKey.trim() === "admin123" || secretKey.trim() === "codathan2k27_admin_super_secret_access") {
      sessionStorage.setItem("codathan_admin_auth", "true");
      router.push("/admin/dashboard");
    } else {
      setError("Invalid administrative security key.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-20 px-4 sm:px-6 bg-[#06070a] text-slate-200">
      <div className="max-w-md w-full ww-card p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="relative h-12 w-44 mx-auto mb-2">
            <Image
              src="/hp-assets/codathon-gold-logo.png"
              alt="NL- CODATHAN 2k26"
              fill
              sizes="176px"
              className="object-contain drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]"
            />
          </div>
          <div className="ww-category-badge">HIGH SANCTUM ACCESS</div>
          <h1 className="text-2xl font-cinzel font-bold text-[#ffd700]">Event Staff Control Portal</h1>
          <p className="text-xs text-slate-400 font-sans">
            Restricted access for NL- CODATHAN 2k26 Event Administrators &amp; Lab Coordinators.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-950/70 border border-rose-800 text-rose-300 text-xs flex items-center gap-2 font-sans">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-4 font-sans">
          <div>
            <label className="block font-cinzel text-xs font-bold text-[#e7ca7a] mb-1.5 tracking-wider">
              Master Admin Secret Key *
            </label>
            <input
              type="password"
              required
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder="Enter admin authorization key"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0c0e15] border border-[#c5a059]/50 text-white text-sm focus:outline-none focus:border-[#ffd700] focus:ring-1 focus:ring-[#ffd700]"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">
              Default demo key: <code className="text-[#ffd700]">admin123</code>
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-ww-primary w-full py-3.5 rounded text-xs font-cinzel tracking-widest uppercase flex items-center justify-center gap-2"
          >
            <span>ACCESS CONTROL CENTER</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
