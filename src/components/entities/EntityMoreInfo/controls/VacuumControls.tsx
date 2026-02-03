"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowVacuumEntityControls } from "@/features/vacuums/components/WoowVacuumEntityControls";

interface VacuumControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * VacuumControls - Entry point for vacuum entity controls
 *
 * Uses WoowVacuumEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports start, pause, stop, return home, locate, spot clean, and fan speed.
 */
export function VacuumControls({ entity }: VacuumControlsProps) {
  return <WoowVacuumEntityControls entity={entity} />;
}
