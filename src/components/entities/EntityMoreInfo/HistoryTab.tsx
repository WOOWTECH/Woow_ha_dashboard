"use client";

import { useState, useMemo } from "react";
import type { Connection } from "home-assistant-js-websocket";
import type { HassEntity } from "@/types/ha";
import { useHistoryWithRange, type TimeRange } from "@/hooks/useHistory";
import { MiniChart } from "@/components/charts";
import { cn } from "@/lib/utils/cn";

interface HistoryTabProps {
  entity: HassEntity;
  connection: Connection | null;
}

const TIME_RANGES: { value: TimeRange; label: string }[] = [
  { value: "1h", label: "1h" },
  { value: "6h", label: "6h" },
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
];

export function HistoryTab({ entity, connection }: HistoryTabProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("24h");

  // Get entity metadata
  const entityMeta = useMemo(
    () => ({
      [entity.entity_id]: {
        name: entity.attributes.friendly_name || entity.entity_id,
        unit: entity.attributes.unit_of_measurement as string | undefined,
      },
    }),
    [entity.entity_id, entity.attributes.friendly_name, entity.attributes.unit_of_measurement]
  );

  // Fetch history data
  const { history, loading, error } = useHistoryWithRange(
    connection,
    entity.entity_id,
    timeRange,
    { entityMeta }
  );

  const entityHistory = history[0];
  const domain = entity.entity_id.split(".")[0];

  // Determine if continuous based on domain
  const isContinuous = ["sensor", "number", "input_number", "counter"].includes(domain);

  return (
    <div className="space-y-4">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">Time Range</span>
        <div className="flex rounded-lg bg-bg-secondary p-1 gap-1">
          {TIME_RANGES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setTimeRange(value)}
              className={cn(
                "px-3 py-1 text-sm rounded-md transition-colors",
                timeRange === value
                  ? "bg-accent text-white"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-bg-secondary rounded-xl p-4">
        {error ? (
          <div className="flex flex-col items-center justify-center py-8">
            <svg
              className="w-10 h-10 text-red-500 mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p className="text-sm text-text-secondary">Failed to load history</p>
            <p className="text-xs text-text-tertiary mt-1">{error}</p>
          </div>
        ) : (
          <>
            <MiniChart
              data={entityHistory?.data || []}
              unit={entityHistory?.unit}
              isContinuous={isContinuous}
              height={120}
              loading={loading}
              showTooltip={true}
            />

            {/* Stats Summary */}
            {entityHistory && entityHistory.data.length > 0 && !loading && (
              <div className="mt-4 pt-4 bg-black/[0.02] dark:bg-white/[0.02] -mx-4 px-4 pb-4 grid grid-cols-3 gap-4">
                <StatItem
                  label="Min"
                  value={getMinValue(entityHistory.data)}
                  unit={entityHistory.unit}
                  isContinuous={isContinuous}
                />
                <StatItem
                  label="Max"
                  value={getMaxValue(entityHistory.data)}
                  unit={entityHistory.unit}
                  isContinuous={isContinuous}
                />
                <StatItem
                  label="Changes"
                  value={entityHistory.data.length.toString()}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Data Info */}
      {entityHistory && !loading && !error && (
        <p className="text-xs text-text-tertiary text-center">
          {entityHistory.data.length} data points in the last {getTimeRangeLabel(timeRange)}
        </p>
      )}
    </div>
  );
}

interface StatItemProps {
  label: string;
  value: string;
  unit?: string;
  isContinuous?: boolean;
}

function StatItem({ label, value, unit, isContinuous = true }: StatItemProps) {
  const displayValue = isContinuous && unit ? `${value} ${unit}` : value;

  return (
    <div className="text-center">
      <p className="text-xs text-text-tertiary">{label}</p>
      <p className="text-sm font-medium text-text-primary">{displayValue}</p>
    </div>
  );
}

function getMinValue(data: { value: number | null; state: string }[]): string {
  const values = data.map((d) => d.value).filter((v): v is number => v !== null);
  if (values.length === 0) return "N/A";
  const min = Math.min(...values);
  return Number.isInteger(min) ? min.toString() : min.toFixed(1);
}

function getMaxValue(data: { value: number | null; state: string }[]): string {
  const values = data.map((d) => d.value).filter((v): v is number => v !== null);
  if (values.length === 0) return "N/A";
  const max = Math.max(...values);
  return Number.isInteger(max) ? max.toString() : max.toFixed(1);
}

function getTimeRangeLabel(range: TimeRange): string {
  switch (range) {
    case "1h":
      return "hour";
    case "6h":
      return "6 hours";
    case "24h":
      return "24 hours";
    case "7d":
      return "7 days";
    default:
      return range;
  }
}
