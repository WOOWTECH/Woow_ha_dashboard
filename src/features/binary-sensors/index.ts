// ============================================
// Woowtech HA Core-compatible Binary Sensor components
// ============================================

// Hook for fetching all binary sensors
export { useBinarySensors } from "./hooks/useBinarySensors";

// Hook for single binary sensor display
export { useBinarySensorDisplay, BinarySensorDeviceClass, DEVICE_CLASS_CONFIG } from "./hooks/useBinarySensorDisplay";
export type { UseBinarySensorDisplayOptions, UseBinarySensorDisplayReturn, BinarySensorAttributes, DeviceClassConfig } from "./hooks/useBinarySensorDisplay";

// Card component
export { BinarySensorCard } from "./components/BinarySensorCard";

// Full entity controls component
export { WoowBinarySensorEntityControls } from "./components/WoowBinarySensorEntityControls";
export type { WoowBinarySensorEntityControlsProps } from "./components/WoowBinarySensorEntityControls";
