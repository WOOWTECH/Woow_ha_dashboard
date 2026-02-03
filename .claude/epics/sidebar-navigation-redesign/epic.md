---
name: sidebar-navigation-redesign
status: backlog
created: 2026-01-19T08:36:52Z
progress: 0%
prd: .claude/prds/sidebar-navigation-redesign.md
github: [Will be updated when synced to GitHub]
---

# Epic: Sidebar Navigation Redesign

## Overview

Consolidate the sidebar from 12 individual navigation items into 5 items (Dashboard + 4 grouped sections). Each group shows an overview page with stat cards, then tabbed sub-views for detailed navigation. This leverages existing view components (AreasView, DevicesView, etc.) by wrapping them in a new grouped view pattern.

## Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State management | Extend SidebarContext | Minimal change, reuses existing pattern |
| Tab component | Custom Tabs.tsx | Matches design system, full control |
| Overview pattern | Reusable StatCard | Single component for all 4 overview pages |
| View composition | Embed existing views | AreasView, DevicesView, etc. remain unchanged |
| URL handling | SidebarContext state | No router changes needed, state-driven |

## Technical Approach

### Frontend Components

**New UI Components:**
- `Tabs.tsx` - Horizontal tab bar with active state styling
- `StatCard.tsx` - Clickable card with icon, title, count, and secondary stat

**New Feature Views:**
- `SpaceView.tsx` / `SpaceOverview.tsx` - Wraps Areas, Devices, Entities
- `ControlView.tsx` / `ControlOverview.tsx` - Wraps Automations, Scripts, Scenes
- `TimelineView.tsx` / `TimelineOverview.tsx` - Wraps History, Activity
- `PlannerView.tsx` / `PlannerOverview.tsx` - Wraps Calendar, To-Do

**Pattern:** Each grouped view follows the same structure:
```tsx
// GroupView.tsx
if (showOverview) return <GroupOverview />;
return (
  <div>
    <Tabs tabs={[...]} activeTab={activeTab} onTabChange={setActiveTab} />
    {activeTab === 'x' && <ExistingXView />}
  </div>
);
```

### Backend Services
- None required - frontend-only changes

### Infrastructure
- No deployment changes needed
- No new dependencies

## Implementation Strategy

**Approach:** Bottom-up implementation
1. Build shared UI components first (Tabs, StatCard)
2. Update state management (SidebarContext)
3. Create grouped view features one at a time
4. Update sidebar navigation last (enables testing incrementally)

**Risk Mitigation:**
- Keep old navigation items until new views are complete
- Test each grouped view independently before updating sidebar

## Task Breakdown Preview

- [ ] Task 1: Update SidebarContext with new types and tab state
- [ ] Task 2: Create Tabs UI component
- [ ] Task 3: Create StatCard UI component
- [ ] Task 4: Create Space feature (SpaceView + SpaceOverview)
- [ ] Task 5: Create Control feature (ControlView + ControlOverview)
- [ ] Task 6: Create Timeline feature (TimelineView + TimelineOverview)
- [ ] Task 7: Create Planner feature (PlannerView + PlannerOverview)
- [ ] Task 8: Update SidebarNav with grouped navigation
- [ ] Task 9: Update MainContent routing for grouped views

**Total: 9 tasks**

## Dependencies

**Internal (existing code):**
- `AreasView`, `DevicesView`, `EntitiesView` - embed in Space
- `ScenesView`, `ActivatablesView` (for automations/scripts) - embed in Control
- `HistoryView`, `ActivityView` - embed in Timeline
- `CalendarView`, `TodoView` - embed in Planner
- `SidebarContext` - extend with new state
- `useHomeAssistant` hook - for counts and stats

**External:**
- None

## Success Criteria (Technical)

| Criteria | Metric |
|----------|--------|
| Sidebar items reduced | 12 → 5 |
| Tab switch performance | < 100ms (no re-fetch) |
| Mobile responsive | Cards stack at < 640px |
| No regressions | Existing views work unchanged |
| Keyboard navigation | Tabs navigable with arrow keys |

## Estimated Effort

| Category | Tasks | Estimate |
|----------|-------|----------|
| UI Components | 2 | Small |
| State Management | 1 | Small |
| Feature Views | 4 | Medium |
| Navigation Updates | 2 | Small |
| **Total** | **9 tasks** | Medium |

**Critical Path:** SidebarContext → UI Components → Feature Views → Navigation

## Tasks Created

| # | Task | Depends On | Parallel | Effort |
|---|------|------------|----------|--------|
| 001 | Update SidebarContext with new types and tab state | - | ✓ | S |
| 002 | Create Tabs UI component | - | ✓ | S |
| 003 | Create StatCard UI component | - | ✓ | S |
| 004 | Create Space feature (SpaceView + SpaceOverview) | 001, 002, 003 | ✓ | M |
| 005 | Create Control feature (ControlView + ControlOverview) | 001, 002, 003 | ✓ | M |
| 006 | Create Timeline feature (TimelineView + TimelineOverview) | 001, 002, 003 | ✓ | M |
| 007 | Create Planner feature (PlannerView + PlannerOverview) | 001, 002, 003 | ✓ | M |
| 008 | Update SidebarNav with grouped navigation | 001, 004-007 | ✓ | S |
| 009 | Update MainContent routing for grouped views | 001, 004-007 | ✓ | S |

**Summary:**
- Total tasks: 9
- Parallel tasks: 9 (all can run in parallel within their dependency tier)
- Sequential tiers: 3 (Foundation → Features → Navigation)
- Estimated total effort: ~22-28 hours
