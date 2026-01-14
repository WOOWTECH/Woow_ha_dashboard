# Calendar & To-Do Modules Design

## Overview

Implement Calendar and To-Do productivity modules for the HA Dashboard, matching Home Assistant Core's functionality.

## Decisions

| Decision | Choice |
|----------|--------|
| Calendar library | FullCalendar |
| To-Do structure | Grouped by entity |
| Navigation | New sidebar sections |

## Architecture

### Component Structure

```
src/features/
├── calendar/
│   ├── CalendarView.tsx       # Main calendar page
│   ├── CalendarSidebar.tsx    # Calendar entity selector
│   ├── EventModal.tsx         # Event details popup
│   └── useCalendarEvents.ts   # Fetch events hook
└── todo/
    ├── TodoView.tsx           # Main todo page
    ├── TodoList.tsx           # Single todo entity list
    ├── TodoItem.tsx           # Individual task item
    ├── AddTodoForm.tsx        # New task input
    └── useTodoItems.ts        # Fetch/mutate todos hook
```

### HA WebSocket APIs

**Calendar:**
- `calendars` - List available calendar entities
- `calendar/list_events` - Fetch events for date range

**To-Do:**
- `todo/get_items` - Fetch items for a todo entity
- `todo/add_item` - Create new task
- `todo/update_item` - Complete/uncomplete, rename, set due date
- `todo/remove_item` - Delete task

## Calendar Module

### Layout

```
┌─────────────────────────────────────────────────────┐
│ Calendar                          [Month][Week][Day]│
├──────────────┬──────────────────────────────────────┤
│ □ Work       │                                      │
│ □ Personal   │     FullCalendar Component           │
│ □ Holidays   │                                      │
│              │     (month/week/day views)           │
│ [Select All] │                                      │
│ [Clear]      │                                      │
└──────────────┴──────────────────────────────────────┘
```

### useCalendarEvents Hook

```typescript
function useCalendarEvents(
  connection: Connection | null,
  calendarEntityIds: string[],
  startDate: Date,
  endDate: Date
) {
  return { events, loading, error, refetch };
}
```

### Event Data Mapping

HA format:
```typescript
{ start: string, end: string, summary: string, description?: string, location?: string }
```

FullCalendar format:
```typescript
{ id, title, start, end, allDay, extendedProps: { description, location, calendarId }, backgroundColor }
```

### View Persistence

Store in localStorage:
- `ha-dashboard-calendar-selected` - Selected calendar entity IDs
- `ha-dashboard-calendar-view` - Current view type

## To-Do Module

### Layout

```
┌─────────────────────────────────────────────────────┐
│ To-Do                                               │
├─────────────────────────────────────────────────────┤
│ ┌─ Shopping List ─────────────────────────── ▼ ──┐ │
│ │ [+] Add item...                                 │ │
│ │ ○ Milk                                    [···]│ │
│ │ ○ Bread                              due today │ │
│ │ ● Eggs (completed)                             │ │
│ └─────────────────────────────────────────────────┘ │
│ ┌─ Work Tasks ────────────────────────────── ▼ ──┐ │
│ │ [+] Add item...                                 │ │
│ │ ○ Review PR                           due 1/15 │ │
│ └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### useTodoItems Hook

```typescript
function useTodoItems(connection: Connection | null, entityId: string) {
  return { items, loading, error, addItem, updateItem, removeItem };
}
```

### TodoItem Features

- Checkbox to toggle complete/incomplete
- Strike-through text when complete
- Due date badge (overdue=red, today=orange, upcoming=gray)
- Dropdown menu: Edit, Set due date, Delete

### Sorting Logic

1. Incomplete items first, then completed
2. Within incomplete: overdue → due today → due soon → no due date
3. Within completed: most recently completed first

## Dependencies

```bash
npm install @fullcalendar/core @fullcalendar/react @fullcalendar/daygrid @fullcalendar/timegrid @fullcalendar/list
```

## Sidebar Updates

Add new sections:
- "Calendar" with Calendar icon
- "To-Do" with CheckSquare icon

Update SidebarSection type and MainContent routing.

## Performance

- Calendar: Fetch 1 month buffer on either side of visible range
- To-Do: Fetch all items per entity, cache in component state
- Both: Show skeleton loaders during initial fetch
