// ============================================
// Woowtech HA Core-compatible Camera components
// ============================================

// Hook for single camera entity control
export { useCameraControl, CameraEntityFeature, CameraState } from "./hooks/useCameraControl";
export type { UseCameraControlOptions, UseCameraControlReturn, CameraAttributes } from "./hooks/useCameraControl";

// Full entity controls component
export { WoowCameraEntityControls } from "./components/WoowCameraEntityControls";
export type { WoowCameraEntityControlsProps } from "./components/WoowCameraEntityControls";
