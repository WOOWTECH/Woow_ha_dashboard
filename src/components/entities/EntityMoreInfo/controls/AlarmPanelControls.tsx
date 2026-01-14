"use client";

import React, { useState } from "react";
import type { HassEntity } from "@/types/ha";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import { Button } from "@/components/ui";
import { AlarmFeatures, hasFeature } from "@/lib/ha/features";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldOff,
  Home,
  Plane,
  Moon,
  ShieldQuestion,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface AlarmPanelControlsProps {
  entity: HassEntity;
  features: number;
}

const STATE_ICONS: Record<string, React.ReactNode> = {
  disarmed: <ShieldOff className="w-8 h-8 text-green-500" />,
  armed_home: <Home className="w-8 h-8 text-yellow-500" />,
  armed_away: <Plane className="w-8 h-8 text-red-500" />,
  armed_night: <Moon className="w-8 h-8 text-blue-500" />,
  armed_vacation: <Plane className="w-8 h-8 text-purple-500" />,
  armed_custom_bypass: <ShieldQuestion className="w-8 h-8 text-orange-500" />,
  arming: <Shield className="w-8 h-8 text-yellow-500 animate-pulse" />,
  pending: <Shield className="w-8 h-8 text-yellow-500 animate-pulse" />,
  triggered: <ShieldAlert className="w-8 h-8 text-red-500 animate-pulse" />,
};

const STATE_COLORS: Record<string, string> = {
  disarmed: "bg-green-500/20",
  armed_home: "bg-yellow-500/20",
  armed_away: "bg-red-500/20",
  armed_night: "bg-blue-500/20",
  armed_vacation: "bg-purple-500/20",
  armed_custom_bypass: "bg-orange-500/20",
  arming: "bg-yellow-500/20",
  pending: "bg-yellow-500/20",
  triggered: "bg-red-500/20",
};

