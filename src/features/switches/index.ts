// Legacy exports
export { useSwitches } from "./hooks/useSwitches";
export { SwitchCard } from "./components/SwitchCard";

// ============================================
// Woowtech HA Core-compatible components
// ============================================

// Hook for single switch control
export { useSwitchControl } from "./hooks/useSwitchControl";
export type { UseSwitchControlOptions, UseSwitchControlReturn } from "./hooks/useSwitchControl";

// Toggle control component
export { WoowSwitchToggle } from "./components/WoowSwitchToggle";
export type { WoowSwitchToggleProps } from "./components/WoowSwitchToggle";

// Full entity controls component
export { WoowSwitchEntityControls } from "./components/WoowSwitchEntityControls";
export type { WoowSwitchEntityControlsProps } from "./components/WoowSwitchEntityControls";
