# Home Assistant Deep Integration - Design Document

**Date:** 2026-01-14
**Status:** Approved
**Purpose:** Full HA frontend experience with registry engine, entity more info, device details, and advanced controls

## Overview

Replicate the complete Home Assistant "Entity More Info" and "Device Details" experience. This includes real-time telemetry, historical data, configuration settings, and complex relational mapping.

### Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Use Case | Complete HA replacement | Both monitoring and administration |
| State Management | Zustand | Clean separation, minimal boilerplate |
| History/Charting | Recharts | React-native, tree-shakeable |
| Dynamic UI | Runtime bitmask | Single source of truth |
| Registry Sync | WebSocket subscriptions | True real-time updates |

## Architecture

### Store Architecture (Zustand)

```
┌─────────────────────────────────────────────────────────┐
│                    Zustand Stores                        │
├─────────────────┬─────────────────┬─────────────────────┤
│  RegistryStore  │  HistoryStore   │     UIStore         │
├─────────────────┼─────────────────┼─────────────────────┤
│ - devices[]     │ - cache<id,     │ - activeModal       │
│ - areas[]       │     states[]>   │ - selectedEntity    │
│ - entityReg[]   │ - loading{}     │ - selectedDevice    │
│ - labels[]      │ - timeRange     │ - sidebarState      │
│ - relationships │                 │ - editingState      │
│ - subscriptions │                 │                     │
└─────────────────┴─────────────────┴─────────────────────┘
```

### Data Flow

1. **Connection established** → Fetch initial registries → Populate `RegistryStore`
2. **Subscribe to registry events** → WebSocket pushes updates → Store auto-updates
3. **User opens entity modal** → Fetch history → Cache in `HistoryStore`
4. **User edits entity** → Call HA service → Registry event fires → UI updates

### Relationship Engine

Pre-computed lookup maps for O(1) access:
- `entityById: Map<entity_id, EntityRegistryEntry>`
- `deviceById: Map<device_id, DeviceRegistryEntry>`
- `entitiesByDevice: Map<device_id, entity_id[]>`
- `entitiesByArea: Map<area_id, entity_id[]>`
- `devicesByArea: Map<area_id, device_id[]>`

## Type Definitions

### Feature Bitmask Constants

```typescript
export const LightFeatures = {
  BRIGHTNESS: 1,
  COLOR_TEMP: 2,
  EFFECT: 4,
  FLASH: 8,
  COLOR: 16,
  TRANSITION: 32,
  WHITE_VALUE: 128,
} as const;

export const ClimateFeatures = {
  TARGET_TEMPERATURE: 1,
  TARGET_TEMPERATURE_RANGE: 2,
  TARGET_HUMIDITY: 4,
  FAN_MODE: 8,
  PRESET_MODE: 16,
  SWING_MODE: 32,
  AUX_HEAT: 64,
} as const;

export const CoverFeatures = {
  OPEN: 1,
  CLOSE: 2,
  SET_POSITION: 4,
  STOP: 8,
  SET_TILT_POSITION: 128,
} as const;

export const MediaPlayerFeatures = {
  PAUSE: 1,
  SEEK: 2,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  PREVIOUS_TRACK: 16,
  NEXT_TRACK: 32,
  TURN_ON: 128,
  TURN_OFF: 256,
  PLAY_MEDIA: 512,
  VOLUME_STEP: 1024,
  SELECT_SOURCE: 2048,
  STOP: 4096,
  PLAY: 16384,
  SELECT_SOUND_MODE: 65536,
} as const;

export const FanFeatures = {
  SET_SPEED: 1,
  OSCILLATE: 2,
  DIRECTION: 4,
  PRESET_MODE: 8,
} as const;

export const VacuumFeatures = {
  TURN_ON: 1,
  TURN_OFF: 2,
  PAUSE: 4,
  STOP: 8,
  RETURN_HOME: 16,
  FAN_SPEED: 32,
  BATTERY: 64,
  STATUS: 128,
  SEND_COMMAND: 256,
  LOCATE: 512,
  CLEAN_SPOT: 1024,
  MAP: 2048,
  STATE: 4096,
  START: 8192,
} as const;
```

### Registry Types

