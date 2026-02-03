"use client";

import React, { memo, useState, useMemo } from "react";
import type { HistoryDataPoint } from "@/hooks/useHistory";

// ============================================================================
// Types
// ============================================================================

interface TimelineSegment {
  /** State name */
  state: string;
  /** Start timestamp in ms */
  startTime: number;
  /** End timestamp in ms */
  endTime: number;
  /** Duration in ms */
  duration: number;
  /** Percentage width of total timeline */
  widthPercent: number;
  /** Color for the segment */
  color: string;
}

interface TimelineBarProps {
  /** History data points */
  data: HistoryDataPoint[];
  /** Bar height in pixels */
  height?: number;
  /** Show tooltip on hover */
  showTooltip?: boolean;
  /** Loading state */
  loading?: boolean;
  /** CSS class name */
  className?: string;
}

// ============================================================================
// Color Mapping
// ============================================================================

/**
 * State-to-color mapping for discrete states
 */
const stateColors: Record<string, string> = {
  on: "#22c55e", // green-500
  off: "#6b7280", // gray-500
  open: "#22c55e",
  closed: "#6b7280",
  locked: "#22c55e",
  unlocked: "#f59e0b", // amber-500
  home: "#22c55e",
  away: "#6b7280",
  unavailable: "#ef4444", // red-500
  unknown: "#9ca3af", // gray-400
};

/**
 * Get color for a given state
 */
function getStateColor(state: string): string {
  const lowerState = state.toLowerCase();
  return stateColors[lowerState] || "#9ca3af"; // default gray-400
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Format duration in human-readable format
 */
function formatDuration(durationMs: number): string {
  const seconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    const remainingHours = hours % 24;
    return remainingHours > 0
      ? `${days}d ${remainingHours}h`
      : `${days}d`;
  }
  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0
      ? `${hours}h ${remainingMinutes}m`
      : `${hours}h`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  return `${seconds}s`;
}

/**
 * Format timestamp for display
 */
function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Convert history data points to timeline segments
 */
function dataToSegments(data: HistoryDataPoint[]): TimelineSegment[] {
  if (!data || data.length === 0) {
    return [];
  }

  // Sort data by timestamp
  const sortedData = [...data].sort((a, b) => a.timestamp - b.timestamp);

  // Calculate total time range
  const startTime = sortedData[0].timestamp;
  const endTime = sortedData.length > 1
    ? sortedData[sortedData.length - 1].timestamp
    : Date.now();

  const totalDuration = endTime - startTime;

  if (totalDuration <= 0) {
    // Single point or invalid range - show full bar with single state
    return [{
      state: sortedData[0].state,
      startTime: sortedData[0].timestamp,
      endTime: Date.now(),
      duration: Date.now() - sortedData[0].timestamp,
      widthPercent: 100,
      color: getStateColor(sortedData[0].state),
    }];
  }

  const segments: TimelineSegment[] = [];

  for (let i = 0; i < sortedData.length; i++) {
    const current = sortedData[i];
    const next = sortedData[i + 1];

    // Segment ends at next point's start time, or at current time for last segment
    const segmentEndTime = next ? next.timestamp : Date.now();
    const segmentDuration = segmentEndTime - current.timestamp;

    // Calculate percentage width
    const widthPercent = (segmentDuration / totalDuration) * 100;

    // Skip zero-width segments
    if (widthPercent < 0.1) {
      continue;
    }

    segments.push({
      state: current.state,
      startTime: current.timestamp,
      endTime: segmentEndTime,
      duration: segmentDuration,
      widthPercent,
      color: getStateColor(current.state),
    });
  }

  return segments;
}

// ============================================================================
// Components
// ============================================================================

interface SegmentTooltipProps {
  segment: TimelineSegment;
  position: { x: number; y: number };
}

function SegmentTooltip({ segment, position }: SegmentTooltipProps) {
  return (
    <div
      className="fixed z-50 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 shadow-lg pointer-events-none"
      style={{
        left: position.x,
        top: position.y,
        transform: "translate(-50%, -100%) translateY(-8px)",
      }}
    >
      <p className="text-xs text-gray-400 mb-1">
        {formatTimestamp(segment.startTime)}
      </p>
      <div className="flex items-center gap-2">
        <div
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: segment.color }}
        />
        <span className="text-sm text-white font-medium capitalize">
          {segment.state}
        </span>
      </div>
      <p className="text-xs text-gray-400 mt-1">
        Duration: {formatDuration(segment.duration)}
      </p>
    </div>
  );
}

/**
 * TimelineBar component for visualizing discrete state changes
 *
 * Renders a horizontal bar with colored segments representing state durations.
 * Each segment is color-coded based on the state (on/off, open/closed, etc.)
 *
 * @example
 * ```tsx
 * <TimelineBar
 *   data={historyData}
 *   height={24}
 *   showTooltip={true}
 * />
 * ```
 */
export const TimelineBar = memo(function TimelineBar({
  data,
  height = 24,
  showTooltip = true,
  loading = false,
  className = "",
}: TimelineBarProps) {
  const [hoveredSegment, setHoveredSegment] = useState<TimelineSegment | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  // Convert data to segments
  const segments = useMemo(() => dataToSegments(data), [data]);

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
  if (!data || data.length === 0 || segments.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-800/50 rounded ${className}`}
        style={{ height }}
      >
        <span className="text-xs text-gray-500">No history data</span>
      </div>
    );
  }

  const handleMouseMove = (
    event: React.MouseEvent<HTMLDivElement>,
    segment: TimelineSegment
  ) => {
    if (!showTooltip) return;

    setTooltipPosition({
      x: event.clientX,
      y: event.clientY,
    });
    setHoveredSegment(segment);
  };

  const handleMouseLeave = () => {
    setHoveredSegment(null);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Timeline bar container */}
      <div
        className="flex w-full rounded overflow-hidden"
        style={{ height }}
        role="img"
        aria-label="State timeline"
      >
        {segments.map((segment, index) => (
          <div
            key={`${segment.startTime}-${index}`}
            className="transition-opacity duration-150 hover:opacity-80 cursor-default"
            style={{
              width: `${segment.widthPercent}%`,
              backgroundColor: segment.color,
              minWidth: segment.widthPercent > 0.5 ? "2px" : "1px",
            }}
            onMouseMove={(e) => handleMouseMove(e, segment)}
            onMouseLeave={handleMouseLeave}
            title={showTooltip ? undefined : `${segment.state} - ${formatDuration(segment.duration)}`}
          />
        ))}
      </div>

      {/* Tooltip */}
      {showTooltip && hoveredSegment && (
        <SegmentTooltip
          segment={hoveredSegment}
          position={tooltipPosition}
        />
      )}
    </div>
  );
});

TimelineBar.displayName = "TimelineBar";
