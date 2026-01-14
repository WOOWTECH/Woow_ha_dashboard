// Stores
export { useRegistryStore } from "./registryStore";
export { useHistoryStore } from "./historyStore";
export { useUIStore } from "./uiStore";
export { useEntityStore } from "./entityStore";

// Registry Store Selectors
export {
  useEntityRegistry,
  useDeviceRegistry,
  useAreaRegistry,
  useDeviceEntities,
  useAreaEntities,
  useAreaDevices,
  useEntityToAreaMap,
} from "./registryStore";

// Entity Store Selectors
export {
  useEntity,
  useEntities,
  useAllEntities,
  useEntitiesByDomain,
  useEntityCount,
} from "./entityStore";

// History Store Selectors
export {
  useEntityHistory,
  useHistoryLoading,
  useHistoryError,
} from "./historyStore";

// UI Store Selectors
export {
  useActiveModal,
  useSelectedEntity,
  useSelectedDevice,
  useIsEditing,
  useEditingField,
} from "./uiStore";

// Types
export type {
  EntityRegistryEntry,
  DeviceRegistryEntry,
  AreaRegistryEntry,
  LabelRegistryEntry,
  FloorRegistryEntry,
  HistoryState,
  HistoryCache,
  RegistryEvent,
  EntityUpdatePayload,
  DeviceUpdatePayload,
  RegistryStore,
  HistoryStore,
  UIStore,
  ModalType,
} from "./types";
