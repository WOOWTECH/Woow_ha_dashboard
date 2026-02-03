"use client";

import React from "react";
import type { DeviceRegistryEntry, AreaRegistryEntry } from "@/stores/types";
import { Cpu, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface DeviceHeaderProps {
  device: DeviceRegistryEntry;
  area?: AreaRegistryEntry;
  entityCount: number;
  className?: string;
}

export function DeviceHeader({ device, area, entityCount, className }: DeviceHeaderProps) {
  const displayName = device.name_by_user || device.name || "Unknown Device";
  const isDisabled = device.disabled_by !== null;

  return (
    <div className={cn("flex items-start gap-4", className)}>
      {/* Icon */}
      <div
        className={cn(
          "p-3 rounded-xl",
          isDisabled ? "bg-yellow-500/20" : "bg-accent/20"
        )}
      >
        <Cpu className={cn(
          "w-8 h-8",
          isDisabled ? "text-yellow-500" : "text-accent"
        )} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h2 className="text-xl font-semibold text-text-primary truncate">
          {displayName}
        </h2>

        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {device.manufacturer && (
            <span className="text-sm text-text-secondary">
              {device.manufacturer}
            </span>
          )}
          {device.manufacturer && device.model && (
            <span className="text-text-secondary">·</span>
          )}
          {device.model && (
            <span className="text-sm text-text-secondary">
              {device.model}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 mt-1">
          <span className="text-sm text-text-secondary">
            {entityCount} {entityCount === 1 ? "entity" : "entities"}
          </span>
          {area && (
            <>
              <span className="text-text-secondary">·</span>
              <span className="text-sm text-text-secondary">
                {area.name}
              </span>
            </>
          )}
        </div>

        {isDisabled && (
          <div className="flex items-center gap-1 mt-2 text-yellow-500">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs">
              Disabled by {device.disabled_by}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