```typescript
interface EntityRegistryEntry {
  entity_id: string;
  device_id: string | null;
  area_id: string | null;
  name: string | null;
  icon: string | null;
  platform: string;
  disabled_by: 'user' | 'integration' | 'config_entry' | null;
  hidden_by: 'user' | 'integration' | null;
  entity_category: 'config' | 'diagnostic' | null;
  unique_id: string;
  config_entry_id: string | null;
  labels: string[];
}

interface DeviceRegistryEntry {
  id: string;
  name: string;
  name_by_user: string | null;
  area_id: string | null;
  manufacturer: string | null;
  model: string | null;
  sw_version: string | null;
  hw_version: string | null;
  serial_number: string | null;
  via_device_id: string | null;
  config_entries: string[];
  connections: [string, string][];
  identifiers: [string, string][];
  disabled_by: 'user' | 'integration' | 'config_entry' | null;
  entry_type: 'service' | null;
}

interface AreaRegistryEntry {
  area_id: string;
  name: string;
  picture: string | null;
  icon: string | null;
  floor_id: string | null;
}

interface LabelRegistryEntry {
  label_id: string;
  name: string;
  color: string | null;
  icon: string | null;
  description: string | null;
}
```

### Store Interfaces

```typescript
interface RegistryStore {
  // Data
  devices: DeviceRegistryEntry[];
  areas: AreaRegistryEntry[];
  entities: EntityRegistryEntry[];
  labels: LabelRegistryEntry[];

  // Lookup maps
  entityById: Map<string, EntityRegistryEntry>;
  deviceById: Map<string, DeviceRegistryEntry>;
  areaById: Map<string, AreaRegistryEntry>;

  // Relationship maps
  entitiesByDevice: Map<string, string[]>;
  entitiesByArea: Map<string, string[]>;
  devicesByArea: Map<string, string[]>;

  // Actions
  fetchAll: (conn: Connection) => Promise<void>;
  subscribeToUpdates: (conn: Connection) => void;
  updateEntity: (entityId: string, updates: Partial<EntityRegistryEntry>) => Promise<void>;
  updateDevice: (deviceId: string, updates: Partial<DeviceRegistryEntry>) => Promise<void>;
  upsertEntity: (entity: EntityRegistryEntry) => void;
  upsertDevice: (device: DeviceRegistryEntry) => void;
  upsertArea: (area: AreaRegistryEntry) => void;
  removeEntity: (entityId: string) => void;
  removeDevice: (deviceId: string) => void;
  removeArea: (areaId: string) => void;
  rebuildMaps: () => void;
}

interface HistoryStore {
  cache: Map<string, HistoryCache>;
  loading: Set<string>;
  errors: Map<string, string>;
  defaultTimeRange: number;
  cacheMaxAge: number;

  fetchHistory: (conn: Connection, entityId: string, hours?: number) => Promise<HistoryState[]>;
  clearCache: (entityId?: string) => void;
  isStale: (entityId: string) => boolean;
}

interface UIStore {
  activeModal: 'entity' | 'device' | null;
  selectedEntityId: string | null;
  selectedDeviceId: string | null;
  editingField: string | null;

  openEntityModal: (entityId: string) => void;
  openDeviceModal: (deviceId: string) => void;
  closeModal: () => void;
  setEditingField: (field: string | null) => void;
}
```

## History System

### History Types

```typescript
interface HistoryState {
  state: string;
  last_changed: string;
  last_updated: string;
  attributes: Record<string, unknown>;
}

interface HistoryCache {
  entityId: string;
  states: HistoryState[];
  startTime: string;
  endTime: string;
  fetchedAt: number;
}
```

### Chart Types by Domain

| Domain | Chart Type | Data Display |
|--------|-----------|--------------|
| sensor (numeric) | Area chart | Continuous line with fill |
| sensor (non-numeric) | Timeline | State blocks with colors |
| binary_sensor | Timeline | On/Off blocks |
| climate | Multi-line | Current temp + target temp |
| light | Area + Timeline | Brightness % + on/off states |
| switch/lock | Timeline | State blocks |

### Caching Strategy

- Cache history for 5 minutes (configurable)
- LRU eviction at 50 entities
- Manual refresh clears specific entity cache

## Component Structure

### Entity More Info Modal

