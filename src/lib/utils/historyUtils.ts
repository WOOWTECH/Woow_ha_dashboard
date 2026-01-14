import type { HistoryState } from "@/stores/types";

/**
 * Check if history states represent numeric data
 */
export function isNumericHistory(states: HistoryState[] | null | undefined): boolean {
  if (!states?.length) return false;

  // Check first few valid states
  const validStates = states
    .filter((s) => s.state !== "unavailable" && s.state !== "unknown")
    .slice(0, 5);

  if (validStates.length === 0) return false;

  return validStates.every((s) => !isNaN(parseFloat(s.state)));
}

/**
 * Transform history states into chart data points
 */
export interface ChartDataPoint {
  time: number;
  value: number;
  state: string;
}

export function toChartData(states: HistoryState[] | null | undefined): ChartDataPoint[] {
  if (!states?.length) return [];
  return states
    .filter((s) => s.state !== "unavailable" && s.state !== "unknown")
    .map((s) => ({
      time: new Date(s.last_changed).getTime(),
      value: parseFloat(s.state),
      state: s.state,
    }))
    .filter((d) => !isNaN(d.value));
}

/**
 * Timeline segment for non-numeric state visualization
 */
export interface TimelineSegment {
  state: string;
  startTime: number;
  endTime: number;
  startPercent: number;
  widthPercent: number;
  duration: string;
}

/**
 * Compute timeline segments from history states
 */
export function computeTimeSegments(
  states: HistoryState[] | null | undefined,
  startTime?: number,
  endTime?: number
): TimelineSegment[] {
  if (!states?.length) return [];

  const segments: TimelineSegment[] = [];
  const now = endTime || Date.now();
  const start = startTime || new Date(states[0].last_changed).getTime();
  const totalDuration = now - start;

  for (let i = 0; i < states.length; i++) {
    const state = states[i];
    const stateStart = new Date(state.last_changed).getTime();
    const stateEnd = i < states.length - 1
      ? new Date(states[i + 1].last_changed).getTime()
      : now;

    const duration = stateEnd - stateStart;
    const startPercent = ((stateStart - start) / totalDuration) * 100;
    const widthPercent = (duration / totalDuration) * 100;

    segments.push({
      state: state.state,
      startTime: stateStart,
      endTime: stateEnd,
      startPercent: Math.max(0, startPercent),
      widthPercent: Math.min(100 - startPercent, widthPercent),
      duration: formatDuration(duration),
    });
  }

  return segments;
}

/**
 * Format duration in human-readable form
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  return `${seconds}s`;
}

/**
 * Get color for a state value
 */
export function getStateColor(state: string | null | undefined): string {
  if (!state) {
    return "var(--color-state-unavailable, #fbbf24)";
  }
  const lowerState = state.toLowerCase();

  // On/Off states
  if (lowerState === "on" || lowerState === "true" || lowerState === "home") {
    return "var(--color-state-on, #4ade80)";
  }
  if (lowerState === "off" || lowerState === "false" || lowerState === "not_home") {
    return "var(--color-state-off, #6b7280)";
  }

  // Unavailable states
  if (lowerState === "unavailable" || lowerState === "unknown") {
    return "var(--color-state-unavailable, #fbbf24)";
  }

  // Binary sensor states
  if (lowerState === "open" || lowerState === "detected" || lowerState === "wet") {
    return "var(--color-state-warning, #f59e0b)";
  }
  if (lowerState === "closed" || lowerState === "clear" || lowerState === "dry") {
    return "var(--color-state-ok, #22c55e)";
  }

  // Climate states
  if (lowerState === "heat" || lowerState === "heating") {
    return "#ef4444"; // red
  }
  if (lowerState === "cool" || lowerState === "cooling") {
    return "#3b82f6"; // blue
  }
  if (lowerState === "auto" || lowerState === "heat_cool") {
    return "#8b5cf6"; // purple
  }
  if (lowerState === "idle" || lowerState === "fan_only") {
    return "#6b7280"; // gray
  }

  // Media player states
  if (lowerState === "playing") {
    return "#22c55e"; // green
  }
  if (lowerState === "paused") {
    return "#f59e0b"; // amber
  }
  if (lowerState === "idle" || lowerState === "standby") {
    return "#6b7280"; // gray
  }

  // Default
  return "var(--color-accent, #3b82f6)";
}

/**
 * Calculate min/max/avg from numeric history
 */
export interface HistoryStats {
  min: number;
  max: number;
  avg: number;
  current: number;
}

export function calculateStats(states: HistoryState[]): HistoryStats | null {
  const chartData = toChartData(states);
  if (chartData.length === 0) return null;

  const values = chartData.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const current = values[values.length - 1];

  return { min, max, avg, current };
}

/**
 * Downsample data points for performance
 */
export function downsample(data: ChartDataPoint[], maxPoints: number): ChartDataPoint[] {
  if (data.length <= maxPoints) return data;

  const result: ChartDataPoint[] = [];
  const bucketSize = Math.ceil(data.length / maxPoints);

  for (let i = 0; i < data.length; i += bucketSize) {
    const bucket = data.slice(i, i + bucketSize);
    // Take the average of the bucket
    const avgValue = bucket.reduce((sum, d) => sum + d.value, 0) / bucket.length;
    const midTime = bucket[Math.floor(bucket.length / 2)].time;

    result.push({
      time: midTime,
      value: avgValue,
      state: bucket[Math.floor(bucket.length / 2)].state,
    });
  }

  return result;
}
