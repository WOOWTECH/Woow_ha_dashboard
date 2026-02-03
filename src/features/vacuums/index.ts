// ============================================
// Woowtech HA Core-compatible Vacuum components
// ============================================

// Hook for single vacuum entity control
export { useVacuumControl, VacuumEntityFeature, VacuumState } from "./hooks/useVacuumControl";
export type { UseVacuumControlOptions, UseVacuumControlReturn, VacuumAttributes } from "./hooks/useVacuumControl";

// Full entity controls component
export { WoowVacuumEntityControls } from "./components/WoowVacuumEntityControls";
export type { WoowVacuumEntityControlsProps } from "./components/WoowVacuumEntityControls";
