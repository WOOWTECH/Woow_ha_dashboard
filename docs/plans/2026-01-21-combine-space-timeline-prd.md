# PRD: Combine Space and Timeline Sidebars

## Overview

Merge the Timeline sidebar section into the Space section, creating a unified navigation experience. The Space section will contain all tabs for browsing entities and viewing their history.

## Problem Statement

Currently, the sidebar has separate sections for Space (Areas, Devices, Entities, Labels) and Timeline (History, Activity). This separation requires extra navigation and doesn't reflect that history/activity are closely related to the entities users browse in Space.

## Goals

- Consolidate Space and Timeline into a single Space section
- Reduce sidebar navigation complexity
- Maintain all existing functionality
- Keep the tab organization flat and simple

## Non-Goals

- Changing the content/functionality of any existing tab
- Adding new tabs beyond the merge
- Grouping tabs into sub-categories

## Design

### Before (Current State)

```
Sidebar:
├── Dashboard
├── Space (4 tabs)
│   ├── Areas
│   ├── Devices
│   ├── Entities
│   └── Labels
├── Control
├── Timeline (2 tabs)
│   ├── History
│   └── Activity
├── Planner
└── Settings
```

### After (New State)

```
Sidebar:
├── Dashboard
├── Space (6 tabs)
│   ├── Areas
│   ├── Devices
│   ├── Entities
│   ├── Labels
│   ├── History
│   └── Activity
├── Control
├── Planner
└── Settings
```

### Tab Order Rationale

1. **Areas** - Primary organizational unit
2. **Devices** - Hardware view
3. **Entities** - Individual entity view
4. **Labels** - Tag-based organization
5. **History** - Historical state data
6. **Activity** - Recent changes/events

Browse-focused tabs first, time-focused tabs last.

## Technical Changes

### 1. SidebarContext.tsx

Remove `TimelineTab` type and merge into `SpaceTab`:

```typescript
// Before
export type SpaceTab = "areas" | "devices" | "entities" | "labels";
export type TimelineTab = "history" | "activity";

// After
export type SpaceTab = "areas" | "devices" | "entities" | "labels" | "history" | "activity";
// Remove TimelineTab export
```

Update `SidebarSection` to remove "timeline":

```typescript
// Before
export type SidebarSection = "dashboard" | "space" | "control" | "timeline" | "planner" | "settings";

// After
export type SidebarSection = "dashboard" | "space" | "control" | "planner" | "settings";
```

### 2. SidebarNav.tsx

Remove the Timeline NavItem entirely. The Space section will now show count that includes timeline-related items (or keep as aggregate of browse items).

### 3. SpaceView.tsx

Add History and Activity tabs to `SPACE_TABS` array:

```typescript
const SPACE_TABS = [
  { id: "areas", label: "Areas", icon: mdiSofa },
  { id: "devices", label: "Devices", icon: mdiDevices },
  { id: "entities", label: "Entities", icon: mdiFormatListBulletedType },
  { id: "labels", label: "Labels", icon: mdiLabel },
  { id: "history", label: "History", icon: mdiHistory },
  { id: "activity", label: "Activity", icon: mdiClockOutline },
];
```

Add renders for History and Activity views:

```typescript
{currentTab === "history" && <HistoryView />}
{currentTab === "activity" && <ActivityView />}
```

### 4. SpaceOverview.tsx

Add StatCards for History and Activity to the overview grid.

### 5. TimelineView.tsx

This file can be deleted or kept as a redirect. Its child views (HistoryView, ActivityView) will be imported directly into SpaceView.

### 6. Permission Updates

Update `usePanelPermission` hook if it has timeline-specific permissions. Users with timeline access should now have access to those tabs within Space.

## Files to Modify

| File | Change |
|------|--------|
| `src/context/SidebarContext.tsx` | Merge TimelineTab into SpaceTab, remove "timeline" section |
| `src/components/layout/SidebarNav.tsx` | Remove Timeline NavItem |
| `src/features/space/SpaceView.tsx` | Add History/Activity tabs and renders |
| `src/features/space/SpaceOverview.tsx` | Add History/Activity StatCards |
| `src/features/timeline/TimelineView.tsx` | Delete or deprecate |

## Migration

No data migration required. This is a UI reorganization only.

## Success Metrics

- Sidebar has one fewer top-level section
- All 6 tabs accessible from Space section
- No functionality lost from Timeline section
- Navigation flows work correctly

## Risks

- Users familiar with Timeline location may be confused initially
- Tab bar may become crowded on smaller screens (6 tabs vs 4)

## Mitigation

- Tab bar already uses horizontal scroll on mobile
- Section description can be updated to mention history/activity
