"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowClimateEntityControls } from "@/features/climate/components/WoowClimateEntityControls";

interface ClimateControlsProps {
  entity: HassEntity;
}

/**
 * ClimateControls - Entry point for climate entity controls
 *
 * Uses WoowClimateEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 */
export function ClimateControls({ entity }: ClimateControlsProps) {
  return <WoowClimateEntityControls entity={entity} />;
}
