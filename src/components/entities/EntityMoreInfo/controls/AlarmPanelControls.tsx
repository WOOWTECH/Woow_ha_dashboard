"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowAlarmPanelEntityControls } from "@/features/alarm-panels/components/WoowAlarmPanelEntityControls";

interface AlarmPanelControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * AlarmPanelControls - Entry point for alarm panel entity controls
 *
 * Uses WoowAlarmPanelEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports arm home, arm away, arm night, arm vacation, arm custom bypass,
 * disarm, and trigger actions with optional code input.
 */
export function AlarmPanelControls({ entity }: AlarmPanelControlsProps) {
  return <WoowAlarmPanelEntityControls entity={entity} />;
}
