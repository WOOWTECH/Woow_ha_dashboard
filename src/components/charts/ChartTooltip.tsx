"use client";

// Chart color palette for dark mode
export const chartColors = {
  primary: "#3b82f6", // blue-500
  secondary: "#10b981", // emerald-500
  tertiary: "#f59e0b", // amber-500
  quaternary: "#ef4444", // red-500
  quinary: "#8b5cf6", // violet-500
  grid: "#374151", // gray-700
  text: "#9ca3af", // gray-400
  background: "#1f2937", // gray-800
  border: "#4b5563", // gray-600
};

// Multi-entity color palette
export const entityColors = [
  chartColors.primary,
  chartColors.secondary,
  chartColors.tertiary,
  chartColors.quaternary,
  chartColors.quinary,
  "#ec4899", // pink-500
  "#14b8a6", // teal-500
  "#f97316", // orange-500
];

export function getEntityColor(index: number): string {
  return entityColors[index % entityColors.length];
}

interface ChartTooltipPayload {
  name?: string;
  value?: number | string | null;
  color?: string;
  dataKey?: string;
  payload?: {
    state?: string;
    time?: string;
    timestamp?: number;
  };
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ChartTooltipPayload[];
  label?: string | number;
  unit?: string;
  showState?: boolean;
}

export function ChartTooltip({
  active,
  payload,
  label,
  unit,
  showState = false,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0];
  const time = data.payload?.time || formatTimestamp(label as number);

  return (
    <div className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 shadow-lg">
      <p className="text-xs text-gray-400 mb-1">{time}</p>
      {payload.map((item: ChartTooltipPayload, index: number) => {
        const displayValue = formatValue(item.value, unit);
        const itemState = item.payload?.state;

        return (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-white">
              {item.name && payload.length > 1 && (
                <span className="text-gray-400">{item.name}: </span>
              )}
              {showState && itemState ? itemState : displayValue}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function formatTimestamp(timestamp: number | undefined): string {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatValue(value: number | string | null | undefined, unit?: string): string {
  if (value === null || value === undefined) return "N/A";
  if (typeof value === "string") return value;

  const formatted = Number.isInteger(value) ? value.toString() : value.toFixed(1);
  return unit ? `${formatted} ${unit}` : formatted;
}

// Utility to sample data for performance
export function sampleData<T>(data: T[], maxPoints: number = 500): T[] {
  if (data.length <= maxPoints) return data;

  const step = Math.ceil(data.length / maxPoints);
  const sampled: T[] = [];

  for (let i = 0; i < data.length; i += step) {
    sampled.push(data[i]);
  }

  // Always include the last point
  if (sampled[sampled.length - 1] !== data[data.length - 1]) {
    sampled.push(data[data.length - 1]);
  }

  return sampled;
}
