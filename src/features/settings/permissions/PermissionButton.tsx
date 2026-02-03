"use client";

import React from "react";
import {
  type PermissionLevel,
  PERMISSION_LEVEL_CONFIG,
  cyclePermissionLevel,
} from "./types";

interface PermissionButtonProps {
  level: PermissionLevel;
  onChange: (newLevel: PermissionLevel) => void;
  disabled?: boolean;
}

export function PermissionButton({
  level,
  onChange,
  disabled = false,
}: PermissionButtonProps) {
  const config = PERMISSION_LEVEL_CONFIG[level];

  const handleClick = () => {
    if (!disabled) {
      onChange(cyclePermissionLevel(level));
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        px-3 py-1 rounded-md text-xs font-medium border transition-all
        min-w-[70px] text-center
        ${config.bgColor} ${config.color} ${config.borderColor}
        ${disabled ? "opacity-50 cursor-not-allowed" : "hover:opacity-80 cursor-pointer"}
      `}
      title={`Click to change from ${config.label}`}
    >
      {config.label}
    </button>
  );
}
