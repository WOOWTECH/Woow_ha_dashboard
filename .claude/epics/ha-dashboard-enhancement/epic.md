---
name: ha-dashboard-enhancement
status: completed
created: 2026-01-15T10:17:49Z
progress: 100%
prd: .claude/prds/ha-dashboard-enhancement.md
github: [Will be updated when synced to GitHub]
---

# Epic: ha-dashboard-enhancement

## Overview

Enhance the existing Next.js Home Assistant dashboard to achieve feature parity with the official HA Core Web UI. Based on codebase analysis, **18+ domain controls already exist** along with comprehensive feature detection, EntityMoreInfo modal, and activity/logbook views. The primary gaps are **history visualization** (charts), **History tab in modal**, and **Water Heater controls**.

## Current State Analysis

### Already Implemented
| Component | Status |
|-----------|--------|
| Domain Controls | 18+ domains (Light, Climate, Cover, Media Player, Fan, Vacuum, Humidifier, Lock, Alarm, etc.) |
| EntityMoreInfo Modal | Complete with Controls, Attributes, Settings |
| Feature Detection | Full `supported_features` bitmask utility |
| Activity/Logbook | List view with filtering and search |
| WebSocket Connection | Complete with auto-reconnect |
| State Management | Zustand stores (entity, UI, registry) |

### Gaps to Address
1. **History Tab** - EntityMoreInfo modal lacks History tab with charts
2. **History Charts** - No Recharts integration for time-series visualization
3. **Global History Page** - No dedicated history page with date picker
4. **Water Heater Controls** - May not be implemented
5. **History API** - Need `history/history_during_period` integration

## Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| Use Recharts | Already identified in PRD; lightweight, React-native charting |
| Extend existing modal | EntityMoreInfo structure is solid; add History tab alongside existing tabs |
| Lazy-load history data | Fetch only when History tab is active to optimize performance |
| Reuse useLogbook pattern | History hook should follow same pattern as existing useLogbook hook |

## Technical Approach

### 1. History API Integration
- Create `useHistory` hook using `history/history_during_period` WebSocket message
- Transform HA history response to Recharts-compatible format
- Support both continuous (sensor) and discrete (binary_sensor, switch) data types

### 2. History Visualization Components
- **MiniChart** - Sparkline for 24-hour view in modal
- **HistoryChart** - Full chart for global history page
- **TimelineBar** - Discrete state visualization

### 3. EntityMoreInfo Enhancement
- Add History tab to existing tab system
- Lazy-load history data on tab activation
- Display appropriate chart type based on entity domain

### 4. Global History Page
- Date range picker (24h, 7d, 30d presets + custom)
- Multi-entity selection
- Export functionality (optional)

## Task Breakdown Preview

- [ ] Task 1: Create useHistory hook with history API integration
- [ ] Task 2: Build Recharts MiniChart and HistoryChart components
- [ ] Task 3: Add History tab to EntityMoreInfo modal
- [ ] Task 4: Create Global History page with date picker
- [ ] Task 5: Add Water Heater domain controls
- [ ] Task 6: Add TimelineBar for discrete state visualization
- [ ] Task 7: Integration testing and performance optimization

## Dependencies

### External
| Dependency | Purpose | Status |
|------------|---------|--------|
| recharts | Time-series visualization | To install |
| date-fns | Date manipulation for history ranges | Likely exists |

### Internal
| Dependency | Purpose | Status |
|------------|---------|--------|
| HAContext | WebSocket connection for history API | Exists |
| EntityMoreInfo | Modal structure to extend | Exists |
| useLogbook | Pattern reference for history hook | Exists |

## Success Criteria (Technical)

| Criteria | Target |
|----------|--------|
| History load time | < 2s for 7-day data |
| Chart render time | < 100ms |
| Memory usage | No leaks on tab switching |
| API call efficiency | Single call per entity/range |
| Browser compatibility | Chrome, Firefox, Safari, Edge |

## Estimated Effort

| Task | Complexity |
|------|------------|
| useHistory hook | Medium - API integration, data transformation |
| Chart components | Medium - Recharts integration, responsive design |
| History tab | Low - Extend existing modal structure |
| Global History page | Medium - Multi-entity selection, date picker |
| Water Heater controls | Low - Follow existing pattern |
| Timeline visualization | Low - Discrete state bars |
| Testing/optimization | Medium - Performance tuning |

**Total: 7 tasks** (reduced from initial 4 phases due to existing implementation)

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Large history datasets | Implement data aggregation/sampling for long ranges |
| Chart performance | Use Recharts ResponsiveContainer, limit data points |
| Memory leaks | Cleanup subscriptions on unmount, AbortController pattern |
| API rate limits | Debounce history requests, cache recent data |

## Tasks Created

- [x] 001.md - Create useHistory hook with history API integration (parallel: true)
- [x] 002.md - Build Recharts MiniChart and HistoryChart components (parallel: false, depends: 001)
- [x] 003.md - Add History tab to EntityMoreInfo modal (parallel: true, depends: 001, 002)
- [x] 004.md - Create Global History page with date picker (parallel: true, depends: 001, 002)
- [x] 005.md - Add Water Heater domain controls (parallel: true)
- [x] 006.md - Add TimelineBar for discrete state visualization (parallel: true, depends: 001)
- [x] 007.md - Integration testing and performance optimization (parallel: false, depends: all)

**Summary:**
- Total tasks: 7
- Parallel tasks: 5
- Sequential tasks: 2
- Estimated total effort: 35-45 hours

**Execution Order:**
```
Phase 1 (parallel): 001, 005
Phase 2 (parallel): 002, 006
Phase 3 (parallel): 003, 004
Phase 4 (sequential): 007
```
