"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Button } from "@/components/ui";
import { LockFeatures, hasFeature } from "@/lib/ha/features";
import { Lock, Unlock, DoorOpen } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface LockControlsProps {
  entity: HassEntity;
  features: number;
}

export function LockControls({ entity, features }: LockControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const state = entity.state;
  const isLocked = state === "locked";
  const isUnlocked = state === "unlocked";
  const isLocking = state === "locking";
  const isUnlocking = state === "unlocking";
  const isJammed = state === "jammed";

  const canOpen = hasFeature(features, LockFeatures.OPEN);

  const handleLock = async () => {
    setIsUpdating(true);
    try {
      await callService("lock", "lock", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleUnlock = async () => {
    setIsUpdating(true);
    try {
      await callService("lock", "unlock", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleOpen = async () => {
    setIsUpdating(true);
    try {
      await callService("lock", "open", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Status Display */}
      <div className="flex flex-col items-center justify-center py-4">
        <div
          className={cn(
            "p-4 rounded-full mb-3",
            isLocked && "bg-green-500/20",
            isUnlocked && "bg-yellow-500/20",
            isJammed && "bg-red-500/20",
            (isLocking || isUnlocking) && "bg-blue-500/20"
          )}
        >
          {isLocked ? (
            <Lock className="w-8 h-8 text-green-500" />
          ) : isJammed ? (
            <Lock className="w-8 h-8 text-red-500" />
          ) : (
            <Unlock className={cn(
              "w-8 h-8",
              isUnlocked && "text-yellow-500",
              (isLocking || isUnlocking) && "text-blue-500 animate-pulse"
            )} />
          )}
        </div>
        <p className="text-xl font-semibold text-text-primary capitalize">
          {state.replace(/_/g, " ")}
        </p>
        {isJammed && (
          <p className="text-sm text-red-500 mt-1">Lock mechanism jammed</p>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <Button
          variant={isLocked ? "primary" : "secondary"}
          onClick={handleLock}
          disabled={isUpdating || isLocked || isLocking}
          className="flex-1 max-w-[140px]"
        >
          <Lock className="w-4 h-4 mr-2" />
          Lock
        </Button>
        <Button
          variant={isUnlocked ? "primary" : "secondary"}
          onClick={handleUnlock}
          disabled={isUpdating || isUnlocked || isUnlocking}
          className="flex-1 max-w-[140px]"
        >
          <Unlock className="w-4 h-4 mr-2" />
          Unlock
        </Button>
      </div>

      {/* Open Button (for locks that support it, like door strikes) */}
      {canOpen && (
        <div className="flex justify-center pt-2">
          <Button
            variant="ghost"
            onClick={handleOpen}
            disabled={isUpdating}
          >
            <DoorOpen className="w-4 h-4 mr-2" />
            Open
          </Button>
        </div>
      )}
    </div>
  );
}
