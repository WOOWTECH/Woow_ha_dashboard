"use client";

import React, { memo, useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import type { EntityHistory, HistoryDataPoint } from "@/hooks/useHistory";
import { ChartTooltip, chartColors, getEntityColor, sampleData } from "./ChartTooltip";

interface HistoryChartProps {
  /** Array of entity histories to display */
  entities: EntityHistory[];
  /** Chart height in pixels */
  height?: number;
  /** Show legend */
  showLegend?: boolean;
  /** Show grid lines */
  showGrid?: boolean;
  /** Loading state */
  loading?: boolean;
  /** CSS class name */
  className?: string;
}

interface MergedDataPoint {
  timestamp: number;
  time: string;
  [key: string]: number | string | null;
}

/**
 * Full-featured history chart for multiple entities
 * Used in Global History page
 */
export const HistoryChart = memo(function HistoryChart({
  entities,
  height = 300,
  showLegend = true,
  showGrid = true,
  loading = false,
  className = "",
}: HistoryChartProps) {
  // Merge and sample data from all entities
  const { chartData, yDomain, entityInfo } = useMemo(() => {
    if (!entities || entities.length === 0) {
      return { chartData: [], yDomain: [0, 1] as [number, number], entityInfo: [] };
    }

    // Collect all timestamps
    const timestampSet = new Set<number>();
    entities.forEach((entity) => {
      entity.data.forEach((d) => timestampSet.add(d.timestamp));
    });

    // Sort timestamps
    const timestamps = Array.from(timestampSet).sort((a, b) => a - b);

    // Sample if too many points
    const sampledTimestamps = sampleData(timestamps, 500);

    // Create merged data points
    const merged: MergedDataPoint[] = sampledTimestamps.map((timestamp) => {
      const point: MergedDataPoint = {
        timestamp,
        time: formatTime(timestamp),
      };

      entities.forEach((entity) => {
        // Find closest data point for this timestamp
        const closest = findClosestDataPoint(entity.data, timestamp);
        point[entity.entity_id] = closest?.value ?? null;
        point[`${entity.entity_id}_state`] = closest?.state ?? "";
      });

      return point;
    });

    // Calculate Y domain
    let minVal = Infinity;
    let maxVal = -Infinity;

    entities.forEach((entity) => {
      entity.data.forEach((d) => {
        if (d.value !== null) {
          minVal = Math.min(minVal, d.value);
          maxVal = Math.max(maxVal, d.value);
        }
      });
    });

    // Handle edge cases
    if (!isFinite(minVal)) minVal = 0;
    if (!isFinite(maxVal)) maxVal = 1;

    const padding = (maxVal - minVal) * 0.1 || 1;
    const domain: [number, number] = [
      Math.floor(minVal - padding),
      Math.ceil(maxVal + padding),
    ];

    // Entity info for legend
    const info = entities.map((entity, index) => ({
      entity_id: entity.entity_id,
      name: entity.name || entity.entity_id.split(".")[1],
      color: getEntityColor(index),
      unit: entity.unit,
      isContinuous: entity.isContinuous,
    }));

    return { chartData: merged, yDomain: domain, entityInfo: info };
  }, [entities]);

  // Handle loading state
  if (loading) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-800/50 rounded-lg animate-pulse ${className}`}
        style={{ height }}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-400">Loading history...</span>
        </div>
      </div>
    );
  }

  // Handle empty data
  if (!entities || entities.length === 0 || chartData.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-800/50 rounded-lg ${className}`}
        style={{ height }}
      >
        <div className="text-center">
          <svg
            className="w-12 h-12 mx-auto text-gray-600 mb-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <p className="text-sm text-gray-500">No history data available</p>
          <p className="text-xs text-gray-600 mt-1">Select entities to view their history</p>
        </div>
      </div>
    );
  }

  // Check if all entities are discrete (binary)
  const allDiscrete = entityInfo.every((e) => !e.isContinuous);

  return (
    <div className={className} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 30, bottom: 10, left: 10 }}>
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={chartColors.grid}
              opacity={0.5}
            />
          )}
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={formatAxisTime}
            stroke={chartColors.text}
            fontSize={11}
            tickLine={{ stroke: chartColors.grid }}
            axisLine={{ stroke: chartColors.grid }}
          />
          <YAxis
            domain={allDiscrete ? [-0.1, 1.1] : yDomain}
            stroke={chartColors.text}
            fontSize={11}
            tickLine={{ stroke: chartColors.grid }}
            axisLine={{ stroke: chartColors.grid }}
            tickFormatter={allDiscrete ? formatBinaryTick : undefined}
            width={allDiscrete ? 40 : 60}
          />
          <Tooltip
            content={
              <ChartTooltip
                unit={entityInfo[0]?.unit}
                showState={allDiscrete}
              />
            }
            cursor={{ stroke: chartColors.text, strokeWidth: 1, strokeDasharray: "3 3" }}
          />
          {showLegend && entityInfo.length > 1 && (
            <Legend
              wrapperStyle={{ paddingTop: 10 }}
              formatter={(value: string) => {
                const info = entityInfo.find((e) => e.entity_id === value);
                return (
                  <span className="text-xs text-gray-300">
                    {info?.name || value}
                  </span>
                );
              }}
            />
          )}
          {entityInfo.map((entity, index) => (
            <Line
              key={entity.entity_id}
              type={entity.isContinuous ? "monotone" : "stepAfter"}
              dataKey={entity.entity_id}
              name={entity.entity_id}
              stroke={entity.color}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

HistoryChart.displayName = "HistoryChart";

// Helper functions

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAxisTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (24 * 60 * 60 * 1000));

  if (diffDays === 0) {
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatBinaryTick(value: number): string {
  if (value >= 0.9) return "On";
  if (value <= 0.1) return "Off";
  return "";
}

function findClosestDataPoint(
  data: HistoryDataPoint[],
  timestamp: number
): HistoryDataPoint | null {
  if (data.length === 0) return null;

  // Binary search for efficiency
  let left = 0;
  let right = data.length - 1;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (data[mid].timestamp < timestamp) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  // Return the closest point that is <= timestamp (state at that time)
  if (data[left].timestamp > timestamp && left > 0) {
    return data[left - 1];
  }

  return data[left];
}

/**
 * Single entity history chart (convenience wrapper)
 */
interface SingleHistoryChartProps {
  data: HistoryDataPoint[];
  unit?: string;
  name?: string;
  isContinuous?: boolean;
  height?: number;
  loading?: boolean;
  className?: string;
}

export const SingleHistoryChart = memo(function SingleHistoryChart({
  data,
  unit,
  name,
  isContinuous = true,
  height = 300,
  loading = false,
  className = "",
}: SingleHistoryChartProps) {
  const entity: EntityHistory = {
    entity_id: "data",
    domain: isContinuous ? "sensor" : "binary_sensor",
    data,
    unit,
    name,
    isContinuous,
  };

  return (
    <HistoryChart
      entities={[entity]}
      height={height}
      loading={loading}
      showLegend={false}
      className={className}
    />
  );
});

SingleHistoryChart.displayName = "SingleHistoryChart";
