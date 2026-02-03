"use client";

import React, { memo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  Tooltip,
  YAxis,
} from "recharts";
import type { HistoryDataPoint } from "@/hooks/useHistory";
import { ChartTooltip, chartColors, sampleData } from "./ChartTooltip";

interface MiniChartProps {
  /** History data points */
  data: HistoryDataPoint[];
  /** Unit of measurement */
  unit?: string;
  /** Whether data is continuous (sensor) or discrete (binary) */
  isContinuous?: boolean;
  /** Chart height in pixels */
  height?: number;
  /** Chart color */
  color?: string;
  /** Show tooltip on hover */
  showTooltip?: boolean;
  /** Loading state */
  loading?: boolean;
  /** CSS class name */
  className?: string;
}

/**
 * Compact sparkline chart for entity history
 * Used in EntityMoreInfo modal History tab
 */
export const MiniChart = memo(function MiniChart({
  data,
  unit,
  isContinuous = true,
  height = 80,
  color = chartColors.primary,
  showTooltip = true,
  loading = false,
  className = "",
}: MiniChartProps) {
  // Handle loading state
  if (loading) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-800/50 rounded animate-pulse ${className}`}
        style={{ height }}
      >
        <span className="text-xs text-gray-500">Loading...</span>
      </div>
    );
  }

  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-800/50 rounded ${className}`}
        style={{ height }}
      >
        <span className="text-xs text-gray-500">No history data</span>
      </div>
    );
  }

  // Sample data for performance
  const chartData = sampleData(data, 200);

  // Filter out null values for domain calculation
  const validValues = chartData
    .map((d) => d.value)
    .filter((v): v is number => v !== null);

  const minValue = validValues.length > 0 ? Math.min(...validValues) : 0;
  const maxValue = validValues.length > 0 ? Math.max(...validValues) : 1;

  // Add padding to domain
  const padding = (maxValue - minValue) * 0.1 || 1;
  const domain: [number, number] = [
    Math.floor(minValue - padding),
    Math.ceil(maxValue + padding),
  ];

  if (isContinuous) {
    return (
      <div className={className} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
            <defs>
              <linearGradient id={`miniGradient-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis domain={domain} hide />
            {showTooltip && (
              <Tooltip
                content={<ChartTooltip unit={unit} />}
                cursor={{ stroke: chartColors.grid, strokeWidth: 1 }}
              />
            )}
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#miniGradient-${color.replace("#", "")})`}
              isAnimationActive={false}
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Discrete data - step chart
  return (
    <div className={className} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <YAxis domain={[-0.1, 1.1]} hide />
          {showTooltip && (
            <Tooltip
              content={<ChartTooltip showState />}
              cursor={{ stroke: chartColors.grid, strokeWidth: 1 }}
            />
          )}
          <Line
            type="stepAfter"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

MiniChart.displayName = "MiniChart";
