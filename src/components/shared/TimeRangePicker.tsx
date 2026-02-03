"use client";

import React, { useState, useRef } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { Calendar, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type TimeRangePreset = "1h" | "6h" | "24h" | "7d" | "30d" | "custom";

export interface TimeRange {
  start: Date;
  end: Date;
  preset: TimeRangePreset;
}

interface TimeRangePickerProps {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
  className?: string;
}

const PRESETS: { key: TimeRangePreset; label: string; hours?: number }[] = [
  { key: "1h", label: "1h", hours: 1 },
  { key: "6h", label: "6h", hours: 6 },
  { key: "24h", label: "24h", hours: 24 },
  { key: "7d", label: "7d", hours: 24 * 7 },
  { key: "30d", label: "30d", hours: 24 * 30 },
  { key: "custom", label: "Custom" },
];

export function getTimeRangeFromPreset(preset: TimeRangePreset): TimeRange {
  const end = new Date();
  const start = new Date();

  const presetConfig = PRESETS.find((p) => p.key === preset);
  if (presetConfig?.hours) {
    start.setTime(end.getTime() - presetConfig.hours * 60 * 60 * 1000);
  }

  return { start, end, preset };
}

export function TimeRangePicker({ value, onChange, className }: TimeRangePickerProps) {
  const [showCustom, setShowCustom] = useState(false);
  const [customStart, setCustomStart] = useState(formatDateForInput(value.start));
  const [customEnd, setCustomEnd] = useState(formatDateForInput(value.end));
  const customRef = useRef<HTMLDivElement>(null);

  useClickOutside(customRef, () => setShowCustom(false), showCustom);

  const handlePresetClick = (preset: TimeRangePreset) => {
    if (preset === "custom") {
      setShowCustom(!showCustom);
    } else {
      setShowCustom(false);
      onChange(getTimeRangeFromPreset(preset));
    }
  };

  const handleCustomApply = () => {
    const start = new Date(customStart);
    const end = new Date(customEnd);
    if (start < end) {
      onChange({ start, end, preset: "custom" });
      setShowCustom(false);
    }
  };

  return (
    <div className={cn("relative flex items-center gap-1", className)}>
      <div className="flex rounded-lg border border-transparent shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] overflow-hidden">
        {PRESETS.map((preset) => (
          <button
            key={preset.key}
            onClick={() => handlePresetClick(preset.key)}
            className={cn(
              "px-3 py-1.5 text-sm transition-colors",
              value.preset === preset.key
                ? "bg-accent text-white"
                : "bg-bg-secondary text-text-secondary hover:text-text-primary"
            )}
          >
            {preset.key === "custom" ? (
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <ChevronDown className="w-3 h-3" />
              </span>
            ) : (
              preset.label
            )}
          </button>
        ))}
      </div>

      {/* Custom Date Range Popup */}
      {showCustom && (
        <div
          ref={customRef}
          className="absolute top-full right-0 mt-2 p-4 rounded-lg border border-transparent shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] bg-bg-card shadow-lg z-20"
        >
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Start</label>
              <input
                type="datetime-local"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-transparent shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] bg-bg-secondary text-text-primary focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">End</label>
              <input
                type="datetime-local"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-transparent shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] bg-bg-secondary text-text-primary focus:outline-none focus:border-accent"
              />
            </div>
            <button
              onClick={handleCustomApply}
              className="w-full px-4 py-2 text-sm font-medium rounded bg-accent text-white hover:bg-accent/90 transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
