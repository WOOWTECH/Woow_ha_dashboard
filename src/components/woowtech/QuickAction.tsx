"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface QuickActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  label: string;
  color?: "blue" | "green" | "orange" | "yellow" | "red" | "purple" | "cyan" | "pink" | "gray";
  size?: "sm" | "md" | "lg";
  active?: boolean;
}

export function QuickAction({
  icon,
  label,
  color = "blue",
  size = "md",
  active = false,
  className,
  ...props
}: QuickActionProps) {
  const colorClasses = {
    blue: "bg-[#6183FC]/10 text-[#6183FC] hover:bg-[#6183FC]/20",
    green: "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20",
    orange: "bg-orange-500/10 text-orange-600 hover:bg-orange-500/20",
    yellow: "bg-amber-400/15 text-amber-600 hover:bg-amber-400/25",
    red: "bg-red-500/10 text-red-600 hover:bg-red-500/20",
    purple: "bg-purple-500/10 text-purple-600 hover:bg-purple-500/20",
    cyan: "bg-cyan-500/10 text-cyan-600 hover:bg-cyan-500/20",
    pink: "bg-pink-500/10 text-pink-600 hover:bg-pink-500/20",
    gray: "bg-gray-500/10 text-gray-600 hover:bg-gray-500/20",
  };

  const sizeClasses = {
    sm: "w-16 h-16 [&_svg]:w-5 [&_svg]:h-5 text-xs",
    md: "w-20 h-20 [&_svg]:w-6 [&_svg]:h-6 text-xs",
    lg: "w-24 h-24 [&_svg]:w-7 [&_svg]:h-7 text-sm",
  };

  const iconSizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  return (
    <button
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-[20px] transition-all duration-200",
        "bg-white/80 dark:bg-slate-900/60 hover:bg-white/95 dark:hover:bg-slate-800/80 active:scale-[0.97]",
        "border border-transparent shadow-[0_4px_14px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.2)]",
        sizeClasses[size],
        active && "ring-2 ring-[#6183FC]/30 bg-[#6183FC]/5",
        className
      )}
      {...props}
    >
      <div className={cn(
        "rounded-full flex items-center justify-center",
        colorClasses[color],
        iconSizeClasses[size]
      )}>
        {icon}
      </div>
      <span className="text-[#212121] font-medium truncate max-w-full px-1">{label}</span>
    </button>
  );
}

// Grid container for QuickActions
interface QuickActionGridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  columns?: 2 | 3 | 4 | 5 | 6;
}

export function QuickActionGrid({ children, columns = 4, className, ...props }: QuickActionGridProps) {
  const gridClasses = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
    6: "grid-cols-6",
  };

  return (
    <div
      className={cn("grid gap-3", gridClasses[columns], className)}
      {...props}
    >
      {children}
    </div>
  );
}
