"use client";

import Link from "next/link";
import { Terminal, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-[60vh]">
      <div className="max-w-md w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
        <div className="w-14 h-14 bg-cyan-500/10 border border-cyan-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-cyan-400">
          <Terminal className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-extrabold text-white mb-1 font-mono">404</h2>
        <h3 className="text-lg font-semibold text-slate-200 mb-2">Page Not Found</h3>
        <p className="text-sm text-slate-400 mb-6">
          The requested page or competition resource could not be found.
        </p>
        <Link href="/">
          <Button variant="cyan">
            <Home className="w-4 h-4 mr-2" /> Return to Homepage
          </Button>
        </Link>
      </div>
    </div>
  );
}
