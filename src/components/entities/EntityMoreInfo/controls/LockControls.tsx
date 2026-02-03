"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { WoowLockEntityControls } from "@/features/locks/components/WoowLockEntityControls";

interface LockControlsProps {
  entity: HassEntity;
  features?: number;
}

/**
 * LockControls - Entry point for lock entity controls
 *
 * Uses WoowLockEntityControls which implements HA Core-compatible
 * interaction logic with Woowtech visual styling.
 *
 * Supports lock, unlock, and open (for door strikes) actions.
 */
export function LockControls({ entity }: LockControlsProps) {
  return <WoowLockEntityControls entity={entity} />;
}
