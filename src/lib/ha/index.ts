export { createAuth, saveCredentials, loadCredentials, clearCredentials, validateUrl, validateToken } from "./auth";
export { createConnection, parseConnectionError } from "./connection";
export { subscribeToEntities, type EntitySubscriptionCallback, type UnsubscribeFunction } from "./subscriptions";
export { callService } from "./services";
export {
  fetchRegistries,
  buildRegistryMaps,
  getDeviceDisplayName,
  getAreaDisplayName,
  filterEntitiesByDomain,
  groupEntitiesByDomain,
  getUniqueDomains,
  type RegistryData,
} from "./registry";
export * from "./types";
