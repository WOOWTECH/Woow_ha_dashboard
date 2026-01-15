// src/components/labels/LabelColorPalette.tsx
"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { LABEL_COLORS, type LabelColor } from "@/lib/constants/labelColors";

interface LabelColorPaletteProps {
  value: string | null;
  onChange: (color: LabelColor) => void;
}

export function LabelColorPalette({ value, onChange }: LabelColorPaletteProps) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {LABEL_COLORS.map((color) => {
        const isSelected = value?.toLowerCase() === color.hex.toLowerCase();
        return (
          <button
            key={color.id}
            type="button"
            onClick={() => onChange(color)}
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center transition-all",
              "hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2",
              isSelected && "ring-2 ring-offset-2"
            )}
            style={{
              backgroundColor: color.hex,
              ["--tw-ring-color" as string]: color.hex,
            }}
            title={color.name}
          >
            {isSelected && <Check className="w-4 h-4 text-white" />}
          </button>
        );
      })}
    </div>
  );
}
