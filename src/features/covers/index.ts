// ============================================
// Woowtech HA Core-compatible Cover components
// ============================================

// Hook for single cover entity control
export { useCoverControl, CoverEntityFeature, CoverDeviceClass } from "./hooks/useCoverControl";
export type { UseCoverControlOptions, UseCoverControlReturn, CoverAttributes } from "./hooks/useCoverControl";

// Full entity controls component
export { WoowCoverEntityControls } from "./components/WoowCoverEntityControls";
export type { WoowCoverEntityControlsProps } from "./components/WoowCoverEntityControls";
