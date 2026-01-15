# Label Editing Feature Design

## Overview

Add full label management to the Home Assistant Dashboard:
- Create, edit, delete labels in a dedicated Settings page
- Assign labels to entities, devices, areas, automations, scripts, and scenes
- Display labels as colored chips on all card components

## Data Layer

### Type Updates

```typescript
// Update AreaRegistryEntry to include labels
interface AreaRegistryEntry {
  area_id: string;
  name: string;
  picture: string | null;
  icon: string | null;
  floor_id: string | null;
  aliases: string[];
  labels: string[];  // NEW
}

// Update DeviceRegistryEntry to include labels
interface DeviceRegistryEntry {
  id: string;
  name: string;
  // ... existing fields
  labels: string[];  // NEW
}

// New payload types
interface CreateLabelPayload {
  name: string;
  color?: string | null;
  icon?: string | null;
  description?: string | null;
}

interface UpdateLabelPayload {
  name?: string;
  color?: string | null;
  icon?: string | null;
  description?: string | null;
}

// Update existing payloads
interface UpdateAreaPayload {
  // ... existing fields
  labels?: string[];  // NEW
}

interface DeviceUpdatePayload {
  // ... existing fields
  labels?: string[];  // NEW
}
```

### Label Color Palette (14 colors)

```typescript
const LABEL_COLORS = [
  { id: "red", hex: "#ef4444" },
  { id: "orange", hex: "#f97316" },
  { id: "amber", hex: "#f59e0b" },
  { id: "yellow", hex: "#eab308" },
  { id: "lime", hex: "#84cc16" },
  { id: "green", hex: "#22c55e" },
  { id: "teal", hex: "#14b8a6" },
  { id: "cyan", hex: "#06b6d4" },
  { id: "blue", hex: "#3b82f6" },
  { id: "indigo", hex: "#6366f1" },
  { id: "purple", hex: "#a855f7" },
  { id: "pink", hex: "#ec4899" },
  { id: "rose", hex: "#f43f5e" },
  { id: "grey", hex: "#6b7280" },
];
```

### Registry Store Updates

New actions:
- `createLabel(conn, payload)` - calls `config/label_registry/create`
- `updateLabel(conn, labelId, payload)` - calls `config/label_registry/update`
- `deleteLabel(conn, labelId)` - calls `config/label_registry/delete`

New selectors:
- `useLabelUsageCounts()` - returns Map of label_id to usage counts
- `useLabelsForIds(labelIds)` - returns label objects for given IDs

## UI Components

### LabelChip

Small colored chip displaying a label.

Props:
- `label: LabelRegistryEntry`
- `size?: "sm" | "md"` (sm for cards, md for detail panels)
- `onRemove?: () => void` (shows X button when provided)

Visual: Colored dot + text, background tinted with label color.

### LabelPicker

Tag/chip style popover for assigning labels (like GitHub issue labels).

Features:
- Shows currently assigned labels as chips
- "+" button opens popover with searchable list
- Checkboxes show assigned state
- "Create new" option appears when search has no match
- Clicking "Create" opens inline LabelForm

### LabelForm

Inline form for creating/editing a label.

Fields:
- Name (required)
- Color (preset palette selection)
- Icon (optional, mdi format)
- Description (optional, only in settings modal)

### LabelColorPalette

Grid of 14 color swatches for selection.

## Integration Points

### Settings Panels (add LabelPicker)

- `EntitySettings.tsx` - below Area selector
- `DeviceSettings.tsx` - below Area selector
- `AreaModal.tsx` - below Aliases field

### Card Components (add LabelChip display)

- `LightCard.tsx`
- `ClimateCard.tsx`
- `MediaPlayerCard.tsx`
- `SwitchCard.tsx`
- `SensorCard.tsx`
- `BinarySensorCard.tsx`
- `ActivatableCard` in `ActivatablesView.tsx`
- Area cards in `AreasView.tsx`
- Device cards in `DevicesView.tsx`

Labels displayed below item name as a row of small chips.

## Settings Page - Label Management

### LabelsSettings Page

Features:
- Header with "Add Label" button
- Search/filter labels
- List of label cards showing:
  - Label chip (color + name)
  - Usage count ("12 items")
  - Usage summary ("Used by entities, devices, areas")
  - Edit and Delete buttons

### LabelModal

Modal for creating/editing labels with:
- Name input
- Color palette selector
- Icon input (optional)
- Description textarea (optional)

### Delete Confirmation

Shows warning with usage count before deleting.

## File Structure

### New Files

```
src/
├── components/
│   └── labels/
│       ├── LabelChip.tsx
│       ├── LabelPicker.tsx
│       ├── LabelForm.tsx
│       ├── LabelColorPalette.tsx
│       └── index.ts
│
├── features/
│   └── settings/
│       └── labels/
│           ├── LabelsSettings.tsx
│           ├── LabelCard.tsx
│           ├── LabelModal.tsx
│           └── index.ts
│
└── lib/
    └── constants/
        └── labelColors.ts
```

### Files to Modify

| File | Changes |
|------|---------|
| `src/stores/types.ts` | Add labels to Area/Device types, add Label CRUD payloads |
| `src/stores/registryStore.ts` | Add label CRUD actions + helper selectors |
| `src/components/entities/EntityMoreInfo/EntitySettings.tsx` | Add LabelPicker |
| `src/components/devices/DeviceMoreInfo/DeviceSettings.tsx` | Add LabelPicker |
| `src/features/areas/components/AreaModal.tsx` | Add LabelPicker |
| `src/features/lights/components/LightCard.tsx` | Add LabelChip display |
| `src/features/climate/components/ClimateCard.tsx` | Add LabelChip display |
| `src/features/media-player/components/MediaPlayerCard.tsx` | Add LabelChip display |
| `src/features/switches/components/SwitchCard.tsx` | Add LabelChip display |
| `src/features/sensors/components/SensorCard.tsx` | Add LabelChip display |
| `src/features/binary-sensors/components/BinarySensorCard.tsx` | Add LabelChip display |
| `src/features/activatables/ActivatablesView.tsx` | Add LabelChip to ActivatableCard |
| `src/features/areas/AreasView.tsx` | Add LabelChip to area cards |
| `src/features/devices/DevicesView.tsx` | Add LabelChip to device cards |
| `src/features/settings/SettingsView.tsx` | Add Labels navigation item |

## API Reference

| Action | HA WebSocket Type |
|--------|-------------------|
| Create Label | `config/label_registry/create` |
| Update Label | `config/label_registry/update` |
| Delete Label | `config/label_registry/delete` |
| Update Entity Labels | `config/entity_registry/update` with `labels: string[]` |
| Update Device Labels | `config/device_registry/update` with `labels: string[]` |
| Update Area Labels | `config/area_registry/update` with `labels: string[]` |
