"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface TimelineItem {
  id: string;
  time: string;
  date?: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  iconColor?: "blue" | "green" | "orange" | "yellow" | "red" | "purple" | "cyan";
}

interface TimelineProps {
  items: TimelineItem[];
  onItemClick?: (item: TimelineItem) => void;
  className?: string;
}

export function Timeline({ items, onItemClick, className }: TimelineProps) {
  const iconColorClasses = {
    blue: "bg-[#6183FC]/10 text-[#6183FC]",
    green: "bg-emerald-500/10 text-emerald-600",
    orange: "bg-orange-500/10 text-orange-600",
    yellow: "bg-amber-400/15 text-amber-600",
    red: "bg-red-500/10 text-red-600",
    purple: "bg-purple-500/10 text-purple-600",
    cyan: "bg-cyan-500/10 text-cyan-600",
  };

  return (
    <div className={cn("space-y-2", className)}>
      {items.map((item, index) => (
        <button
          key={item.id}
          onClick={() => onItemClick?.(item)}
          className={cn(
            "w-full flex items-center gap-4 p-4 rounded-[20px] transition-all duration-200",
            "bg-white/60 hover:bg-white/80 active:scale-[0.99]",
            "border border-transparent text-left"
          )}
        >
          {/* Time Column */}
          <div className="flex flex-col items-end min-w-[60px]">
            <span className="text-lg font-semibold text-[#212121]">{item.time}</span>
            {item.date && (
              <span className="text-xs text-[#646262]">{item.date}</span>
            )}
          </div>

          {/* Icon */}
          <div
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
              iconColorClasses[item.iconColor || "blue"]
            )}
          >
            {item.icon}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h4 className="text-[#212121] font-medium truncate">{item.title}</h4>
            {item.subtitle && (
              <p className="text-sm text-[#646262] truncate">{item.subtitle}</p>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}

// Filter Pills for Timeline
interface FilterPill {
  label: string;
  value: string;
  active?: boolean;
}

interface TimelineFiltersProps {
  filters: FilterPill[];
  activeFilter: string;
  onFilterChange: (value: string) => void;
  className?: string;
}

export function TimelineFilters({
  filters,
  activeFilter,
  onFilterChange,
  className,
}: TimelineFiltersProps) {
  return (
    <div className={cn("flex items-center gap-2 flex-wrap", className)}>
      {filters.map((filter) => (
        <button
          key={filter.value}
          onClick={() => onFilterChange(filter.value)}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
            activeFilter === filter.value
              ? "bg-[#6183FC] text-white shadow-[0_2px_10px_rgba(97,131,252,0.3)]"
              : "bg-white/60 text-[#646262] hover:bg-white/80 hover:text-[#212121] border border-transparent"
          )}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
