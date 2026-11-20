"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function PageNavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    // When route changes, briefly trigger golden enchanted glow indicator
    setNavigating(true);
    const timer = setTimeout(() => {
      setNavigating(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  if (!navigating) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none">
      {/* Golden Wand Beam across top */}
      <div className="h-[3px] w-full bg-[#131722] overflow-hidden relative shadow-[0_0_15px_#ffd700]">
        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#8c6d3b] via-[#ffd700] to-[#fff5cc] w-full animate-[progressPulse_0.5s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
