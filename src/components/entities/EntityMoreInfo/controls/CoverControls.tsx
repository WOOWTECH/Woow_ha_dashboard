"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Slider, Button } from "@/components/ui";
import { CoverFeatures, hasFeature } from "@/lib/ha/features";
import { ChevronUp, ChevronDown, Square, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface CoverControlsProps {
  entity: HassEntity;
  features: number;
}

export function CoverControls({ entity, features }: CoverControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const isOpen = entity.state === "open";
  const isClosed = entity.state === "closed";
  const isOpening = entity.state === "opening";
  const isClosing = entity.state === "closing";
  const position = entity.attributes.current_position as number | undefined;
  const tiltPosition = entity.attributes.current_tilt_position as number | undefined;

  const canOpen = hasFeature(features, CoverFeatures.OPEN);
  const canClose = hasFeature(features, CoverFeatures.CLOSE);
  const canStop = hasFeature(features, CoverFeatures.STOP);
  const canSetPosition = hasFeature(features, CoverFeatures.SET_POSITION);
  const canSetTilt = hasFeature(features, CoverFeatures.SET_TILT_POSITION);

  const handleOpen = async () => {
    setIsUpdating(true);
    try {
      await callService("cover", "open_cover", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleClose = async () => {
    setIsUpdating(true);
    try {
      await callService("cover", "close_cover", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleStop = async () => {
    setIsUpdating(true);
    try {
      await callService("cover", "stop_cover", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handlePositionChange = async (value: number) => {
    setIsUpdating(true);
    try {
      await callService(
        "cover",
        "set_cover_position",
        { position: value },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleTiltChange = async (value: number) => {
    setIsUpdating(true);
    try {
      await callService(
        "cover",
        "set_cover_tilt_position",
        { tilt_position: value },
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* State Display */}
      <div className="flex items-center justify-center gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-text-primary capitalize">
            {entity.state.replace("_", " ")}
          </p>
          {position !== undefined && (
            <p className="text-sm text-text-secondary">{position}% open</p>
          )}
        </div>
      </div>

      {/* Open/Stop/Close Buttons */}
      <div className="flex items-center justify-center gap-2">
        {canOpen && (
          <Button
            variant={isOpen ? "primary" : "secondary"}
            onClick={handleOpen}
            disabled={isUpdating || isOpen}
          >
            <ChevronUp className="w-5 h-5" />
            Open
          </Button>
        )}
        {canStop && (
          <Button
            variant="secondary"
            onClick={handleStop}
            disabled={isUpdating || (isClosed || isOpen)}
          >
            <Square className="w-4 h-4" />
            Stop
          </Button>
        )}
        {canClose && (
          <Button
            variant={isClosed ? "primary" : "secondary"}
            onClick={handleClose}
            disabled={isUpdating || isClosed}
          >
            <ChevronDown className="w-5 h-5" />
            Close
          </Button>
        )}
      </div>

      {/* Position Slider */}
      {canSetPosition && position !== undefined && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Position</span>
            <span className="text-text-primary">{position}%</span>
          </div>
          <Slider
            value={position}
            onChange={() => {}}
            onChangeEnd={handlePositionChange}
            disabled={isUpdating}
          />
        </div>
      )}

      {/* Tilt Slider */}
      {canSetTilt && tiltPosition !== undefined && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary flex items-center gap-1">
              <ArrowUpDown className="w-4 h-4" />
              Tilt
            </span>
            <span className="text-text-primary">{tiltPosition}%</span>
          </div>
          <Slider
            value={tiltPosition}
            onChange={() => {}}
            onChangeEnd={handleTiltChange}
            disabled={isUpdating}
          />
        </div>
      )}
    </div>
  );
}
