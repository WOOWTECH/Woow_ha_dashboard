# History & Activity Pages Design

## Overview

Add two new pages to the HA Dashboard for viewing historical data and system activity logs.

## Decisions Made

- **History Page**: Multi-entity comparison with overlaid charts
- **Activity Page**: Unified chronological feed with filters
- **Navigation**: New sidebar sections for each

---

## History Page

### Architecture

Location: `src/features/history/`

Components:
- `HistoryView.tsx` - Main page
- `useMultiEntityHistory.ts` - Parallel history fetching for multiple entities
- `EntitySelector.tsx` - Searchable multi-select (max 10 entities)
- `TimeRangePicker.tsx` - Presets + custom range (shared with Activity)

### UI Layout

```
┌─────────────────────────────────────────────────────┐
│ History                              [Refresh]      │
├─────────────────────────────────────────────────────┤
│ [Entity Selector...        ] [1h][6h][24h][7d][30d] │
│ Selected: sensor.temp_living ✕  sensor.temp_bed ✕   │
├─────────────────────────────────────────────────────┤
│              Multi-line Chart Area                  │
│    (NumericChart for sensors, StateTimeline for    │
│     binary states - auto-detected per entity)      │
├─────────────────────────────────────────────────────┤
│ Legend: ● Living Room Temp  ● Bedroom Temp         │
└─────────────────────────────────────────────────────┘
```

### Data Flow

1. User selects entities via EntitySelector
2. User picks time range via TimeRangePicker
3. `useMultiEntityHistory` fetches history in parallel
4. Chart renders each entity as separate colored series

### Chart Handling

- Numeric entities: Overlaid line chart with auto-scaling Y-axis
- Binary entities: Stacked timeline bars
- Mixed selection: Split view (numeric above, timeline below)

---

## Activity Page

### Architecture

Location: `src/features/activity/`

Components:
- `ActivityView.tsx` - Main page
- `useLogbook.ts` - Wraps `logbook/get_events` API
- `ActivityFeed.tsx` - Virtualized event list
- `ActivityItem.tsx` - Single event row
- `ActivityFilters.tsx` - Domain/entity/time filters

### API

```typescript
{
  type: "logbook/get_events",
  start_time: "2024-01-14T00:00:00Z",
  end_time: "2024-01-15T00:00:00Z",
  entity_ids?: ["light.living_room"],
}
```

### UI Layout

```
┌─────────────────────────────────────────────────────┐
│ Activity                             [Refresh]      │
├─────────────────────────────────────────────────────┤
│ [Search entities...] [Domain ▾] [1h][6h][24h][7d]  │
├─────────────────────────────────────────────────────┤
│ ● 2:34 PM  light.living_room                       │
│            Turned on by automation                  │
│ ● 2:30 PM  automation.evening_lights               │
│            Triggered                                │
│ ● 2:15 PM  sensor.motion_hallway                   │
│            Detected motion                          │
└─────────────────────────────────────────────────────┘
```

### ActivityItem Display

- Domain icon (lucide icons per domain)
- Timestamp (relative for recent, absolute for older)
- Entity friendly name
- Event message/context
- Subtle background color by event type

---

## Sidebar Updates

Add to `SidebarSection` type:
- `history`
- `activity`

Icons from lucide-react:
- History: `Clock`
- Activity: `Activity`

---

## Error Handling

### History Page
- Empty selection: Prompt to select entities
- No data: "No history data for selected time range"
- Large datasets: Downsample to max 500 points per entity
- Failed fetch: Error toast, keep previous data

### Activity Page
- Empty results: "No activity found" with suggestion
- Rate limiting: Debounce filter changes (300ms)
- Large lists: Virtualize with react-window
- Connection lost: Reconnecting banner

### Shared
- Time range persistence in localStorage
- Skeleton loaders for loading states
- Cancel in-flight requests on filter change

---

## Performance

- History: Parallel fetch with Promise.all, use existing historyStore cache
- Activity: No caching, limit 1000 events per request
- Both: Virtualization for large datasets
