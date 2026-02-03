// ============================================
// Woowtech HA Core-compatible Valve components
// ============================================

// Hook for single valve entity control
export { useValveControl, ValveEntityFeature, ValveState, ValveDeviceClass } from "./hooks/useValveControl";
export type { UseValveControlOptions, UseValveControlReturn, ValveAttributes } from "./hooks/useValveControl";

// Full entity controls component
export { WoowValveEntityControls } from "./components/WoowValveEntityControls";
export type { WoowValveEntityControlsProps } from "./components/WoowValveEntityControls";
