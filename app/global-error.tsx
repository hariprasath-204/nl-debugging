"use client";

import React, { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Auto-reload on chunk load error caused by new deployment
    if (
      error?.name === "ChunkLoadError" ||
      error?.message?.includes("Loading chunk") ||
      error?.message?.includes("failed to fetch")
    ) {
      const storageKey = "last_global_chunk_reload";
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
    <html lang="en" className="dark">
      <body className="bg-[#080c16] text-[#f0f6fc] min-h-screen flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
          <h2 className="text-xl font-bold text-rose-400 mb-2">Competition Portal Update</h2>
          <p className="text-sm text-slate-400 mb-6">
            A new version of the tournament platform was deployed. Please reload to sync the latest updates.
          </p>
          <button
            onClick={handleReload}
            className="px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
