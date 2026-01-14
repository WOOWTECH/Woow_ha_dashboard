"use client";

import { useMemo } from "react";
import Fuse from "fuse.js";
import type { HassEntity } from "@/types/ha";
import type { FilterState } from "@/components/filtering";
import { useDebouncedValue } from "./useDebouncedValue";

interface FilteredEntitiesResult {
  filtered: HassEntity[];
  filteredCount: number;
  totalCount: number;
}

interface FilterOptions {
  /** Map of entity_id to area_id */
  entityToArea?: Map<string, string>;
  /** Map of entity_id to labels array */
  entityLabels?: Map<string, string[]>;
}

/**
 * Hook to filter entities based on search, area, domain, labels, and state.
 * Uses Fuse.js for fuzzy search with debouncing.
 */
export function useFilteredEntities(
  entities: HassEntity[],
  filters: FilterState,
  options: FilterOptions = {}
): FilteredEntitiesResult {
  const { entityToArea, entityLabels } = options;

  // Debounce search value for performance
  const debouncedSearch = useDebouncedValue(filters.search, 200);

  // Step 1: Filter by domain (fastest)
  const domainFiltered = useMemo(() => {
    if (filters.domains.length === 0) return entities;
    return entities.filter((entity) => {
      const domain = entity.entity_id.split(".")[0];
      return filters.domains.includes(domain);
    });
  }, [entities, filters.domains]);

  // Step 2: Filter by area
  const areaFiltered = useMemo(() => {
    if (filters.areas.length === 0 || !entityToArea) return domainFiltered;
    return domainFiltered.filter((entity) => {
      const areaId = entityToArea.get(entity.entity_id);
      // Include entities with no area if "none" is selected
      if (!areaId) return filters.areas.includes("none");
      return filters.areas.includes(areaId);
    });
  }, [domainFiltered, filters.areas, entityToArea]);

  // Step 3: Filter by labels
  const labelFiltered = useMemo(() => {
    if (filters.labels.length === 0 || !entityLabels) return areaFiltered;
    return areaFiltered.filter((entity) => {
      const labels = entityLabels.get(entity.entity_id) || [];
      // Entity matches if it has ANY of the selected labels
      return filters.labels.some((label) => labels.includes(label));
    });
  }, [areaFiltered, filters.labels, entityLabels]);

  // Step 4: Filter by state
  const stateFiltered = useMemo(() => {
    if (filters.states.length === 0) return labelFiltered;
    return labelFiltered.filter((entity) => {
      const state = entity.state.toLowerCase();
      // Map common states to filter values
      if (filters.states.includes("on") && state === "on") return true;
      if (filters.states.includes("off") && state === "off") return true;
      if (filters.states.includes("unavailable") && state === "unavailable")
        return true;
      if (
        filters.states.includes("unknown") &&
        (state === "unknown" || state === "")
      )
        return true;
      // "other" catches everything else
      if (
        filters.states.includes("other") &&
        !["on", "off", "unavailable", "unknown", ""].includes(state)
      )
        return true;
      return false;
    });
  }, [labelFiltered, filters.states]);

  // Step 5: Fuzzy search (runs on already-filtered set)
  const searchFiltered = useMemo(() => {
    if (!debouncedSearch.trim()) return stateFiltered;

    const fuse = new Fuse(stateFiltered, {
      keys: [
        { name: "attributes.friendly_name", weight: 2 },
        { name: "entity_id", weight: 1 },
      ],
      threshold: 0.4,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });

    return fuse.search(debouncedSearch).map((result) => result.item);
  }, [stateFiltered, debouncedSearch]);

  return {
    filtered: searchFiltered,
    filteredCount: searchFiltered.length,
    totalCount: entities.length,
  };
}

/**
 * Get unique domains from entities with counts
 */
export function getDomainOptions(entities: HassEntity[]) {
  const domainCounts = new Map<string, number>();
  entities.forEach((entity) => {
    const domain = entity.entity_id.split(".")[0];
    domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
  });

  return Array.from(domainCounts.entries())
    .map(([domain, count]) => ({
      value: domain,
      label: formatDomainLabel(domain),
      count,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Get unique states from entities with counts
 */
export function getStateOptions(entities: HassEntity[]) {
  const stateCounts = new Map<string, number>();
  entities.forEach((entity) => {
    const state = entity.state.toLowerCase();
    let category: string;
    if (state === "on") category = "on";
    else if (state === "off") category = "off";
    else if (state === "unavailable") category = "unavailable";
    else if (state === "unknown" || state === "") category = "unknown";
    else category = "other";
    stateCounts.set(category, (stateCounts.get(category) || 0) + 1);
  });

  const stateLabels: Record<string, string> = {
    on: "On",
    off: "Off",
    unavailable: "Unavailable",
    unknown: "Unknown",
    other: "Other",
  };

  return ["on", "off", "unavailable", "unknown", "other"]
    .filter((state) => stateCounts.has(state))
    .map((state) => ({
      value: state,
      label: stateLabels[state],
      count: stateCounts.get(state) || 0,
    }));
}

function formatDomainLabel(domain: string): string {
  return domain
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
