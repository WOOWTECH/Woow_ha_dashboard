// ============================================
// Woowtech HA Core-compatible Humidifier components
// ============================================

// Hook for single humidifier entity control
export { useHumidifierControl, HumidifierEntityFeature, HumidifierAction } from "./hooks/useHumidifierControl";
export type { UseHumidifierControlOptions, UseHumidifierControlReturn, HumidifierAttributes } from "./hooks/useHumidifierControl";

// Full entity controls component
export { WoowHumidifierEntityControls } from "./components/WoowHumidifierEntityControls";
export type { WoowHumidifierEntityControlsProps } from "./components/WoowHumidifierEntityControls";
