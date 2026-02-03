"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface WoowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
  fullWidth?: boolean;
  glow?: boolean;
}

export function WoowButton({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  glow = false,
  className,
  disabled,
  ...props
}: WoowButtonProps) {
  const variantClasses = {
    primary: [
      "bg-[#6183FC] text-white font-bold",
      "shadow-[0_4px_14px_rgba(97,131,252,0.3)]",
      "hover:bg-[#5070e8] hover:shadow-[0_8px_25px_rgba(97,131,252,0.45)]",
      "hover:translate-y-[-1px]",
    ].join(" "),
    secondary: [
      "bg-white/80 dark:bg-slate-900/60 text-[#212121] dark:text-white font-semibold border border-transparent",
      "shadow-[0_4px_14px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.2)]",
      "hover:bg-white dark:hover:bg-slate-800/80 hover:shadow-[0_8px_25px_rgba(0,0,0,0.08)]",
      "hover:translate-y-[-1px]",
    ].join(" "),
    outline: [
      "bg-transparent text-[#6183FC] font-semibold border-2 border-[#6183FC]",
      "hover:bg-[#6183FC] hover:text-white",
      "hover:shadow-[0_4px_20px_rgba(97,131,252,0.3)]",
    ].join(" "),
    ghost: [
      "bg-transparent text-[#646262] font-medium",
      "hover:bg-black/5 hover:text-[#212121]",
    ].join(" "),
    danger: [
      "bg-red-500 text-white font-bold",
      "shadow-[0_4px_14px_rgba(239,68,68,0.3)]",
      "hover:bg-red-600 hover:shadow-[0_8px_25px_rgba(239,68,68,0.4)]",
      "hover:translate-y-[-1px]",
    ].join(" "),
  };

  const sizeClasses = {
    sm: "h-8 px-4 text-sm gap-1.5",
    md: "h-10 px-5 text-sm gap-2",
    lg: "h-12 px-6 text-base gap-2",
    icon: "h-10 w-10 p-0",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-[20px]",
        "font-['Outfit',system-ui,sans-serif]",
        "transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0",
        "active:scale-[0.97] active:translate-y-[1px]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6183FC]/50 focus-visible:ring-offset-2",
        "woow-icon-animate",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        glow && variant === "primary" && "animate-[woow-glow-pulse_2s_ease-in-out_infinite]",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : null}
      {children}
    </button>
  );
}

// Icon Button variant
interface WoowIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  active?: boolean;
}

export function WoowIconButton({
  children,
  variant = "ghost",
  size = "md",
  active = false,
  className,
  ...props
}: WoowIconButtonProps) {
  const variantClasses = {
    primary: "bg-[#6183FC] text-white hover:bg-[#6183FC]/90",
    secondary: "bg-white/80 dark:bg-slate-900/60 text-[#212121] dark:text-white border border-transparent hover:bg-white/90 dark:hover:bg-slate-800/80",
    ghost: "bg-transparent text-[#646262] hover:bg-black/5 hover:text-[#212121]",
  };

  const sizeClasses = {
    sm: "w-8 h-8 [&_svg]:w-4 [&_svg]:h-4",
    md: "w-10 h-10 [&_svg]:w-5 [&_svg]:h-5",
    lg: "w-12 h-12 [&_svg]:w-6 [&_svg]:h-6",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-[14px] transition-all duration-200",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        "active:scale-[0.95]",
        variantClasses[variant],
        sizeClasses[size],
        active && "bg-[#6183FC]/10 text-[#6183FC] shadow-[0_0_0_2px_rgba(97,131,252,0.2)]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
