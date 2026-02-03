/**
 * Permission Management Types
 *
 * Defines the data structures for the Permission Manager feature.
 */

/** Permission access levels (cycles: denied → view → control → full → denied) */
export type PermissionLevel = "denied" | "view" | "control" | "full";

/** Types of resources that can have permissions assigned */
export type ResourceType = "area" | "label" | "device" | "panel";

/** Order of permission levels for cycling */
export const PERMISSION_LEVEL_ORDER: PermissionLevel[] = [
  "denied",
  "view",
  "control",
  "full",
];

/** Display configuration for each permission level */
export const PERMISSION_LEVEL_CONFIG: Record<
  PermissionLevel,
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  denied: {
    label: "Denied",
    color: "text-red-500",
    bgColor: "bg-red-500/20",
    borderColor: "border-red-500",
  },
  view: {
    label: "View",
    color: "text-blue-500",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500",
  },
  control: {
    label: "Control",
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/20",
    borderColor: "border-yellow-500",
  },
  full: {
    label: "Full",
    color: "text-green-500",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500",
  },
};

/** Home Assistant user from auth registry */
export interface HAUser {
  id: string;
  name: string;
  is_owner: boolean;
  is_active: boolean;
  local_only: boolean;
  system_generated: boolean;
  group_ids: string[];
  credentials: Array<{ type: string }>;
}

/** Simplified user for display in permission matrix */
export interface PermissionUser {
  id: string;
  name: string;
  isAdmin: boolean;
  isActive: boolean;
}

/** A single permission rule */
export interface PermissionRule {
  userId: string;
  resourceType: ResourceType;
  resourceId: string;
  level: PermissionLevel;
}

/** Panel definitions for the dashboard */
export const DASHBOARD_PANELS: Array<{ id: string; name: string }> = [
  { id: "dashboard", name: "Dashboard" },
  { id: "space", name: "Space" },
  { id: "control", name: "Control" },
  { id: "timeline", name: "Timeline" },
  { id: "planner", name: "Planner" },
  { id: "settings", name: "Settings" },
];

/** Helper to get next permission level in cycle */
export function cyclePermissionLevel(current: PermissionLevel): PermissionLevel {
  const idx = PERMISSION_LEVEL_ORDER.indexOf(current);
  return PERMISSION_LEVEL_ORDER[(idx + 1) % PERMISSION_LEVEL_ORDER.length];
}

/** Helper to create permission rule key */
export function createPermissionKey(
  userId: string,
  resourceType: ResourceType,
  resourceId: string
): string {
  return `${userId}:${resourceType}:${resourceId}`;
}

/** Helper to parse permission rule key */
export function parsePermissionKey(key: string): {
  userId: string;
  resourceType: ResourceType;
  resourceId: string;
} | null {
  const parts = key.split(":");
  if (parts.length !== 3) return null;
  return {
    userId: parts[0],
    resourceType: parts[1] as ResourceType,
    resourceId: parts[2],
  };
}
