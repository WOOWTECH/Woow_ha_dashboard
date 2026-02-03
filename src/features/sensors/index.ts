// ============================================
// Woowtech HA Core-compatible Sensor components
// ============================================

// Hook for fetching all sensors
export { useSensors } from "./hooks/useSensors";

// Hook for single sensor display
export { useSensorDisplay, SensorDeviceClass, SensorStateClass } from "./hooks/useSensorDisplay";
export type { UseSensorDisplayOptions, UseSensorDisplayReturn, SensorAttributes } from "./hooks/useSensorDisplay";

// Card component
export { SensorCard } from "./components/SensorCard";

// Full entity controls component
export { WoowSensorEntityControls } from "./components/WoowSensorEntityControls";
export type { WoowSensorEntityControlsProps } from "./components/WoowSensorEntityControls";
