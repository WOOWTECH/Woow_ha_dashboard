"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Calendar, ChevronDown } from "lucide-react";

interface WoowInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  hint?: string;
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const WoowInput = React.forwardRef<HTMLInputElement, WoowInputProps>(
  ({ label, error, hint, size = "md", leftIcon, rightIcon, className, ...props }, ref) => {
    const sizeClasses = {
      sm: "h-9 text-sm px-3",
      md: "h-11 text-sm px-4",
      lg: "h-12 text-base px-4",
    };

    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-medium text-[#212121]">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#646262]">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              "w-full rounded-[20px] transition-all duration-200",
              "bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm border border-transparent",
              "text-[#212121] placeholder:text-[#646262]/60",
              "focus:outline-none focus:ring-2 focus:ring-[#6183FC]/30 focus:border-[#6183FC]/50",
              "shadow-[0_2px_10px_rgb(0,0,0,0.02)]",
              sizeClasses[size],
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              error && "border-red-400 focus:ring-red-400/30 focus:border-red-400",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#646262]">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
        {hint && !error && <p className="text-xs text-[#646262]">{hint}</p>}
      </div>
    );
  }
);
WoowInput.displayName = "WoowInput";

// Date Input with calendar icon
interface WoowDateInputProps extends Omit<WoowInputProps, "type" | "rightIcon"> {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function WoowDateInput({ className, ...props }: WoowDateInputProps) {
  return (
    <WoowInput
      type="date"
      rightIcon={<Calendar className="w-4 h-4" />}
      className={cn("cursor-pointer", className)}
      {...props}
    />
  );
}

// Select Dropdown
interface WoowSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  size?: "sm" | "md" | "lg";
}

export const WoowSelect = React.forwardRef<HTMLSelectElement, WoowSelectProps>(
  ({ label, error, options, size = "md", className, ...props }, ref) => {
    const sizeClasses = {
      sm: "h-9 text-sm px-3",
      md: "h-11 text-sm px-4",
      lg: "h-12 text-base px-4",
    };

    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-medium text-[#212121]">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={cn(
              "w-full rounded-[20px] transition-all duration-200 appearance-none cursor-pointer",
              "bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm border border-transparent",
              "text-[#212121]",
              "focus:outline-none focus:ring-2 focus:ring-[#6183FC]/30 focus:border-[#6183FC]/50",
              "shadow-[0_2px_10px_rgb(0,0,0,0.02)]",
              sizeClasses[size],
              "pr-10",
              error && "border-red-400 focus:ring-red-400/30 focus:border-red-400",
              className
            )}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#646262] pointer-events-none" />
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);
WoowSelect.displayName = "WoowSelect";

// Textarea
interface WoowTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const WoowTextarea = React.forwardRef<HTMLTextAreaElement, WoowTextareaProps>(
  ({ label, error, hint, className, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-medium text-[#212121]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={cn(
            "w-full rounded-[20px] transition-all duration-200 resize-none",
            "bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm border border-transparent",
            "text-[#212121] placeholder:text-[#646262]/60",
            "focus:outline-none focus:ring-2 focus:ring-[#6183FC]/30 focus:border-[#6183FC]/50",
            "shadow-[0_2px_10px_rgb(0,0,0,0.02)]",
            "p-4 min-h-[100px]",
            error && "border-red-400 focus:ring-red-400/30 focus:border-red-400",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        {hint && !error && <p className="text-xs text-[#646262]">{hint}</p>}
      </div>
    );
  }
);
WoowTextarea.displayName = "WoowTextarea";
