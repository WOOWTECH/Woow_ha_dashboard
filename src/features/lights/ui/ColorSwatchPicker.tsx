import React from "react";
import { cn } from "@/lib/utils/cn";

interface ColorSwatchPickerProps {
  onSelect: (rgb: [number, number, number]) => void;
  activeRgb?: [number, number, number];
  disabled?: boolean;
}

const SWATCHES: { label: string; rgb: [number, number, number]; bg: string }[] = [
  { label: "Warm White", rgb: [255, 169, 87], bg: "#FFA957" },
  { label: "Daylight", rgb: [255, 218, 187], bg: "#FFDABB" },
  { label: "Cool White", rgb: [201, 226, 255], bg: "#C9E2FF" },
  { label: "Red", rgb: [255, 80, 80], bg: "#FF5050" },
  { label: "Green", rgb: [80, 255, 80], bg: "#50FF50" },
  { label: "Blue", rgb: [80, 80, 255], bg: "#5050FF" },
  { label: "Purple", rgb: [180, 80, 255], bg: "#B450FF" },
  { label: "Pink", rgb: [255, 80, 180], bg: "#FF50B4" },
];

export function ColorSwatchPicker({ onSelect, activeRgb, disabled }: ColorSwatchPickerProps) {
  return (
    <div className="grid grid-cols-4 gap-4 p-2">
      {SWATCHES.map((swatch) => {
        const isActive = activeRgb && 
          activeRgb[0] === swatch.rgb[0] && 
          activeRgb[1] === swatch.rgb[1] && 
          activeRgb[2] === swatch.rgb[2];

        return (
          <button
            key={swatch.label}
            onClick={() => !disabled && onSelect(swatch.rgb)}
            disabled={disabled}
            className={cn(
              "w-12 h-12 rounded-full transition-all duration-300",
              "border-2 border-white/20 hover:scale-110 active:scale-95",
              isActive ? "border-woow-blue shadow-woow-glow scale-105" : "hover:border-white/50",
              disabled && "opacity-50 cursor-not-allowed grayscale"
            )}
            style={{ backgroundColor: swatch.bg }}
            aria-label={`Select ${swatch.label}`}
          />
        );
      })}
    </div>
  );
}
