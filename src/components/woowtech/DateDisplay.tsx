"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface DateDisplayProps {
  day: number;
  month: string;
  year: number;
  className?: string;
}

export function DateDisplay({ day, month, year, className }: DateDisplayProps) {
  return (
    <div
      className={cn(
        "bg-white/70 backdrop-blur-md border border-transparent rounded-[20px] p-4 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]",
        className
      )}
    >
      <div className="text-5xl font-bold text-[#6183FC]">{day}</div>
      <div className="text-sm font-medium text-[#212121] uppercase tracking-wide mt-1">
        {month} {year}
      </div>
    </div>
  );
}

// Compact Profile Badge (shown in top right of Activity page)
interface ProfileBadgeProps {
  name: string;
  subtitle?: string;
  avatar?: string;
  onClick?: () => void;
  className?: string;
}

export function ProfileBadge({
  name,
  subtitle,
  avatar,
  onClick,
  className,
}: ProfileBadgeProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-2 rounded-[20px] transition-all duration-200",
        "bg-white/70 backdrop-blur-md border border-transparent shadow-[0_4px_20px_rgb(0,0,0,0.04)]",
        "hover:bg-white/80 hover:shadow-[0_6px_25px_rgb(0,0,0,0.06)]",
        className
      )}
    >
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className="w-10 h-10 rounded-full object-cover"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-white font-bold">
          {name.charAt(0)}
        </div>
      )}
      <div className="text-left">
        <div className="font-semibold text-[#212121]">{name}</div>
        {subtitle && (
          <div className="text-xs text-[#646262]">{subtitle}</div>
        )}
      </div>
    </button>
  );
}

// Baby Profile Card (larger version shown in Activity page header)
interface BabyProfileCardProps {
  name: string;
  age: string;
  subtitle?: string;
  avatar?: string;
  className?: string;
}

export function BabyProfileCard({
  name,
  age,
  subtitle,
  avatar,
  className,
}: BabyProfileCardProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 p-4 rounded-[20px]",
        "bg-white/70 backdrop-blur-md border border-transparent shadow-[0_8px_30px_rgb(0,0,0,0.04)]",
        className
      )}
    >
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className="w-16 h-16 rounded-full object-cover border-4 border-white/60"
        />
      ) : (
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 flex items-center justify-center text-2xl">
          👶
        </div>
      )}
      <div>
        <h2 className="text-2xl font-bold text-[#212121]">{name}</h2>
        <p className="text-[#646262]">
          {age} {subtitle && `· ${subtitle}`}
        </p>
      </div>
    </div>
  );
}
