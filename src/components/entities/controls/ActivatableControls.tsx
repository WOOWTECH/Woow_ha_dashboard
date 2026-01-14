"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Button } from "@/components/ui";
import { Play, Clock } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ActivatableControlsProps {
  entity: HassEntity;
}

export function ActivatableControls({ entity }: ActivatableControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);

  const domain = entity.entity_id.split(".")[0];
  const lastTriggered = entity.attributes.last_triggered as string | undefined;

  const handleActivate = async () => {
    setIsUpdating(true);
    try {
      if (domain === "scene") {
        await callService("scene", "turn_on", {}, { entity_id: entity.entity_id });
      } else if (domain === "script") {
        await callService("script", "turn_on", {}, { entity_id: entity.entity_id });
      }
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const formattedLastTriggered = lastTriggered
    ? new Date(lastTriggered).toLocaleString()
    : "Never";

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Activate Button */}
      <div className="flex justify-center">
        <Button
          variant="primary"
          onClick={handleActivate}
          disabled={isUpdating}
          className="w-full max-w-xs py-4"
        >
          <Play className="w-5 h-5 mr-2" />
          Activate {domain === "scene" ? "Scene" : "Script"}
        </Button>
      </div>

      {/* Last Triggered */}
      {lastTriggered && (
        <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
          <Clock className="w-4 h-4" />
          <span>Last activated: {formattedLastTriggered}</span>
        </div>
      )}
    </div>
  );
}