```
EntityMoreInfoModal
├── ModalHeader
│   ├── EntityIcon (dynamic by domain/device_class)
│   ├── EntityName (editable)
│   └── StateDisplay + LastChanged
├── ModalBody
│   ├── QuickActions (toggle, activate)
│   ├── DomainControls (dynamic by domain + supported_features)
│   ├── HistoryChart (Recharts sparkline/area chart)
│   └── AttributesPanel (expandable, shows all attributes)
├── ModalFooter
│   ├── EntitySettings (rename, icon, area, enable/disable)
│   └── RelatedInfo (device link, area link)
```

### Device Detail Modal

```
DeviceDetailModal
├── DeviceHeader
│   ├── DeviceIcon (by integration/manufacturer)
│   ├── DeviceName (editable via name_by_user)
│   └── StatusBadge (working, disabled, offline)
├── DeviceInfo
│   ├── Manufacturer
│   ├── Model
│   ├── Firmware Version (sw_version)
│   ├── Hardware Version (hw_version)
│   ├── Integration (config_entry)
│   └── Via Device (hub/bridge link)
├── AreaAssignment
│   ├── Current Area (with floor)
│   └── AreaSelector dropdown (reassign)
├── LinkedEntities
│   ├── EntityList (grouped by category)
│   │   ├── Primary entities (no category)
│   │   ├── Config entities (entity_category: config)
│   │   └── Diagnostic entities (entity_category: diagnostic)
│   └── Each row: icon, name, state, quick toggle
└── DeviceActions
    ├── Rename Device
    ├── Delete Device (if supported)
    └── Reconfigure (link to HA)
```

## WebSocket Subscriptions

### Registry Events

```typescript
const REGISTRY_EVENTS = [
  'entity_registry_updated',
  'device_registry_updated',
  'area_registry_updated',
  'label_registry_updated',
] as const;

interface RegistryEvent<T = unknown> {
  event_type: string;
  data: {
    action: 'create' | 'update' | 'remove';
    entity_id?: string;
    device_id?: string;
    area_id?: string;
    changes?: Partial<T>;
  };
}
```

### Optimistic Updates

1. Update UI immediately on user action
2. Send request to HA
3. WebSocket event confirms/corrects
4. Rollback on failure

## File Structure

```
src/
├── stores/
│   ├── registryStore.ts
│   ├── historyStore.ts
│   ├── uiStore.ts
│   └── index.ts
├── lib/
│   ├── ha/
│   │   ├── features.ts
│   │   ├── registry.ts
│   │   ├── history.ts
│   │   ├── services.ts
│   │   └── subscriptions.ts
│   └── utils/
│       └── historyUtils.ts
├── components/
│   ├── entities/
│   │   ├── EntityMoreInfo/
│   │   │   ├── index.tsx
│   │   │   ├── EntityHeader.tsx
│   │   │   ├── AttributesPanel.tsx
│   │   │   └── EntitySettings.tsx
│   │   └── controls/
│   │       ├── LightControls.tsx
│   │       ├── ClimateControls.tsx
│   │       ├── CoverControls.tsx
│   │       ├── FanControls.tsx
│   │       ├── VacuumControls.tsx
│   │       └── LockControls.tsx
│   ├── devices/
│   │   ├── DeviceMoreInfo/
│   │   │   ├── index.tsx
│   │   │   ├── DeviceHeader.tsx
│   │   │   ├── DeviceInfo.tsx
│   │   │   ├── LinkedEntities.tsx
│   │   │   └── DeviceSettings.tsx
│   ├── history/
│   │   ├── HistoryChart.tsx
│   │   ├── NumericChart.tsx
│   │   ├── StateTimeline.tsx
│   │   └── ChartSkeleton.tsx
│   └── ui/
│       ├── ColorPicker.tsx
│       ├── AreaSelector.tsx
│       └── EditableText.tsx
```

## Dependencies

```json
{
  "zustand": "^4.5.x",
  "recharts": "^2.12.x",
  "date-fns": "^3.x",
  "react-colorful": "^5.x"
}
```

## Implementation Order

1. Install dependencies (zustand, recharts, date-fns, react-colorful)
2. Create feature bitmask constants
3. Create Zustand stores (registry, history, UI)
4. Implement registry fetch and WebSocket subscriptions
5. Build history fetch and caching
6. Create HistoryChart components (NumericChart, StateTimeline)
7. Build EntityMoreInfo modal with dynamic controls
8. Build DeviceMoreInfo modal
9. Add entity/device editing capabilities
10. Integrate with existing components
11. Test real-time sync and optimistic updates
