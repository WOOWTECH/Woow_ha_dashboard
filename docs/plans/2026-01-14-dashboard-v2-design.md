# Home Assistant Dashboard v2 - Design Document

**Date:** 2026-01-14
**Status:** Approved
**Purpose:** Professional-grade dashboard with registry support and hierarchical navigation

## Overview

Expand the existing HA Dashboard to support full device/area registry integration, hierarchical navigation via collapsible sidebar, and advanced entity controls through modal dialogs.

### Key Decisions

- **Navigation:** Sidebar-first with collapsible icon mode
- **Detail View:** Centered modal with domain-specific controls
- **Sidebar Sections:** Areas, Devices, All Entities, Scenes, Scripts, Automations
- **State Updates:** Subtle highlight animation on entity state changes
- **Architecture:** Extend existing HAContext (Option A)

## Data Model

### Registry Types

```typescript
interface DeviceRegistryEntry {
  id: string;
  name: string;
  name_by_user: string | null;
  area_id: string | null;
  manufacturer: string | null;
  model: string | null;
  sw_version: string | null;
  hw_version: string | null;
  via_device_id: string | null;
  disabled_by: string | null;
  entry_type: string | null;
}

interface AreaRegistryEntry {
  area_id: string;
  name: string;
  picture: string | null;
  icon: string | null;
  floor_id: string | null;
}

interface EntityRegistryEntry {
  entity_id: string;
  device_id: string | null;
  area_id: string | null;
  name: string | null;
  icon: string | null;
  platform: string;
  disabled_by: string | null;
  hidden_by: string | null;
}
```

### Relationship Maps

```typescript
interface RegistryMaps {
  entityToDevice: Map<string, string>;
  deviceToArea: Map<string, string>;
  entityToArea: Map<string, string>;
  entitiesByArea: Map<string, string[]>;
  entitiesByDevice: Map<string, string[]>;
  devicesByArea: Map<string, string[]>;
}
```

## Extended HAContext

### New State

```typescript
interface HAContextState {
  // Existing
  connection: Connection | null;
  entities: HassEntities;
  status: ConnectionStatus;
  error: HAError | null;

  // New: Registry Data
  devices: DeviceRegistryEntry[];
  areas: AreaRegistryEntry[];
  entityRegistry: EntityRegistryEntry[];
  scenes: HassEntity[];
  scripts: HassEntity[];
  automations: HassEntity[];

  // New: Relationship Maps
  registry: RegistryMaps;

  // New: Config
  config: HassConfig | null;

  // New: Registry refresh
  refreshRegistry: () => Promise<void>;
}
```

### Registry Fetching

```typescript
const fetchRegistries = async (conn: Connection) => {
  const [devices, areas, entityReg, config] = await Promise.all([
    conn.sendMessagePromise({ type: "config/device_registry/list" }),
    conn.sendMessagePromise({ type: "config/area_registry/list" }),
    conn.sendMessagePromise({ type: "config/entity_registry/list" }),
    conn.sendMessagePromise({ type: "get_config" }),
  ]);

  const registry = buildRegistryMaps(entityReg, devices, areas);
  return { devices, areas, entityReg, config, registry };
};
```

## Sidebar Structure

### Component Hierarchy

```
Sidebar (collapsible container)
├── SidebarHeader (logo, collapse toggle)
├── SidebarNav
│   ├── NavSection: Areas
│   ├── NavSection: Devices
│   ├── NavSection: All Entities (by domain)
│   ├── NavSection: Scenes
│   ├── NavSection: Scripts
│   └── NavSection: Automations
└── SidebarFooter (settings, theme toggle)
```

### Sidebar State

```typescript
interface SidebarState {
  collapsed: boolean;
  activeSection: SidebarSection;
  activeItemId: string | null;
  expandedSections: Set<string>;
}

type SidebarSection =
  | 'areas'
  | 'devices'
  | 'entities'
  | 'scenes'
  | 'scripts'
  | 'automations';
```

## Entity Detail Modal

### Structure

```
EntityDetailModal
├── ModalHeader (icon, name, state, close)
├── ModalBody
│   ├── QuickActions
│   ├── DomainControls
│   └── EntityInfo
└── ModalFooter (more options)
```

### Domain Controls

| Domain | Controls |
|--------|----------|
| light | Power toggle, brightness slider, color temp, RGB picker |
| climate | Temperature setpoint, HVAC mode, fan mode, preset |
| media_player | Play/pause, prev/next, volume, source selector |
| scene/script | Activate button, last activated |
| switch | Toggle button |
| cover | Open/close/stop, position slider |

## Main Content Layout

### View Types

- **AreasView:** Entities grouped by area, then by domain
- **DevicesView:** Devices with their child entities
- **EntitiesView:** Flat list filtered by domain
- **ActivatablesView:** Scenes/Scripts/Automations list

### Responsive Grid

```css
grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
```

### State Change Highlight

- Brief ring + glow animation (1.5s duration)
- Uses `animate-pulse-glow` custom animation

## File Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── SidebarNav.tsx
│   │   ├── SidebarItem.tsx
│   │   ├── MainContent.tsx
│   │   └── AppShell.tsx
│   ├── ui/
│   │   ├── Modal.tsx (updated)
│   │   ├── ColorPicker.tsx
│   │   └── TemperatureInput.tsx
│   └── entities/
│       ├── EntityCard.tsx
│       ├── EntityDetailModal.tsx
│       ├── EntityIcon.tsx
│       └── controls/
│           ├── LightControls.tsx
│           ├── ClimateControls.tsx
│           ├── MediaPlayerControls.tsx
│           └── ActivatableControls.tsx
├── context/
│   ├── HAContext.tsx (updated)
│   └── SidebarContext.tsx
├── hooks/
│   ├── useRegistry.ts
│   ├── useEntitiesByArea.ts
│   ├── useEntitiesByDevice.ts
│   └── useEntityHighlight.ts
├── lib/ha/
│   ├── registry.ts
│   └── types.ts (updated)
└── features/
    ├── areas/
    ├── devices/
    └── activatables/
```

## Dependencies

```json
{
  "framer-motion": "^11.x"
}
```

## Implementation Order

1. Registry types and interfaces
2. HAContext registry fetching
3. Registry hooks
4. Sidebar components
5. AppShell layout
6. EntityCard (unified)
7. EntityDetailModal + controls
8. Content views (Areas, Devices, Entities)
9. State change highlights
10. Testing
