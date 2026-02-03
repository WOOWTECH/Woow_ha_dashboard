// ============================================
// Woowtech HA Core-compatible Fan components
// ============================================

// Hook for single fan entity control
export { useFanControl, FanEntityFeature } from "./hooks/useFanControl";
export type { UseFanControlOptions, UseFanControlReturn, FanAttributes } from "./hooks/useFanControl";

// Full entity controls component
export { WoowFanEntityControls } from "./components/WoowFanEntityControls";
export type { WoowFanEntityControlsProps } from "./components/WoowFanEntityControls";
