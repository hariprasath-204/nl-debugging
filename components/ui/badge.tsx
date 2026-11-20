import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "success" | "warning" | "danger" | "info" | "neutral" | "cyan";
}

export function Badge({ className, variant = "neutral", children, ...props }: BadgeProps) {
  const variants = {
    success: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30",
    warning: "bg-amber-500/10 text-amber-400 border border-amber-500/30",
    danger: "bg-rose-500/10 text-rose-400 border border-rose-500/30",
    info: "bg-blue-500/10 text-blue-400 border border-blue-500/30",
    cyan: "bg-cyan-500/15 text-cyan-300 border border-cyan-500/35",
    neutral: "bg-slate-800 text-slate-300 border border-slate-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-slate-900/80 border border-slate-800 rounded-xl shadow-xl backdrop-blur-md p-6 text-slate-100",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Alert({
  type = "info",
  title,
  children,
  className,
}: {
  type?: "info" | "success" | "warning" | "danger";
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    info: "bg-blue-950/40 border-blue-800/60 text-blue-200",
    success: "bg-emerald-950/40 border-emerald-800/60 text-emerald-200",
    warning: "bg-amber-950/40 border-amber-800/60 text-amber-200",
    danger: "bg-rose-950/40 border-rose-800/60 text-rose-200",
  };

  return (
    <div className={cn("p-4 rounded-lg border text-sm flex flex-col gap-1", styles[type], className)}>
      {title && <span className="font-semibold">{title}</span>}
      <div>{children}</div>
    </div>
  );
}
