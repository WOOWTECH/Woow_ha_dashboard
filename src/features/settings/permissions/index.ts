// Permission Manager feature exports
export { PermissionManager } from "./PermissionManager";
export { PermissionMatrix } from "./PermissionMatrix";

// Re-export from store for convenience
export {
  usePermissionStore,
  usePermissionEntries,
  usePermissionUsers,
  usePermissionResources,
  usePermissionLoading,
  usePermissionError,
  type PermissionLevel,
  type PermissionEntry,
  type ResourceType,
} from "@/stores/permissionStore";
