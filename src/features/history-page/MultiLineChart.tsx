"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { format } from "date-fns";
import { EntityHistory, toChartData, downsample, isNumericHistory } from "./useMultiEntityHistory";
import { cn } from "@/lib/utils/cn";

interface MultiLineChartProps {
  histories: EntityHistory[];
  entityNames: Record<string, string>;
  height?: number;
  className?: string;
}

// Colors for different entities
const CHART_COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#84cc16", // lime
  "#f97316", // orange
  "#6366f1", // indigo
];

export function MultiLineChart({
  histories,
  entityNames,
  height = 300,
  className,
}: MultiLineChartProps) {
  // Filter to only numeric histories
  const numericHistories = useMemo(
    () => histories.filter((h) => isNumericHistory(h.states)),
    [histories]
  );

  // Merge all data points into unified timeline
  const chartData = useMemo(() => {
    if (numericHistories.length === 0) return [];

    // Get all unique timestamps
    const allTimestamps = new Set<number>();
    const entityData: Record<string, Map<number, number>> = {};

    for (const history of numericHistories) {
      const data = downsample(toChartData(history.states), 200);
      entityData[history.entityId] = new Map();

      for (const point of data) {
        allTimestamps.add(point.time);
        entityData[history.entityId].set(point.time, point.value);
      }
    }

    // Sort timestamps
    const sortedTimes = Array.from(allTimestamps).sort((a, b) => a - b);

    // Create unified data points
    return sortedTimes.map((time) => {
      const point: Record<string, number> = { time };
      for (const entityId of Object.keys(entityData)) {
        // Find closest value (interpolate if needed)
        const value = entityData[entityId].get(time);
        if (value !== undefined) {
          point[entityId] = value;
        }
      }
      return point;
    });
  }, [numericHistories]);

  if (numericHistories.length === 0) {
    return (
      <div
        className={cn(
          "w-full flex items-center justify-center text-text-secondary text-sm bg-bg-secondary rounded-lg",
          className
        )}
        style={{ height }}
      >
        No numeric data to display
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 10, left: 50 }}>
          <XAxis
            dataKey="time"
            tickFormatter={(t) => format(t, "MMM d HH:mm")}
            tick={{ fontSize: 11, fill: "var(--color-text-secondary)" }}
            tickLine={false}
            axisLine={{ stroke: "var(--color-border)" }}
            minTickGap={60}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-text-secondary)" }}
            tickLine={false}
            axisLine={{ stroke: "var(--color-border)" }}
            width={45}
            domain={["auto", "auto"]}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-bg-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            labelStyle={{ color: "var(--color-text-secondary)", marginBottom: "4px" }}
            labelFormatter={(t) => format(t, "MMM d, yyyy HH:mm:ss")}
            formatter={(value, name) => [
              typeof value === "number" ? value.toFixed(2) : String(value ?? ""),
              entityNames[String(name)] || String(name),
            ]}
          />

          <Legend
            formatter={(value) => entityNames[value] || value}
            wrapperStyle={{ fontSize: "12px" }}
          />

          {numericHistories.map((history, index) => (
            <Line
              key={history.entityId}
              type="monotone"
              dataKey={history.entityId}
              stroke={CHART_COLORS[index % CHART_COLORS.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: CHART_COLORS[index % CHART_COLORS.length],
                stroke: "var(--color-bg-card)",
                strokeWidth: 2,
              }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
