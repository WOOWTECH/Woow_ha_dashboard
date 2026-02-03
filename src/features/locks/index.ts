// ============================================
// Woowtech HA Core-compatible Lock components
// ============================================

// Hook for single lock entity control
export { useLockControl, LockEntityFeature, LockState } from "./hooks/useLockControl";
export type { UseLockControlOptions, UseLockControlReturn, LockAttributes } from "./hooks/useLockControl";

// Full entity controls component
export { WoowLockEntityControls } from "./components/WoowLockEntityControls";
export type { WoowLockEntityControlsProps } from "./components/WoowLockEntityControls";
