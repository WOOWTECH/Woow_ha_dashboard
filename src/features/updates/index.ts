// ============================================
// Woowtech HA Core-compatible Update components
// ============================================

// Hook for update entity control
export { useUpdateControl, UpdateEntityFeature } from "./hooks/useUpdateControl";
export type { UseUpdateControlOptions, UseUpdateControlReturn, UpdateAttributes } from "./hooks/useUpdateControl";

// Full entity controls component
export { WoowUpdateEntityControls } from "./components/WoowUpdateEntityControls";
export type { WoowUpdateEntityControlsProps } from "./components/WoowUpdateEntityControls";
