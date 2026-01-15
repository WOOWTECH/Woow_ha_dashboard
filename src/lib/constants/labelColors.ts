// src/lib/constants/labelColors.ts
export interface LabelColor {
  id: string;
  name: string;
  hex: string;
}

export const LABEL_COLORS: LabelColor[] = [
  { id: "red", name: "Red", hex: "#ef4444" },
  { id: "orange", name: "Orange", hex: "#f97316" },
  { id: "amber", name: "Amber", hex: "#f59e0b" },
  { id: "yellow", name: "Yellow", hex: "#eab308" },
  { id: "lime", name: "Lime", hex: "#84cc16" },
  { id: "green", name: "Green", hex: "#22c55e" },
  { id: "teal", name: "Teal", hex: "#14b8a6" },
  { id: "cyan", name: "Cyan", hex: "#06b6d4" },
  { id: "blue", name: "Blue", hex: "#3b82f6" },
  { id: "indigo", name: "Indigo", hex: "#6366f1" },
  { id: "purple", name: "Purple", hex: "#a855f7" },
  { id: "pink", name: "Pink", hex: "#ec4899" },
  { id: "rose", name: "Rose", hex: "#f43f5e" },
  { id: "grey", name: "Grey", hex: "#6b7280" },
];

export const DEFAULT_LABEL_COLOR = LABEL_COLORS[8]; // Blue

export function getLabelColorByHex(hex: string | null): LabelColor {
  if (!hex) return DEFAULT_LABEL_COLOR;
  return LABEL_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase()) || DEFAULT_LABEL_COLOR;
}
