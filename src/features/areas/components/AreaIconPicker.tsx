"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils/cn";
import { MdiIconPicker, getIconPath } from "@/components/ui/MdiIconPicker";
import { MdiIcon } from "@/components/ui/MdiIcon";
import { mdiHome } from "@mdi/js";

interface AreaIconPickerProps {
  value: string | null;
  onChange: (iconId: string | null) => void;
  className?: string;
}

export function AreaIconPicker({ value, onChange, className }: AreaIconPickerProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <MdiIconPicker
        value={value || undefined}
        onChange={(icon) => onChange(icon)}
      />
      {/* None option */}
      <button
        type="button"
        onClick={() => onChange(null)}
        className={cn(
          "w-full py-2 text-sm rounded-lg border transition-colors",
          value === null
            ? "border-accent bg-accent/10 text-accent"
            : "border-border hover:border-accent/50 text-text-secondary hover:text-text-primary"
        )}
      >
        Use default icon
      </button>
    </div>
  );
}

// Compact icon display for cards
interface AreaIconDisplayProps {
  iconId: string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: 16,
  md: 20,
  lg: 24,
};

export function AreaIconDisplay({ iconId, className, size = "md" }: AreaIconDisplayProps) {
  const iconPath = useMemo(() => {
    if (!iconId) return mdiHome;
    const path = getIconPath(iconId);
    return path || mdiHome;
  }, [iconId]);

  return (
    <MdiIcon
      path={iconPath}
      size={SIZE_MAP[size]}
      className={className}
    />
  );
}

// Legacy function for backward compatibility
export function getIconComponent(iconId: string | null): React.FC<{ className?: string }> {
  return function IconWrapper({ className }: { className?: string }) {
    return <AreaIconDisplay iconId={iconId} className={className} />;
  };
}
