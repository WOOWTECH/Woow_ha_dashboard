// Legacy exports
export { useClimate } from "./hooks/useClimate";
export { ClimateCard } from "./components/ClimateCard";

// ============================================
// Woowtech HA Core-compatible components
// ============================================

// Hook for single climate entity control
export { useClimateControl, ClimateEntityFeature, HVACMode } from "./hooks/useClimateControl";
export type { UseClimateControlOptions, UseClimateControlReturn, ClimateAttributes } from "./hooks/useClimateControl";

// Full entity controls component
export { WoowClimateEntityControls } from "./components/WoowClimateEntityControls";
export type { WoowClimateEntityControlsProps } from "./components/WoowClimateEntityControls";
