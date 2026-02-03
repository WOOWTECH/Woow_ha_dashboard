"use client";

import React from "react";
import type { HassEntity } from "@/types/ha";
import { LightControls } from "../controls/LightControls";
import { ClimateControls } from "../controls/ClimateControls";
import { MediaPlayerControls } from "../controls/MediaPlayerControls";
import { SwitchControls } from "../controls/SwitchControls";
import { ActivatableControls } from "../controls/ActivatableControls";
import {
  NumberControls,
  SelectControls,
  InputTextControls,
  InputDatetimeControls,
  InputButtonControls,
  ButtonControls,
} from "../controls/InputControls";
import { TimerControls } from "../controls/TimerControls";
import { CounterControls } from "../controls/CounterControls";
import { CoverControls } from "./controls/CoverControls";
import { FanControls } from "./controls/FanControls";
import { VacuumControls } from "./controls/VacuumControls";
import { LockControls } from "./controls/LockControls";
import { AlarmPanelControls } from "./controls/AlarmPanelControls";
import { HumidifierControls } from "./controls/HumidifierControls";
import { WaterHeaterControls } from "./controls/WaterHeaterControls";
import { cn } from "@/lib/utils/cn";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";

interface DomainControlsProps {
  entity: HassEntity;
  className?: string;
}

export function DomainControls({ entity, className }: DomainControlsProps) {
  const domain = entity.entity_id.split(".")[0];
  const features = (entity.attributes.supported_features as number) || 0;

  const renderControls = () => {
    switch (domain) {
      case "light":
        return <LightControls entity={entity} />;

      case "climate":
        return <ClimateControls entity={entity} />;

      case "media_player":
        return <MediaPlayerControls entity={entity} />;

      case "switch":
      case "input_boolean":
        return <SwitchControls entity={entity} />;

      case "input_number":
      case "number":
        return <NumberControls entity={entity} />;

      case "input_select":
      case "select":
        return <SelectControls entity={entity} />;

      case "input_text":
        return <InputTextControls entity={entity} />;

      case "input_datetime":
        return <InputDatetimeControls entity={entity} />;

      case "input_button":
        return <InputButtonControls entity={entity} />;

      case "button":
        return <ButtonControls entity={entity} />;

      case "timer":
        return <TimerControls entity={entity} />;

      case "counter":
        return <CounterControls entity={entity} />;

      case "scene":
      case "script":
        return <ActivatableControls entity={entity} />;

      case "cover":
        return <CoverControls entity={entity} features={features} />;

      case "fan":
        return <FanControls entity={entity} features={features} />;

      case "vacuum":
        return <VacuumControls entity={entity} features={features} />;

      case "lock":
        return <LockControls entity={entity} features={features} />;

      case "alarm_control_panel":
        return <AlarmPanelControls entity={entity} features={features} />;

      case "humidifier":
        return <HumidifierControls entity={entity} features={features} />;

      case "water_heater":
        return <WaterHeaterControls entity={entity} features={features} />;

      case "automation":
        return <AutomationControls entity={entity} />;

      case "sensor":
      case "binary_sensor":
      case "calendar":
        // Sensors and calendars don't have controls, just display
        return null;

      default:
        // For unknown domains, show toggle if state is on/off
        if (entity.state === "on" || entity.state === "off") {
          return <SwitchControls entity={entity} />;
        }
        return null;
    }
  };

  const controls = renderControls();

  if (!controls) {
    return null;
  }

  return (
    <div className={cn("rounded-lg bg-bg-secondary p-4", className)}>
      {controls}
    </div>
  );
}

// Simple automation controls
function AutomationControls({ entity }: { entity: HassEntity }) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = React.useState(false);

  const isOn = entity.state === "on";
  const lastTriggered = entity.attributes.last_triggered as string | undefined;

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await callService("automation", "toggle", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  const handleTrigger = async () => {
    setIsUpdating(true);
    try {
      await callService("automation", "trigger", {}, { entity_id: entity.entity_id });
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">Automation Status</span>
        <button
          onClick={handleToggle}
          disabled={isUpdating}
          className={cn(
            "px-4 py-2 rounded-lg font-medium transition-colors",
            isOn
              ? "bg-accent text-white hover:bg-accent/80"
              : "bg-bg-primary text-text-secondary hover:bg-bg-primary/80"
          )}
        >
          {isOn ? "Enabled" : "Disabled"}
        </button>
      </div>

      <button
        onClick={handleTrigger}
        disabled={isUpdating || !isOn}
        className="w-full py-2 rounded-lg bg-bg-primary text-text-primary hover:bg-bg-primary/80 transition-colors disabled:opacity-50"
      >
        Trigger Now
      </button>

      {lastTriggered && (
        <p className="text-xs text-text-secondary text-center">
          Last triggered: {new Date(lastTriggered).toLocaleString()}
        </p>
      )}
    </div>
  );
}
