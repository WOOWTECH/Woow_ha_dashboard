"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowWaterHeaterEntityControls } from "@/features/water-heaters/components/WoowWaterHeaterEntityControls";

interface WaterHeaterControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * WaterHeaterControls - Entry point for water heater entity controls
 *
 * Uses WoowWaterHeaterEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports power toggle, target temperature, operation mode, and away mode.
 */
export function WaterHeaterControls({ entity }: WaterHeaterControlsProps) {
  return <WoowWaterHeaterEntityControls entity={entity} />;
}
