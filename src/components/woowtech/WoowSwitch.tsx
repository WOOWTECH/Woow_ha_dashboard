"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Sun, Moon } from "lucide-react";

interface WoowSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function WoowSwitch({
  checked,
  onChange,
  disabled = false,
  size = "md",
  className,
}: WoowSwitchProps) {
  const sizeClasses = {
    sm: { track: "w-9 h-5", thumb: "w-4 h-4", translate: "translate-x-4" },
    md: { track: "w-11 h-6", thumb: "w-5 h-5", translate: "translate-x-5" },
    lg: { track: "w-14 h-7", thumb: "w-6 h-6", translate: "translate-x-7" },
  };

  const sizes = sizeClasses[size];

  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={cn(
        "relative inline-flex shrink-0 rounded-full transition-all duration-300 ease-in-out",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6183FC]/50",
        sizes.track,
        checked
          ? "bg-[#6183FC]"
          : "bg-gray-200",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block rounded-full bg-white shadow-lg transform transition-transform duration-300 ease-in-out",
          sizes.thumb,
          "translate-x-0.5 mt-0.5",
          checked && sizes.translate
        )}
      />
    </button>
  );
}

// Theme Toggle (Light/Dark) as shown in Settings screenshot
interface ThemeToggleProps {
  theme: "light" | "dark";
  onChange: (theme: "light" | "dark") => void;
  className?: string;
}

export function ThemeToggle({ theme, onChange, className }: ThemeToggleProps) {
  return (
    <div className={cn("flex gap-3", className)}>
      <button
        onClick={() => onChange("light")}
        className={cn(
          "flex-1 flex flex-col items-center justify-center gap-2 py-6 rounded-[20px] transition-all duration-200",
          "border-2",
          theme === "light"
            ? "border-[#212121] bg-white shadow-[0_4px_20px_rgb(0,0,0,0.08)]"
            : "border-transparent bg-white/50 hover:bg-white/70"
        )}
      >
        <Sun className="w-6 h-6 text-[#212121]" />
        <span className="font-medium text-[#212121]">Light</span>
      </button>
      <button
        onClick={() => onChange("dark")}
        className={cn(
          "flex-1 flex flex-col items-center justify-center gap-2 py-6 rounded-[20px] transition-all duration-200",
          "border-2",
          theme === "dark"
            ? "border-[#212121] bg-[#1a1a1a] shadow-[0_4px_20px_rgb(0,0,0,0.2)]"
            : "border-transparent bg-gray-100 hover:bg-gray-200"
        )}
      >
        <Moon className={cn("w-6 h-6", theme === "dark" ? "text-white" : "text-[#212121]")} />
        <span className={cn("font-medium", theme === "dark" ? "text-white" : "text-[#212121]")}>Dark</span>
      </button>
    </div>
  );
}

// Settings Row Component
interface SettingsRowProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function SettingsRow({
  icon,
  title,
  description,
  children,
  onClick,
  className,
}: SettingsRowProps) {
  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 py-4 text-left",
        onClick && "hover:bg-black/5 -mx-4 px-4 rounded-[12px] transition-colors",
        className
      )}
    >
      {icon && (
        <div className="w-10 h-10 rounded-[12px] bg-[#6183FC]/10 text-[#6183FC] flex items-center justify-center shrink-0">
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-[#212121]">{title}</h4>
        {description && (
          <p className="text-sm text-[#646262] mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </Wrapper>
  );
}

// Settings Section
interface SettingsSectionProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function SettingsSection({
  icon,
  title,
  description,
  children,
  className,
}: SettingsSectionProps) {
  return (
    <div className={cn("py-6 border-b border-gray-200/50 last:border-0", className)}>
      <div className="flex items-start gap-3 mb-4">
        {icon && (
          <div className="w-8 h-8 rounded-[10px] bg-[#6183FC]/10 text-[#6183FC] flex items-center justify-center shrink-0 mt-0.5">
            {icon}
          </div>
        )}
        <div>
          <h3 className="font-semibold text-[#212121]">{title}</h3>
          {description && (
            <p className="text-sm text-[#646262] mt-0.5">{description}</p>
          )}
        </div>
      </div>
      <div className={cn(icon && "ml-11")}>
        {children}
      </div>
    </div>
  );
}
