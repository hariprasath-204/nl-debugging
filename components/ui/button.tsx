import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost" | "cyan" | "gold";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center font-cinzel font-bold tracking-wider rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#ffd700]/50 disabled:opacity-50 disabled:cursor-not-allowed select-none";

    const variants = {
      primary:
        "bg-gradient-to-r from-[#9e7832] via-[#c5a059] to-[#e7ca7a] hover:brightness-110 text-[#06070a] shadow-lg shadow-[#c5a059]/25 border border-[#ffe89e] active:scale-[0.98]",
      cyan: "bg-gradient-to-r from-[#9e7832] via-[#c5a059] to-[#ffd700] hover:brightness-110 text-[#06070a] shadow-lg shadow-[#ffd700]/25 border border-[#ffe89e] active:scale-[0.98]",
      gold: "bg-gradient-to-r from-[#9e7832] via-[#c5a059] to-[#ffd700] hover:brightness-110 text-[#06070a] shadow-lg shadow-[#ffd700]/25 border border-[#ffe89e] active:scale-[0.98]",
      secondary:
        "bg-[#0c0e15] hover:bg-[#131722] text-[#e7ca7a] border border-[#c5a059]/40 hover:border-[#ffd700] hover:text-[#ffd700] active:scale-[0.98] shadow-md",
      outline:
        "border border-[#c5a059]/40 text-slate-200 hover:bg-[#c5a059]/15 hover:border-[#ffd700] hover:text-[#ffd700] active:scale-[0.98]",
      danger:
        "bg-gradient-to-r from-[#740001] to-rose-700 hover:brightness-110 text-white shadow-lg shadow-rose-900/30 border border-rose-500/40 active:scale-[0.98]",
      ghost: "text-slate-300 hover:text-[#ffd700] hover:bg-[#c5a059]/10",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs gap-1.5",
      md: "px-4 py-2 text-sm gap-2",
      lg: "px-6 py-3 text-base gap-2.5 font-bold",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
