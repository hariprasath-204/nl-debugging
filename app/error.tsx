"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);

    // Auto-reload on deployment chunk mismatch so the browser loads the latest deployed build
    if (
      error?.name === "ChunkLoadError" ||
      error?.message?.includes("Loading chunk") ||
      error?.message?.includes("failed to fetch")
    ) {
      const storageKey = "last_chunk_reload";
      const lastReload = typeof window !== "undefined" ? sessionStorage.getItem(storageKey) : null;
      const now = Date.now();
      if (!lastReload || now - parseInt(lastReload, 10) > 8000) {
        if (typeof window !== "undefined") {
          sessionStorage.setItem(storageKey, String(now));
          window.location.reload();
        }
      }
    }
  }, [error]);

  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    } else {
      reset();
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-[60vh]">
      <div className="max-w-md w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
        <div className="w-14 h-14 bg-rose-500/10 border border-rose-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-400">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          {error?.message?.includes("Loading chunk")
            ? "A newer version of the competition portal was deployed. Please click reload to update."
            : error?.message || "An unexpected system error occurred. Your existing code session remains protected."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="primary" onClick={handleReload}>
            <RefreshCw className="w-4 h-4 mr-2" /> Reload Page
          </Button>
          <Link href="/">
            <Button variant="outline">
              <Home className="w-4 h-4 mr-2" /> Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
