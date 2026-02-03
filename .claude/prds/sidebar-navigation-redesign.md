---
name: sidebar-navigation-redesign
description: Consolidate 12 sidebar items into 4 grouped sections with overview pages and tabbed sub-views
status: backlog
created: 2026-01-19T08:35:53Z
---

# PRD: Sidebar Navigation Redesign

## Executive Summary

Redesign the sidebar navigation to reduce clutter by grouping related items into 4 logical sections: Space (Areas/Devices/Entities), Control (Automations/Scripts/Scenes), Timeline (History/Activity), and Planner (Calendar/To-Do). Each group features an overview page with summary cards and tabbed sub-views for detailed navigation.

## Problem Statement

The current sidebar has 12 individual navigation items, making it visually crowded and harder to navigate. Related functionality is scattered (e.g., Areas, Devices, and Entities are separate items despite being conceptually related). Users must scan a long list to find what they need.

**Why now:** As more features are added to the dashboard, the sidebar will become increasingly unwieldy. Restructuring now establishes a scalable navigation pattern.

## User Stories

### Primary User: Home Assistant Dashboard User

**Story 1: Quick Overview**
> As a user, I want to see a summary of my areas, devices, and entities at a glance so I can quickly identify issues without navigating to each section.

*Acceptance Criteria:*
- Clicking "Space" shows overview cards with counts
- Cards display secondary stats (e.g., "5 offline" for devices)
- Cards are clickable to drill into detailed view

**Story 2: Reduced Cognitive Load**
> As a user, I want fewer sidebar items so I can find what I need faster.

*Acceptance Criteria:*
- Sidebar shows 5 items instead of 12 (Dashboard + 4 groups)
- Groups have clear, intuitive names
- Visual indicator shows groups contain sub-items

**Story 3: Tab Navigation**
> As a user, I want to switch between related views (e.g., Areas ↔ Devices) without returning to the sidebar.

*Acceptance Criteria:*
- Horizontal tabs at top of content area
- Tab state persists during session
- URL reflects current tab for bookmarking/sharing

## Requirements

### Functional Requirements

#### Sidebar Changes
- Remove individual nav items: Areas, Devices, Entities, Scenes, Scripts, Automations, Calendar, To-Do, Activity, History
- Add 4 grouped nav items: Space, Control, Timeline, Planner
- Keep Dashboard at top (standalone)
- Keep footer items: Theme toggle, Notifications, Settings, Logout
- Show aggregate count badge on each group

#### Overview Pages
Each group has an overview page with clickable stat cards:

| Group | Cards |
|-------|-------|
| Space | Areas (count, floors), Devices (count, offline), Entities (count, unavailable) |
| Control | Automations (count, enabled), Scripts (count, last run), Scenes (count, active) |
| Timeline | History (recent events), Activity (active now) |
| Planner | Calendar (upcoming), To-Do (pending tasks) |

#### Tab Views
- Horizontal tabs at top of content area
- Active tab highlighted with filled background
- "Overview" link in top-right to return to overview page
- Content area renders existing view components

#### URL Structure
```
/dashboard                    → Dashboard
/space                        → Space overview
/space/areas                  → Space > Areas tab
/space/devices                → Space > Devices tab
/space/entities               → Space > Entities tab
/control                      → Control overview
/control/automations          → Control > Automations tab
/control/scripts              → Control > Scripts tab
/control/scenes               → Control > Scenes tab
/timeline                     → Timeline overview
/timeline/history             → Timeline > History tab
/timeline/activity            → Timeline > Activity tab
/planner                      → Planner overview
/planner/calendar             → Planner > Calendar tab
/planner/todo                 → Planner > To-Do tab
/settings                     → Settings
```

### Non-Functional Requirements

- **Performance:** Tab switching should be instant (no full page reload)
- **Responsiveness:** Overview cards should stack on mobile
- **Accessibility:** Tabs must be keyboard navigable
- **Consistency:** Tab styling matches existing design system

## Success Criteria

| Metric | Target |
|--------|--------|
| Sidebar items | Reduced from 12 to 5 |
| Clicks to reach any view | Max 2 (sidebar → overview → tab) |
| Tab switch latency | < 100ms |
| Mobile usability | Cards stack properly on < 640px |

## Constraints & Assumptions

**Constraints:**
- Must maintain backward compatibility with existing view components
- Cannot break existing deep links (implement redirects if needed)
- Must work with current SidebarContext architecture

**Assumptions:**
- Users prefer grouped navigation over flat lists
- Overview pages provide value for quick status checks
- Existing view components can be embedded without major refactoring

## Out of Scope

- Drag-and-drop sidebar reordering
- Custom groupings (user-defined groups)
- Collapsible sub-sections within tabs
- Mobile bottom navigation (separate feature)
- Animated transitions between views

## Dependencies

**Internal:**
- Existing view components: AreasView, DevicesView, EntitiesView, ScenesView, etc.
- SidebarContext for state management
- Existing UI components (Card, Button, etc.)

**External:**
- None

## Technical Design

### Files to Modify
- `src/context/SidebarContext.tsx` - Update section types, add activeTab state
- `src/components/layout/SidebarNav.tsx` - Simplify to 5 nav items
- `src/components/layout/MainContent.tsx` - Add routing for grouped views

### New Components
```
src/features/
├── space/
│   ├── SpaceView.tsx
│   ├── SpaceOverview.tsx
│   └── components/StatCard.tsx
├── control/
│   ├── ControlView.tsx
│   └── ControlOverview.tsx
├── timeline/
│   ├── TimelineView.tsx
│   └── TimelineOverview.tsx
└── planner/
    ├── PlannerView.tsx
    └── PlannerOverview.tsx

src/components/ui/
└── Tabs.tsx
```

### State Management
```typescript
type SidebarSection = 'dashboard' | 'space' | 'control' | 'timeline' | 'planner' | 'settings';

interface SidebarState {
  activeSection: SidebarSection;
  activeTab: string | null;      // e.g., 'areas', 'devices', etc.
  showOverview: boolean;         // true = overview page, false = tab view
}
```
