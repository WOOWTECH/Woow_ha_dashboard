// ============================================
// Woowtech HA Core-compatible Water Heater components
// ============================================

// Hook for single water heater entity control
export { useWaterHeaterControl, WaterHeaterEntityFeature, WaterHeaterState } from "./hooks/useWaterHeaterControl";
export type { UseWaterHeaterControlOptions, UseWaterHeaterControlReturn, WaterHeaterAttributes } from "./hooks/useWaterHeaterControl";

// Full entity controls component
export { WoowWaterHeaterEntityControls } from "./components/WoowWaterHeaterEntityControls";
export type { WoowWaterHeaterEntityControlsProps } from "./components/WoowWaterHeaterEntityControls";
