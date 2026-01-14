"use client";

import { useMemo } from "react";
import { useHAContext } from "@/context/HAContext";
import type { HassEntity, DeviceRegistryEntry, AreaRegistryEntry } from "@/types/ha";

/**
 * Get entities for a specific area
 */
export function useEntitiesByArea(areaId: string | null) {
  const { entities, registry } = useHAContext();

  return useMemo(() => {
    if (!areaId) return [];

    const entityIds = registry.entitiesByArea.get(areaId) || [];
    return entityIds
      .map((id) => entities[id])
      .filter((e): e is HassEntity => e !== undefined)
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [areaId, entities, registry.entitiesByArea]);
}

/**
 * Get entities for a specific device
 */
export function useEntitiesByDevice(deviceId: string | null) {
  const { entities, registry } = useHAContext();

  return useMemo(() => {
    if (!deviceId) return [];

    const entityIds = registry.entitiesByDevice.get(deviceId) || [];
    return entityIds
      .map((id) => entities[id])
      .filter((e): e is HassEntity => e !== undefined)
      .sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
  }, [deviceId, entities, registry.entitiesByDevice]);
}

/**
 * Get devices for a specific area
 */
export function useDevicesByArea(areaId: string | null) {
  const { devices, registry } = useHAContext();

  return useMemo(() => {
    if (!areaId) return [];

    const deviceIds = registry.devicesByArea.get(areaId) || [];
    const deviceMap = new Map(devices.map((d) => [d.id, d]));

    return deviceIds
      .map((id) => deviceMap.get(id))
      .filter((d): d is DeviceRegistryEntry => d !== undefined)
      .sort((a, b) =>
        (a.name_by_user || a.name || a.id).localeCompare(
          b.name_by_user || b.name || b.id
        )
      );
  }, [areaId, devices, registry.devicesByArea]);
}

/**
 * Get the area for an entity
 */
export function useEntityArea(entityId: string) {
  const { areas, registry } = useHAContext();

  return useMemo(() => {
    const areaId = registry.entityToArea.get(entityId);
    if (!areaId) return null;
    return areas.find((a) => a.area_id === areaId) || null;
  }, [entityId, areas, registry.entityToArea]);
}

/**
 * Get the device for an entity
 */
export function useEntityDevice(entityId: string) {
  const { devices, registry } = useHAContext();

  return useMemo(() => {
    const deviceId = registry.entityToDevice.get(entityId);
    if (!deviceId) return null;
    return devices.find((d) => d.id === deviceId) || null;
  }, [entityId, devices, registry.entityToDevice]);
}

/**
 * Get entities grouped by domain
 */
export function useEntitiesByDomain() {
  const { entities } = useHAContext();

  return useMemo(() => {
    const grouped = new Map<string, HassEntity[]>();

    for (const entity of Object.values(entities)) {
      const domain = entity.entity_id.split(".")[0];
      const domainEntities = grouped.get(domain) || [];
      domainEntities.push(entity);
      grouped.set(domain, domainEntities);
    }

    // Sort entities within each domain
    for (const [domain, domainEntities] of grouped) {
      domainEntities.sort((a, b) =>
        (a.attributes.friendly_name || a.entity_id).localeCompare(
          b.attributes.friendly_name || b.entity_id
        )
      );
    }

    return grouped;
  }, [entities]);
}

/**
 * Get all unique domains with counts
 */
export function useDomainCounts(): Record<string, number> {
  const { entities } = useHAContext();

  return useMemo(() => {
    const counts: Record<string, number> = {};

    for (const entity of Object.values(entities)) {
      const domain = entity.entity_id.split(".")[0];
      counts[domain] = (counts[domain] || 0) + 1;
    }

    return counts;
  }, [entities]);
}

/**
 * Get areas with entity counts
 */
export function useAreasWithCounts() {
  const { areas, registry } = useHAContext();

  return useMemo(() => {
    return areas
      .map((area) => ({
        ...area,
        entityCount: registry.entitiesByArea.get(area.area_id)?.length || 0,
        deviceCount: registry.devicesByArea.get(area.area_id)?.length || 0,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [areas, registry.entitiesByArea, registry.devicesByArea]);
}

/**
 * Get unassigned entities (no area)
 */
export function useUnassignedEntities() {
  const { entities, registry } = useHAContext();

  return useMemo(() => {
    const unassignedIds = registry.entitiesByArea.get("unassigned") || [];
    return unassignedIds
      .map((id) => entities[id])
      .filter((e): e is HassEntity => e !== undefined);
  }, [entities, registry.entitiesByArea]);
}
