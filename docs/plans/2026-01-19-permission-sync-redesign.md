# Permission Sync Redesign

**Date**: 2026-01-19
**Status**: Approved

## Problem

Data and control do not sync between HA Core (Permission Manager addon) and the dashboard. Changes made in one place don't reflect in the other.

## Decision

HA Permission Manager addon is the **source of truth**. The dashboard is a read/write UI layer with no local persistence.

## HA Entity Structure

The Permission Manager addon creates select entities:

- **Entity ID**: `select.perm_{username}_{resource}` (normalized names)
- **Friendly Name**: `{username} - {resource}`
- **State**: `0`=denied, `1`=view, `2`=control, `3`=full
- **One entity per user-resource pair**

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Home Assistant                        │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Permission Manager Addon                        │    │
│  │  select.perm_admin_客廳 = 3                      │    │
│  │  select.perm_admin_廚房 = 0                      │    │
│  │  select.perm_user_客廳 = 1                       │    │
│  └─────────────────────────────────────────────────┘    │
│         ▲                    │                           │
│         │ select.select_     │ state_changed            │
│         │ option service     │ events                   │
└─────────┼────────────────────┼───────────────────────────┘
          │                    ▼
┌─────────────────────────────────────────────────────────┐
│                    Dashboard                             │
│  ┌──────────────┐    ┌──────────────────────────────┐   │
│  │ Permission   │◄───│ usePermissionStore (Zustand) │   │
│  │ Matrix UI    │    │ - No localStorage            │   │
│  └──────────────┘    │ - State from entities only   │   │
│                      └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## Data Model

```typescript
interface PermissionEntry {
  entityId: string;      // "select.perm_admin_客廳"
  userName: string;      // "admin"
  resourceName: string;  // "客廳"
  level: PermissionLevel; // "denied" | "view" | "control" | "full"
}

interface PermissionState {
  entries: PermissionEntry[];
  userNames: string[];      // Unique users from entries
  resourceNames: string[];  // Unique resources from entries
  connection: Connection | null;
}
```

## Implementation

### 1. Parse Entities

```typescript
function parsePermissionEntity(entity: HassEntity): PermissionEntry | null {
  if (!entity.entity_id.startsWith("select.perm_")) return null;

  const friendlyName = entity.attributes?.friendly_name;
  if (!friendlyName) return null;

  const parts = friendlyName.split(" - ");
  if (parts.length !== 2) return null;

  const [userName, resourceName] = parts;

  return {
    entityId: entity.entity_id,
    userName,
    resourceName,
    level: VALUE_TO_LEVEL[entity.state] ?? "denied",
  };
}
```

### 2. Load Permissions

```typescript
loadPermissionsFromEntities: (entities: Record<string, HassEntity>) => {
  const entries: PermissionEntry[] = [];
  const userNames = new Set<string>();
  const resourceNames = new Set<string>();

  Object.values(entities).forEach((entity) => {
    const parsed = parsePermissionEntity(entity);
    if (parsed) {
      entries.push(parsed);
      userNames.add(parsed.userName);
      resourceNames.add(parsed.resourceName);
    }
  });

  set({
    entries,
    userNames: Array.from(userNames).sort(),
    resourceNames: Array.from(resourceNames).sort(),
  });
}
```

### 3. Update Permission

```typescript
setPermission: async (userName: string, resourceName: string, level: PermissionLevel) => {
  const { entries, connection } = get();

  if (!connection) return;

  const entry = entries.find(
    (e) => e.userName === userName && e.resourceName === resourceName
  );

  if (!entry) {
    console.warn(`No entity found for ${userName} - ${resourceName}`);
    return;
  }

  await callService(connection, "select", "select_option", {
    option: LEVEL_TO_VALUE[level],
  }, {
    entity_id: entry.entityId,
  });
}
```

### 4. Real-Time Sync

```typescript
subscribeToPermissionChanges: (connection: Connection) => {
  return connection.subscribeEvents((event) => {
    if (event.event_type !== "state_changed") return;

    const { entity_id, new_state } = event.data;
    if (!entity_id.startsWith("select.perm_")) return;

    if (new_state) {
      get().updateEntry(new_state);
    } else {
      get().removeEntry(entity_id);
    }
  }, "state_changed");
}
```

## Error Handling

| Scenario | Handling |
|----------|----------|
| No HA connection | Show "Connecting..." state, disable buttons |
| No `select.perm_*` entities | Show "No permissions configured" message |
| Service call fails | Show toast error, don't update local state |
| Entity removed while viewing | Real-time subscription removes from UI |
| WebSocket disconnects | Re-subscribe on reconnect |

## What Gets Removed

- localStorage persistence (`STORAGE_KEY`)
- Local `rules` state map
- Complex entity ID generation (`generateEntityId`)
- Entity mapping (`keyToEntity`, `entityToKey`)
- Tabs for Areas/Labels/Devices/Panels
- HA registry matching logic (users, areas, devices, labels)

## Files to Modify

1. `src/stores/permissionStore.ts` - Rewrite with entity-based state
2. `src/features/settings/permissions/PermissionManager.tsx` - Remove registry dependencies
3. `src/features/settings/permissions/PermissionMatrix.tsx` - Use userName/resourceName from entries

## Out of Scope (YAGNI)

- Creating new permission entities (addon's job)
- Deleting permission entities (addon's job)
- Validating users/resources against HA registry
- Offline mode / caching
