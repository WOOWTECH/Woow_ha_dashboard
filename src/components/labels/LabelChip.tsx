// src/components/labels/LabelChip.tsx
"use client";

import React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { LabelRegistryEntry } from "@/stores/types";
import { getLabelColorByHex } from "@/lib/constants/labelColors";

interface LabelChipProps {
  label: LabelRegistryEntry;
  size?: "sm" | "md";
  onRemove?: () => void;
  className?: string;
}

export function LabelChip({ label, size = "sm", onRemove, className }: LabelChipProps) {
  const color = getLabelColorByHex(label.color);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm",
        className
      )}
      style={{
        backgroundColor: `${color.hex}20`,
        color: color.hex,
      }}
    >
      <span
        className={cn(
          "rounded-full",
          size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"
        )}
        style={{ backgroundColor: color.hex }}
      />
      <span className="truncate max-w-[100px]">{label.name}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 rounded-full hover:bg-black/10 p-0.5"
        >
          <X className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} />
        </button>
      )}
    </span>
  );
}
