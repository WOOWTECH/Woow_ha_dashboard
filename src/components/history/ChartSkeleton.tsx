"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

interface ChartSkeletonProps {
  height?: number;
  className?: string;
}

export function ChartSkeleton({ height = 120, className }: ChartSkeletonProps) {
  return (
    <div
      className={cn(
        "w-full rounded-lg bg-bg-secondary animate-pulse",
        className
      )}
      style={{ height }}
    >
      <div className="flex items-end justify-around h-full p-2 gap-1">
        {/* Simulated bars */}
        {[40, 60, 35, 80, 55, 70, 45, 65, 50, 75].map((h, i) => (
          <div
            key={i}
            className="w-full bg-bg-primary/50 rounded-t"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}
