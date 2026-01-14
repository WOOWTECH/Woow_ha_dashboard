"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { format } from "date-fns";
import type { HistoryState } from "@/stores/types";
import { toChartData, downsample, calculateStats } from "@/lib/utils/historyUtils";
import { cn } from "@/lib/utils/cn";

interface NumericChartProps {
  states: HistoryState[];
  height?: number;
  showAxis?: boolean;
  showStats?: boolean;
  unit?: string;
  className?: string;
}

export function NumericChart({
  states,
  height = 120,
  showAxis = false,
  showStats = false,
  unit = "",
  className,
}: NumericChartProps) {
  const chartData = useMemo(() => {
    const data = toChartData(states);
    // Downsample if too many points
    return downsample(data, 200);
  }, [states]);

  const stats = useMemo(() => calculateStats(states), [states]);

  if (chartData.length === 0) {
    return (
      <div
        className={cn(
          "w-full flex items-center justify-center text-text-secondary text-sm",
          className
        )}
        style={{ height }}
      >
        No data available
      </div>
    );
  }

  const formatValue = (value: number) => {
    const formatted = Number.isInteger(value) ? value.toString() : value.toFixed(1);
    return unit ? `${formatted}${unit}` : formatted;
  };

  return (
    <div className={cn("w-full", className)}>
      {showStats && stats && (
        <div className="flex justify-between text-xs text-text-secondary mb-2 px-1">
          <span>Min: {formatValue(stats.min)}</span>
          <span>Avg: {formatValue(stats.avg)}</span>
          <span>Max: {formatValue(stats.max)}</span>
        </div>
      )}

      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: showAxis ? 40 : 5 }}>
          {showAxis && (
            <>
              <XAxis
                dataKey="time"
                tickFormatter={(t) => format(t, "HH:mm")}
                tick={{ fontSize: 10, fill: "var(--color-text-secondary)" }}
                tickLine={false}
                axisLine={false}
                minTickGap={50}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "var(--color-text-secondary)" }}
                tickLine={false}
                axisLine={false}
                width={35}
                domain={["auto", "auto"]}
                tickFormatter={(v) => formatValue(v)}
              />
            </>
          )}

          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-bg-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            labelStyle={{ color: "var(--color-text-secondary)" }}
            labelFormatter={(t) => format(t, "MMM d, HH:mm:ss")}
            formatter={(value) => [formatValue(value as number), "Value"]}
          />

          {stats && (
            <ReferenceLine
              y={stats.avg}
              stroke="var(--color-text-secondary)"
              strokeDasharray="3 3"
              strokeOpacity={0.5}
            />
          )}

          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
            </linearGradient>
          </defs>

          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--color-accent)"
            strokeWidth={2}
            fill="url(#colorValue)"
            dot={false}
            activeDot={{
              r: 4,
              fill: "var(--color-accent)",
              stroke: "var(--color-bg-card)",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
