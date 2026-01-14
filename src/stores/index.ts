// Stores
export { useRegistryStore } from "./registryStore";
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
  RegistryEvent,
  EntityUpdatePayload,
  DeviceUpdatePayload,
  RegistryStore,
  UIStore,
  ModalType,
} from "./types";
