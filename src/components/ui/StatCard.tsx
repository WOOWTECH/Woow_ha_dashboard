"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  count: number;
  subtitle?: string;
  subtitleVariant?: "default" | "warning" | "error";
  onClick: () => void;
  loading?: boolean;
  className?: string;
}

export function StatCard({
  icon,
  title,
  count,
  subtitle,
  subtitleVariant = "default",
  onClick,
  loading = false,
  className,
}: StatCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-6 min-w-[140px] flex-1",
        "rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px]",
        "transition-all duration-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]",
        "cursor-pointer",
        "hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20 hover:scale-[1.02]",
        "active:scale-[0.98]",
        "dark:hover:bg-slate-800/60",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
        loading && "opacity-60 cursor-wait",
        className
      )}
    >
      <div className="text-accent">{icon}</div>
      <span className="text-sm text-text-secondary font-medium">{title}</span>
      {loading ? (
        <div className="h-9 w-12 bg-bg-secondary animate-pulse rounded" />
      ) : (
        <span className="text-3xl font-bold text-text-primary">{count}</span>
      )}
      {subtitle && (
        <span
          className={cn(
            "text-xs",
            subtitleVariant === "default" && "text-text-secondary",
            subtitleVariant === "warning" && "text-amber-500",
            subtitleVariant === "error" && "text-red-500"
          )}
        >
          {subtitle}
        </span>
      )}
    </button>
  );
}
