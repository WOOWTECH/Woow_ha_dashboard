"use client";

import { useState, useMemo } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { TimeRange } from "@/hooks/useHistory";

interface DateRangePickerProps {
  startDate: Date;
  endDate: Date;
  onRangeChange: (start: Date, end: Date) => void;
  className?: string;
}

type PresetKey = TimeRange | "custom";

interface Preset {
  key: PresetKey;
  label: string;
  getRange: () => { start: Date; end: Date };
}

const PRESETS: Preset[] = [
  {
    key: "24h",
    label: "Last 24 hours",
    getRange: () => ({
      start: new Date(Date.now() - 24 * 60 * 60 * 1000),
      end: new Date(),
    }),
  },
  {
    key: "7d",
    label: "Last 7 days",
    getRange: () => ({
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      end: new Date(),
    }),
  },
  {
    key: "30d",
    label: "Last 30 days",
    getRange: () => ({
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      end: new Date(),
    }),
  },
  {
    key: "custom",
    label: "Custom range",
    getRange: () => ({
      start: new Date(Date.now() - 24 * 60 * 60 * 1000),
      end: new Date(),
    }),
  },
];

export function DateRangePicker({
  startDate,
  endDate,
  onRangeChange,
  className,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustom, setShowCustom] = useState(false);

  // Determine active preset based on duration
  const activePreset = useMemo((): PresetKey => {
    const diffMs = endDate.getTime() - startDate.getTime();
    const hours = diffMs / (60 * 60 * 1000);

    if (Math.abs(hours - 24) < 1) return "24h";
    if (Math.abs(hours - 24 * 7) < 24) return "7d";
    if (Math.abs(hours - 24 * 30) < 24) return "30d";

    return "custom";
  }, [startDate, endDate]);

  const handlePresetClick = (preset: Preset) => {
    if (preset.key === "custom") {
      setShowCustom(true);
    } else {
      const { start, end } = preset.getRange();
      onRangeChange(start, end);
      setShowCustom(false);
      setIsOpen(false);
    }
  };

  const handleCustomApply = (start: Date, end: Date) => {
    onRangeChange(start, end);
    setIsOpen(false);
  };

  const formatDateRange = () => {
    if (activePreset !== "custom") {
      const preset = PRESETS.find((p) => p.key === activePreset);
      return preset?.label || "Select range";
    }

    const formatDate = (d: Date) =>
      d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  };

  return (
    <div className={cn("relative", className)}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
          "bg-bg-secondary hover:bg-bg-tertiary",
          "text-text-primary text-sm font-medium"
        )}
      >
        <Calendar className="w-4 h-4 text-text-secondary" />
        <span>{formatDateRange()}</span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-text-secondary transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div className="absolute top-full left-0 mt-2 z-20 w-72 rounded-[20px] border border-transparent bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] overflow-hidden">
            {/* Presets */}
            <div className="p-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  onClick={() => handlePresetClick(preset)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                    activePreset === preset.key
                      ? "bg-accent/10 text-accent"
                      : "text-text-primary hover:bg-bg-secondary"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom Date Picker */}
            {showCustom && (
              <CustomDatePicker
                initialStart={startDate}
                initialEnd={endDate}
                onApply={handleCustomApply}
                onCancel={() => setShowCustom(false)}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

interface CustomDatePickerProps {
  initialStart: Date;
  initialEnd: Date;
  onApply: (start: Date, end: Date) => void;
  onCancel: () => void;
}

function CustomDatePicker({
  initialStart,
  initialEnd,
  onApply,
  onCancel,
}: CustomDatePickerProps) {
  const [start, setStart] = useState(formatDateForInput(initialStart));
  const [end, setEnd] = useState(formatDateForInput(initialEnd));

  const handleApply = () => {
    const startDate = new Date(start);
    const endDate = new Date(end);

    // Add time to end date (end of day)
    endDate.setHours(23, 59, 59, 999);

    if (startDate <= endDate) {
      onApply(startDate, endDate);
    }
  };

  return (
    <div className="p-4 space-y-4 bg-black/[0.02] dark:bg-white/[0.02]">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-text-secondary mb-1">
            Start Date
          </label>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-full px-3 py-2 bg-bg-secondary rounded-lg text-sm text-text-primary
                       border border-transparent shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-text-secondary mb-1">
            End Date
          </label>
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="w-full px-3 py-2 bg-bg-secondary rounded-lg text-sm text-text-primary
                       border border-transparent shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.15)] focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleApply}
          className="px-3 py-1.5 text-sm bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
        >
          Apply
        </button>
      </div>
    </div>
  );
}

function formatDateForInput(date: Date): string {
  return date.toISOString().split("T")[0];
}
