// ============================================
// Woowtech HA Core-compatible Alarm Panel components
// ============================================

// Hook for single alarm panel entity control
export { useAlarmPanelControl, AlarmControlPanelEntityFeature, AlarmControlPanelState, AlarmCodeFormat } from "./hooks/useAlarmPanelControl";
export type { UseAlarmPanelControlOptions, UseAlarmPanelControlReturn, AlarmPanelAttributes } from "./hooks/useAlarmPanelControl";

// Full entity controls component
export { WoowAlarmPanelEntityControls } from "./components/WoowAlarmPanelEntityControls";
export type { WoowAlarmPanelEntityControlsProps } from "./components/WoowAlarmPanelEntityControls";
