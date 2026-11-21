"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function RedirectToUnifiedControl() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/feature-management");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="w-8 h-8 animate-spin text-[#ffd700]" />
    </div>
  );
}
