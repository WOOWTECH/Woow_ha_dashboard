import type { Connection } from "home-assistant-js-websocket";
import type {
  DeviceRegistryEntry,
  AreaRegistryEntry,
  EntityRegistryEntry,
  RegistryMaps,
  HassConfig,
} from "@/types/ha";

export interface RegistryData {
  devices: DeviceRegistryEntry[];
  areas: AreaRegistryEntry[];
  entityRegistry: EntityRegistryEntry[];
  config: HassConfig;
  registry: RegistryMaps;
}

/**
 * Fetch all registry data from Home Assistant
 */
export async function fetchRegistries(conn: Connection): Promise<RegistryData> {
  const [devicesResult, areasResult, entityRegResult, configResult] = await Promise.all([
    conn.sendMessagePromise<DeviceRegistryEntry[]>({ type: "config/device_registry/list" }),
    conn.sendMessagePromise<AreaRegistryEntry[]>({ type: "config/area_registry/list" }),
    conn.sendMessagePromise<EntityRegistryEntry[]>({ type: "config/entity_registry/list" }),
    conn.sendMessagePromise<HassConfig>({ type: "get_config" }),
  ]);

  const devices = devicesResult || [];
  const areas = areasResult || [];
  const entityRegistry = entityRegResult || [];
  const config = configResult;

  const registry = buildRegistryMaps(entityRegistry, devices, areas);

  return { devices, areas, entityRegistry, config, registry };
}

/**
 * Build relationship maps for O(1) lookups
 */
export function buildRegistryMaps(
  entityRegistry: EntityRegistryEntry[],
  devices: DeviceRegistryEntry[],
  areas: AreaRegistryEntry[]
): RegistryMaps {
  const entityToDevice = new Map<string, string>();
  const deviceToArea = new Map<string, string>();
  const entityToArea = new Map<string, string>();
  const entitiesByArea = new Map<string, string[]>();
  const entitiesByDevice = new Map<string, string[]>();
  const devicesByArea = new Map<string, string[]>();

  // Initialize area maps
  for (const area of areas) {
    entitiesByArea.set(area.area_id, []);
    devicesByArea.set(area.area_id, []);
  }

  // Special "unassigned" area for entities/devices without an area
  entitiesByArea.set("unassigned", []);
  devicesByArea.set("unassigned", []);

  // Map devices to areas
  for (const device of devices) {
    if (device.area_id) {
      deviceToArea.set(device.id, device.area_id);
      const areaDevices = devicesByArea.get(device.area_id) || [];
      areaDevices.push(device.id);
      devicesByArea.set(device.area_id, areaDevices);
    } else {
      const unassigned = devicesByArea.get("unassigned") || [];
      unassigned.push(device.id);
      devicesByArea.set("unassigned", unassigned);
    }
    entitiesByDevice.set(device.id, []);
  }

  // Map entities to devices and areas
  for (const entity of entityRegistry) {
    // Entity to device mapping
    if (entity.device_id) {
      entityToDevice.set(entity.entity_id, entity.device_id);
      const deviceEntities = entitiesByDevice.get(entity.device_id) || [];
      deviceEntities.push(entity.entity_id);
      entitiesByDevice.set(entity.device_id, deviceEntities);
    }

    // Resolve entity's area (entity override > device's area)
    let resolvedAreaId: string | null = null;
    if (entity.area_id) {
      resolvedAreaId = entity.area_id;
    } else if (entity.device_id) {
      resolvedAreaId = deviceToArea.get(entity.device_id) || null;
    }

    if (resolvedAreaId) {
      entityToArea.set(entity.entity_id, resolvedAreaId);
      const areaEntities = entitiesByArea.get(resolvedAreaId) || [];
      areaEntities.push(entity.entity_id);
      entitiesByArea.set(resolvedAreaId, areaEntities);
    } else {
      const unassigned = entitiesByArea.get("unassigned") || [];
      unassigned.push(entity.entity_id);
      entitiesByArea.set("unassigned", unassigned);
    }
  }

  return {
    entityToDevice,
    deviceToArea,
    entityToArea,
    entitiesByArea,
    entitiesByDevice,
    devicesByArea,
  };
}

/**
 * Get display name for a device
 */
export function getDeviceDisplayName(device: DeviceRegistryEntry): string {
  return device.name_by_user || device.name || device.id;
}

/**
 * Get display name for an area
 */
export function getAreaDisplayName(area: AreaRegistryEntry): string {
  return area.name;
}

/**
 * Filter entities by domain
 */
export function filterEntitiesByDomain(
  entityIds: string[],
  domain: string
): string[] {
  return entityIds.filter((id) => id.startsWith(`${domain}.`));
}

/**
 * Group entity IDs by their domain
 */
export function groupEntitiesByDomain(
  entityIds: string[]
): Map<string, string[]> {
  const grouped = new Map<string, string[]>();

  for (const entityId of entityIds) {
    const domain = entityId.split(".")[0];
    const domainEntities = grouped.get(domain) || [];
    domainEntities.push(entityId);
    grouped.set(domain, domainEntities);
  }

  return grouped;
}

/**
 * Get all unique domains from entity IDs
 */
export function getUniqueDomains(entityIds: string[]): string[] {
  const domains = new Set<string>();
  for (const entityId of entityIds) {
    domains.add(entityId.split(".")[0]);
  }
  return Array.from(domains).sort();
}
