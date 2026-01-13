"use client";

import { useMemo, useCallback } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";

export function useClimate() {
  const { entities, callService } = useHomeAssistant();

  const climateEntities = useMemo(() => {
    return Object.values(entities)
      .filter((e) => e.entity_id.startsWith("climate."))
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [entities]);

  const setTemperature = useCallback(
    async (entityId: string, temperature: number) => {
      await callService(
        "climate",
        "set_temperature",
        { temperature },
        { entity_id: entityId }
      );
    },
    [callService]
  );

  const setHvacMode = useCallback(
    async (entityId: string, hvacMode: string) => {
      await callService(
        "climate",
        "set_hvac_mode",
        { hvac_mode: hvacMode },
        { entity_id: entityId }
      );
    },
    [callService]
  );

  return {
    climateEntities,
    setTemperature,
    setHvacMode,
  };
}
