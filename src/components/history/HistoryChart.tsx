"use client";

import React, { useEffect } from "react";
import type { Connection } from "home-assistant-js-websocket";
import { useHistoryStore, useEntityHistory, useHistoryLoading, useHistoryError } from "@/stores";
import { isNumericHistory } from "@/lib/utils/historyUtils";
import { NumericChart } from "./NumericChart";
import { StateTimeline } from "./StateTimeline";
import { ChartSkeleton } from "./ChartSkeleton";
import { cn } from "@/lib/utils/cn";
import { AlertCircle, RefreshCw } from "lucide-react";

interface HistoryChartProps {
  entityId: string;
  connection: Connection | null;
  height?: number;
  showAxis?: boolean;
  showStats?: boolean;
  timeRange?: number; // hours
  unit?: string;
  className?: string;
}

export function HistoryChart({
  entityId,
  connection,
  height = 120,
  showAxis = false,
  showStats = false,
  timeRange = 24,
  unit,
  className,
}: HistoryChartProps) {
  const fetchHistory = useHistoryStore((s) => s.fetchHistory);
  const isStale = useHistoryStore((s) => s.isStale);
  const clearCache = useHistoryStore((s) => s.clearCache);

  const states = useEntityHistory(entityId);
  const loading = useHistoryLoading(entityId);
  const error = useHistoryError(entityId);

  // Fetch history on mount or when stale
  useEffect(() => {
    if (connection && (states.length === 0 || isStale(entityId))) {
      fetchHistory(connection, entityId, timeRange).catch(() => {
        // Error is handled in the store
      });
    }
  }, [connection, entityId, timeRange, fetchHistory, isStale, states.length]);

  const handleRefresh = () => {
    if (connection) {
      clearCache(entityId);
      fetchHistory(connection, entityId, timeRange).catch(() => {
        // Error is handled in the store
      });
    }
  };

  // Loading state
  if (loading && states.length === 0) {
    return <ChartSkeleton height={height} className={className} />;
  }

  // Error state
  if (error && states.length === 0) {
    return (
      <div
        className={cn(
          "w-full flex flex-col items-center justify-center text-text-secondary text-sm rounded-lg bg-bg-secondary",
          className
        )}
        style={{ height }}
      >
        <AlertCircle className="w-5 h-5 mb-2 text-yellow-500" />
        <span>Failed to load history</span>
        <button
          onClick={handleRefresh}
          className="mt-2 text-xs text-accent hover:underline flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" />
          Retry
        </button>
      </div>
    );
  }

  // No data
  if (states.length === 0) {
    return (
      <div
        className={cn(
          "w-full flex items-center justify-center text-text-secondary text-sm rounded-lg bg-bg-secondary",
          className
        )}
        style={{ height }}
      >
        No history data
      </div>
    );
  }

  // Choose chart type based on data
  const isNumeric = isNumericHistory(states);

  return (
    <div className={cn("relative", className)}>
      {/* Refresh indicator */}
      {loading && (
        <div className="absolute top-1 right-1 z-10">
          <RefreshCw className="w-3 h-3 text-text-secondary animate-spin" />
        </div>
      )}

      {isNumeric ? (
        <NumericChart
          states={states}
          height={height}
          showAxis={showAxis}
          showStats={showStats}
          unit={unit}
        />
      ) : (
        <StateTimeline states={states} height={height > 60 ? 40 : height} />
      )}
    </div>
  );
}
