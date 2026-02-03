"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "default" | "solid" | "transparent";
  interactive?: boolean;
  active?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  animate?: boolean;
  animationDelay?: number;
  hoverEffect?: "lift" | "glow" | "scale" | "none";
}

export function GlassCard({
  children,
  variant = "default",
  interactive = false,
  active = false,
  padding = "md",
  animate = false,
  animationDelay = 0,
  hoverEffect = interactive ? "lift" : "none",
  className,
  style,
  ...props
}: GlassCardProps) {
  const paddingClasses = {
    none: "",
    sm: "p-3",
    md: "p-5",
    lg: "p-6",
  };

  const variantClasses = {
    default: "bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-transparent shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]",
    solid: "bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border border-transparent shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]",
    transparent: "bg-white/50 dark:bg-slate-900/40 backdrop-blur-sm border border-transparent shadow-[0_4px_20px_rgb(0,0,0,0.02)] dark:shadow-[0_4px_20px_rgb(0,0,0,0.15)]",
  };

  const hoverClasses = {
    none: "",
    lift: "hover:translate-y-[-4px] hover:shadow-[0_16px_50px_rgb(0,0,0,0.1)]",
    glow: "hover:shadow-[0_0_30px_rgba(97,131,252,0.25)]",
    scale: "hover:scale-[1.02]",
  };

  return (
    <div
      className={cn(
        "rounded-[20px] font-body relative overflow-hidden",
        "transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        variantClasses[variant],
        paddingClasses[padding],
        hoverClasses[hoverEffect],
        interactive && [
          "cursor-pointer",
          "active:scale-[0.98]",
          "woow-icon-animate",
        ],
        active && [
          "border-[#6183FC]/50",
          "shadow-[0_0_0_3px_rgba(97,131,252,0.2)]",
        ],
        animate && "woow-animate-ready woow-animate-scale-bounce",
        className
      )}
      style={{
        ...style,
        ...(animate && animationDelay > 0 ? { animationDelay: `${animationDelay}ms` } : {}),
      }}
      {...props}
    >
      {children}
    </div>
  );
}

interface GlassCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function GlassCardHeader({ children, className, ...props }: GlassCardHeaderProps) {
  return (
    <div
      className={cn("flex items-center justify-between gap-3 mb-4", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface GlassCardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  gradient?: boolean;
}

export function GlassCardTitle({ children, size = "md", gradient = false, className, ...props }: GlassCardTitleProps) {
  const sizeClasses = {
    sm: "text-sm font-medium",
    md: "text-base font-semibold",
    lg: "text-lg font-semibold",
    xl: "text-xl font-bold tracking-tight",
    "2xl": "text-2xl font-bold tracking-tight",
  };

  return (
    <h3
      className={cn(
        "truncate font-['Outfit',system-ui,sans-serif]",
        sizeClasses[size],
        gradient ? "woow-gradient-text" : "text-[#212121]",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

interface GlassCardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

export function GlassCardDescription({ children, className, ...props }: GlassCardDescriptionProps) {
  return (
    <p
      className={cn("text-sm text-[#646262] font-['DM_Sans',system-ui,sans-serif]", className)}
      {...props}
    >
      {children}
    </p>
  );
}

interface GlassCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function GlassCardContent({ children, className, ...props }: GlassCardContentProps) {
  return (
    <div className={cn("", className)} {...props}>
      {children}
    </div>
  );
}

interface GlassCardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function GlassCardFooter({ children, className, ...props }: GlassCardFooterProps) {
  return (
    <div
      className={cn("mt-4 flex items-center gap-3", className)}
      {...props}
    >
      {children}
    </div>
  );
}

// Icon wrapper for consistent icon styling in cards
interface GlassCardIconProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  color?: "blue" | "green" | "orange" | "red" | "purple" | "cyan" | "gray";
  size?: "sm" | "md" | "lg";
}

export function GlassCardIcon({ children, color = "blue", size = "md", className, ...props }: GlassCardIconProps) {
  const colorClasses = {
    blue: "bg-[#6183FC]/10 text-[#6183FC]",
    green: "bg-emerald-500/10 text-emerald-600",
    orange: "bg-orange-500/10 text-orange-600",
    red: "bg-red-500/10 text-red-600",
    purple: "bg-purple-500/10 text-purple-600",
    cyan: "bg-cyan-500/10 text-cyan-600",
    gray: "bg-gray-500/10 text-gray-600",
  };

  const sizeClasses = {
    sm: "w-8 h-8 [&_svg]:w-4 [&_svg]:h-4",
    md: "w-10 h-10 [&_svg]:w-5 [&_svg]:h-5",
    lg: "w-12 h-12 [&_svg]:w-6 [&_svg]:h-6",
  };

  return (
    <div
      className={cn(
        "rounded-[12px] flex items-center justify-center shrink-0",
        colorClasses[color],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
