"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#080c16] text-[#f0f6fc] min-h-screen flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
          <h2 className="text-xl font-bold text-rose-400 mb-2">Critical System Error</h2>
          <p className="text-sm text-slate-400 mb-6">
            A critical error occurred. Please reload the competition portal.
          </p>
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
