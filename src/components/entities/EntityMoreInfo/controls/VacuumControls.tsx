"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Button } from "@/components/ui";
import { VacuumFeatures, hasFeature } from "@/lib/ha/features";
import { Play, Pause, Square, Home, MapPin, Battery, Gauge } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface VacuumControlsProps {
  entity: HassEntity;
  features: number;
}

export function VacuumControls({ entity, features }: VacuumControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const state = entity.state;
  const batteryLevel = entity.attributes.battery_level as number | undefined;
  const fanSpeed = entity.attributes.fan_speed as string | undefined;
  const fanSpeedList = entity.attributes.fan_speed_list as string[] | undefined;
  const status = entity.attributes.status as string | undefined;

  const canStart = hasFeature(features, VacuumFeatures.START);
  const canPause = hasFeature(features, VacuumFeatures.PAUSE);
  const canStop = hasFeature(features, VacuumFeatures.STOP);
  const canReturnHome = hasFeature(features, VacuumFeatures.RETURN_HOME);
  const canLocate = hasFeature(features, VacuumFeatures.LOCATE);
  const canFanSpeed = hasFeature(features, VacuumFeatures.FAN_SPEED);
  const canCleanSpot = hasFeature(features, VacuumFeatures.CLEAN_SPOT);

  const isCleaning = state === "cleaning";
  const isPaused = state === "paused";
  const isDocked = state === "docked";
  const isReturning = state === "returning";

  const handleStart = async () => {
    setIsUpdating(true);
    try {
      await callService("vacuum", "start", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handlePause = async () => {
    setIsUpdating(true);
    try {
      await callService("vacuum", "pause", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleStop = async () => {
    setIsUpdating(true);
    try {
      await callService("vacuum", "stop", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleReturnHome = async () => {
    setIsUpdating(true);
    try {
      await callService("vacuum", "return_to_base", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleLocate = async () => {
    setIsUpdating(true);
    try {
      await callService("vacuum", "locate", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleCleanSpot = async () => {
    setIsUpdating(true);
    try {
      await callService("vacuum", "clean_spot", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleFanSpeedChange = async (speed: string) => {
    setIsUpdating(true);
    try {
      await callService(
        "vacuum",
        "set_fan_speed",
        { fan_speed: speed },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Status Display */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-bg-primary">
        <div>
          <p className="text-lg font-medium text-text-primary capitalize">
            {state.replace(/_/g, " ")}
          </p>
          {status && (
            <p className="text-sm text-text-secondary">{status}</p>
          )}
        </div>
        {batteryLevel !== undefined && (
          <div className="flex items-center gap-1 text-text-secondary">
            <Battery className={cn(
              "w-5 h-5",
              batteryLevel <= 20 && "text-red-500",
              batteryLevel > 20 && batteryLevel <= 50 && "text-yellow-500",
              batteryLevel > 50 && "text-green-500"
            )} />
            <span>{batteryLevel}%</span>
          </div>
        )}
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {canStart && (
          <Button
            variant={isCleaning ? "primary" : "secondary"}
            onClick={handleStart}
            disabled={isUpdating || isCleaning}
          >
            <Play className="w-4 h-4 mr-1" />
            Start
          </Button>
        )}
        {canPause && (
          <Button
            variant={isPaused ? "primary" : "secondary"}
            onClick={handlePause}
            disabled={isUpdating || (!isCleaning && !isPaused)}
          >
            <Pause className="w-4 h-4 mr-1" />
            Pause
          </Button>
        )}
        {canStop && (
          <Button
            variant="secondary"
            onClick={handleStop}
            disabled={isUpdating || isDocked}
          >
            <Square className="w-4 h-4 mr-1" />
            Stop
          </Button>
        )}
        {canReturnHome && (
          <Button
            variant={isReturning ? "primary" : "secondary"}
            onClick={handleReturnHome}
            disabled={isUpdating || isDocked || isReturning}
          >
            <Home className="w-4 h-4 mr-1" />
            Dock
          </Button>
        )}
      </div>

      {/* Secondary Controls */}
      <div className="flex items-center justify-center gap-2">
        {canLocate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLocate}
            disabled={isUpdating}
          >
            <MapPin className="w-4 h-4 mr-1" />
            Locate
          </Button>
        )}
        {canCleanSpot && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCleanSpot}
            disabled={isUpdating}
          >
            <Gauge className="w-4 h-4 mr-1" />
            Spot Clean
          </Button>
        )}
      </div>

      {/* Fan Speed */}
      {canFanSpeed && fanSpeedList && fanSpeedList.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">Fan Speed</p>
          <div className="flex flex-wrap gap-2">
            {fanSpeedList.map((speed) => (
              <Button
                key={speed}
                variant={fanSpeed === speed ? "primary" : "secondary"}
                size="sm"
                onClick={() => handleFanSpeedChange(speed)}
                disabled={isUpdating}
              >
                {speed}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