export function AlarmPanelControls({ entity, features }: AlarmPanelControlsProps) {
  const { callService } = useHomeAssistant();
  const [isUpdating, setIsUpdating] = useState(false);
  const [code, setCode] = useState("");

  const state = entity.state;
  const codeFormat = entity.attributes.code_format as string | undefined;
  const codeArmRequired = entity.attributes.code_arm_required as boolean | undefined;
  const changedBy = entity.attributes.changed_by as string | undefined;

  const canArmHome = hasFeature(features, AlarmFeatures.ARM_HOME);
  const canArmAway = hasFeature(features, AlarmFeatures.ARM_AWAY);
  const canArmNight = hasFeature(features, AlarmFeatures.ARM_NIGHT);
  const canArmCustomBypass = hasFeature(features, AlarmFeatures.ARM_CUSTOM_BYPASS);
  const canArmVacation = hasFeature(features, AlarmFeatures.ARM_VACATION);
  const canTrigger = hasFeature(features, AlarmFeatures.TRIGGER);

  const isArmed = state.startsWith("armed_");
  const isDisarmed = state === "disarmed";
  const isTriggered = state === "triggered";
  const isPending = state === "pending" || state === "arming";

  const requiresCode = codeFormat !== undefined;

  const handleDisarm = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "alarm_control_panel",
        "alarm_disarm",
        requiresCode ? { code } : {},
        { entity_id: entity.entity_id }
      );
      setCode("");
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleArmHome = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "alarm_control_panel",
        "alarm_arm_home",
        codeArmRequired && requiresCode ? { code } : {},
        { entity_id: entity.entity_id }
      );
      setCode("");
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleArmAway = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "alarm_control_panel",
        "alarm_arm_away",
        codeArmRequired && requiresCode ? { code } : {},
        { entity_id: entity.entity_id }
      );
      setCode("");
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleArmNight = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "alarm_control_panel",
        "alarm_arm_night",
        codeArmRequired && requiresCode ? { code } : {},
        { entity_id: entity.entity_id }
      );
      setCode("");
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleArmCustomBypass = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "alarm_control_panel",
        "alarm_arm_custom_bypass",
        codeArmRequired && requiresCode ? { code } : {},
        { entity_id: entity.entity_id }
      );
      setCode("");
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleArmVacation = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "alarm_control_panel",
        "alarm_arm_vacation",
        codeArmRequired && requiresCode ? { code } : {},
        { entity_id: entity.entity_id }
      );
      setCode("");
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleTrigger = async () => {
    setIsUpdating(true);
    try {
      await callService(
        "alarm_control_panel",
        "alarm_trigger",
        {},
        { entity_id: entity.entity_id }
      );
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  return (
    <div className={cn("space-y-4", isUpdating && "opacity-70")}>
      {/* Status Display */}
      <div className="flex flex-col items-center justify-center py-4">
        <div className={cn("p-4 rounded-full mb-3", STATE_COLORS[state] || "bg-bg-primary")}>
          {STATE_ICONS[state] || <Shield className="w-8 h-8 text-text-secondary" />}
        </div>
        <p className="text-xl font-semibold text-text-primary capitalize">
          {state.replace(/_/g, " ")}
        </p>
        {changedBy && (
          <p className="text-sm text-text-secondary mt-1">Changed by: {changedBy}</p>
        )}
      </div>

      {/* Code Input */}
      {requiresCode && (
        <div className="space-y-2">
          <input
            type={codeFormat === "number" ? "tel" : "password"}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={codeFormat === "number" ? "Enter PIN" : "Enter code"}
            className="w-full px-4 py-3 rounded-lg border border-border bg-bg-primary text-text-primary text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-accent/50"
            disabled={isUpdating}
          />
        </div>
      )}

      {/* Disarm Button */}
      {(isArmed || isTriggered || isPending) && (
        <Button
          variant="primary"
          onClick={handleDisarm}
          disabled={isUpdating || (requiresCode && !code)}
          className="w-full py-3 bg-green-600 hover:bg-green-700"
        >
          <ShieldOff className="w-5 h-5 mr-2" />
          Disarm
        </Button>
      )}

      {/* Arm Buttons */}
      {isDisarmed && (
        <div className="grid grid-cols-2 gap-2">
          {canArmHome && (
            <Button
              variant="secondary"
              onClick={handleArmHome}
              disabled={isUpdating || (codeArmRequired && requiresCode && !code)}
              className="py-3"
            >
              <Home className="w-4 h-4 mr-1" />
              Home
            </Button>
          )}
          {canArmAway && (
            <Button
              variant="secondary"
              onClick={handleArmAway}
              disabled={isUpdating || (codeArmRequired && requiresCode && !code)}
              className="py-3"
            >
              <Plane className="w-4 h-4 mr-1" />
              Away
            </Button>
          )}
          {canArmNight && (
            <Button
              variant="secondary"
              onClick={handleArmNight}
              disabled={isUpdating || (codeArmRequired && requiresCode && !code)}
              className="py-3"
            >
              <Moon className="w-4 h-4 mr-1" />
              Night
            </Button>
          )}
          {canArmVacation && (
            <Button
              variant="secondary"
              onClick={handleArmVacation}
              disabled={isUpdating || (codeArmRequired && requiresCode && !code)}
              className="py-3"
            >
              <Plane className="w-4 h-4 mr-1" />
              Vacation
            </Button>
          )}
          {canArmCustomBypass && (
            <Button
              variant="secondary"
              onClick={handleArmCustomBypass}
              disabled={isUpdating || (codeArmRequired && requiresCode && !code)}
              className="col-span-2 py-3"
            >
              <ShieldQuestion className="w-4 h-4 mr-1" />
              Custom Bypass
            </Button>
          )}
        </div>
      )}

      {/* Trigger Button (for testing) */}
      {canTrigger && isDisarmed && (
        <div className="pt-2 border-t border-border">
          <Button
            variant="ghost"
            onClick={handleTrigger}
            disabled={isUpdating}
            className="w-full text-red-500 hover:text-red-600 hover:bg-red-500/10"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            Trigger Alarm (Test)
          </Button>
        </div>
      )}
    </div>
  );
}
