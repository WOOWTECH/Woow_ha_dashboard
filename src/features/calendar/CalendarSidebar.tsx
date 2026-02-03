"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface CalendarEntity {
  entityId: string;
  name: string;
  state: string;
}

interface CalendarSelectorProps {
  calendars: CalendarEntity[];
  selectedCalendars: string[];
  calendarColors: Record<string, string>;
  onToggle: (entityId: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

export function CalendarSelector({
  calendars,
  selectedCalendars,
  calendarColors,
  onToggle,
  onSelectAll,
  onClearAll,
}: CalendarSelectorProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Calendar Pills */}
      {calendars.map((calendar) => {
        const isSelected = selectedCalendars.includes(calendar.entityId);
        const color = calendarColors[calendar.entityId] || "#3b82f6";

        return (
          <button
            key={calendar.entityId}
            onClick={() => onToggle(calendar.entityId)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all",
              "border border-transparent",
              isSelected
                ? "bg-white/70 dark:bg-slate-800/70 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
                : "bg-black/[0.03] dark:bg-white/[0.03] hover:bg-white/50 dark:hover:bg-slate-800/50"
            )}
          >
            {/* Color Dot / Checkbox */}
            <div
              className={cn(
                "w-4 h-4 rounded-full flex items-center justify-center transition-colors",
                !isSelected && "opacity-40"
              )}
              style={{ backgroundColor: color }}
            >
              {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
            </div>

            {/* Name */}
            <span
              className={cn(
                "text-sm capitalize",
                isSelected ? "text-text-primary font-medium" : "text-text-secondary"
              )}
            >
              {calendar.name}
            </span>
          </button>
        );
      })}

      {/* Separator */}
      <div className="h-5 w-px bg-black/10 dark:bg-white/10 mx-1" />

      {/* Quick Actions */}
      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={onSelectAll}
          className="text-accent hover:underline"
        >
          All
        </button>
        <span className="text-text-secondary">/</span>
        <button
          onClick={onClearAll}
          className="text-text-secondary hover:text-text-primary"
        >
          None
        </button>
      </div>

      {/* Count Badge */}
      <span className="text-xs text-text-secondary ml-auto">
        {selectedCalendars.length}/{calendars.length}
      </span>
    </div>
  );
}

// Keep legacy export for backwards compatibility during transition
export const CalendarSidebar = CalendarSelector;
