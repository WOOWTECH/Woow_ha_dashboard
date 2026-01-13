"use client";

import { useMemo } from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";

export function useBinarySensors() {
  const { entities } = useHomeAssistant();

  const binarySensors = useMemo(() => {
    return Object.values(entities)
      .filter((e) => e.entity_id.startsWith("binary_sensor."))
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [entities]);

  return { binarySensors };
}
