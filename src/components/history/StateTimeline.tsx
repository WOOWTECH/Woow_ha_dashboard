"use client";

import React, { useMemo, useState } from "react";
import { format } from "date-fns";
import type { HistoryState } from "@/stores/types";
import { computeTimeSegments, getStateColor, type TimelineSegment } from "@/lib/utils/historyUtils";
import { cn } from "@/lib/utils/cn";

interface StateTimelineProps {
  states: HistoryState[];
  height?: number;
  className?: string;
}

export function StateTimeline({ states, height = 40, className }: StateTimelineProps) {
  const [hoveredSegment, setHoveredSegment] = useState<TimelineSegment | null>(null);

  // Guard against null/undefined states
  const segments = useMemo(
    () => (states?.length ? computeTimeSegments(states) : []),
    [states]
  );

  if (segments.length === 0) {
    return (
      <div
        className={cn(
          "w-full flex items-center justify-center text-text-secondary text-sm rounded-lg bg-bg-secondary",
          className
        )}
        style={{ height }}
      >
        No data available
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {/* Timeline bar */}
      <div
        className="relative w-full rounded-lg overflow-hidden bg-bg-secondary"
        style={{ height }}
      >
        {segments.map((seg, i) => (
          <div
            key={i}
            className="absolute top-0 h-full transition-opacity cursor-pointer"
            style={{
              left: `${seg.startPercent}%`,
              width: `${Math.max(seg.widthPercent, 0.5)}%`,
              backgroundColor: getStateColor(seg.state),
              opacity: hoveredSegment === seg ? 1 : 0.8,
            }}
            onMouseEnter={() => setHoveredSegment(seg)}
            onMouseLeave={() => setHoveredSegment(null)}
          />
        ))}
      </div>

      {/* Tooltip */}
      {hoveredSegment && (
        <div className="mt-2 p-2 rounded-lg bg-bg-card border border-border text-sm">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: getStateColor(hoveredSegment.state) }}
            />
            <span className="font-medium text-text-primary capitalize">
              {hoveredSegment.state}
            </span>
          </div>
          <div className="text-text-secondary text-xs mt-1">
            <div>Duration: {hoveredSegment.duration}</div>
            <div>
              {format(hoveredSegment.startTime, "MMM d, HH:mm")} -{" "}
              {format(hoveredSegment.endTime, "HH:mm")}
            </div>
          </div>
        </div>
      )}

      {/* Time labels */}
      <div className="flex justify-between text-xs text-text-secondary mt-1 px-1">
        <span>{format(segments[0]?.startTime || Date.now(), "HH:mm")}</span>
        <span>{format(segments[segments.length - 1]?.endTime || Date.now(), "HH:mm")}</span>
      </div>
    </div>
  );
}
