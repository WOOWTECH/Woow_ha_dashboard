# Unified Filtering & Search System Design

## Overview

A global filtering and search system for the HA Dashboard that provides fuzzy search, multi-select filters, and virtualized rendering for all list views (Entities, Devices, Scripts, Scenes, Automations).

## Decisions

| Decision | Choice |
|----------|--------|
| Filter state scope | Page-local (resets on navigation) |
| Filter criteria | Full: search, area, domain, labels, state |
| Layout | Two-row: search on top, selectors below |
| Selector behavior | Multi-select for all |
| Virtualization | Always virtualize with react-window |
| Search | Debounced fuzzy with fuse.js (200ms) |

## Architecture

### Component Structure

```
src/
├── components/
│   └── filtering/
│       ├── index.ts
│       ├── FilterBar.tsx          # Main container (two-row layout)
│       ├── SearchInput.tsx        # Fuzzy search with debounce
│       ├── MultiSelector.tsx      # Reusable multi-select dropdown
│       └── FilterChips.tsx        # Active filters display
│   └── grid/
│       ├── index.ts
│       ├── DataGrid.tsx           # Virtualized grid wrapper
│       └── EmptyState.tsx         # No results state
├── hooks/
│   ├── useFilterState.ts          # Page-local filter state
│   ├── useFilteredEntities.ts     # Entity filtering logic
│   ├── useFilteredDevices.ts      # Device filtering logic
│   ├── useDebouncedValue.ts       # Debounce utility
│   └── useClickOutside.ts         # Click outside detection
```

### Data Flow

1. Each page manages its own filter state via `useFilterState()` hook
2. `useFilteredEntities` combines all filters and returns filtered results
3. `DataGrid` virtualizes the filtered results for performance
4. FilterBar sits outside virtualized container, always visible

## Components

### FilterBar

Two-row layout with search on top row, selectors on bottom row.

```tsx
<FilterBar>
  {/* Row 1: Search */}
  <div className="flex items-center gap-2">
    <SearchInput value={filters.search} onChange={setSearch} />
    <span>{filteredCount} of {totalCount}</span>
  </div>

  {/* Row 2: Selectors */}
  <div className="flex flex-wrap gap-2">
    <MultiSelector label="Area" options={areas} selected={filters.areas} />
    <MultiSelector label="Domain" options={domains} selected={filters.domains} />
    <MultiSelector label="Labels" options={labels} selected={filters.labels} />
    <MultiSelector label="State" options={states} selected={filters.states} />
    {activeFilterCount > 0 && <ClearButton onClick={clearFilters} />}
  </div>
</FilterBar>
```

### SearchInput

- 200ms debounce via `useDebouncedValue`
- Fuse.js with keys: `attributes.friendly_name` (weight 2), `entity_id` (weight 1)
- Threshold: 0.4 for fuzzy tolerance
- Clear button when input has value
- Search icon on left

### MultiSelector

- Closed: Shows label + count badge (e.g., "Area (2)")
- Open: Searchable dropdown with checkboxes
- Features: Select all, Clear, individual chip removal
- Keyboard: Arrow keys, Space/Enter to toggle, Escape to close

## Filter Logic

### Pipeline Order (fastest to slowest)

1. **Domain** - String match on `entity_id.split('.')[0]`
2. **Area** - O(1) lookup via `entityToArea` registry map
3. **Label** - Check entity registry's `labels` array
4. **State** - Match `entity.state` against selected states
5. **Fuzzy search** - Runs last on narrowed set

### Fuse.js Configuration

```tsx
const fuse = new Fuse(entities, {
  keys: [
    { name: 'attributes.friendly_name', weight: 2 },
    { name: 'entity_id', weight: 1 }
  ],
  threshold: 0.4,
  ignoreLocation: true,
  minMatchCharLength: 2,
});
```

### Memoization

Each filter step memoized separately with `useMemo`. Fuzzy index rebuilds only when pre-filtered list changes.

## Virtualization

### Grid Setup

```tsx
import { FixedSizeGrid } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';

<AutoSizer>
  {({ width, height }) => (
    <FixedSizeGrid
      columnCount={Math.floor(width / 280)}
      rowCount={Math.ceil(items.length / columnCount)}
      columnWidth={width / columnCount}
      rowHeight={140}
      width={width}
      height={height}
    >
      {Cell}
    </FixedSizeGrid>
  )}
</AutoSizer>
```

### Behaviors

- Reset scroll to top when filters change
- Show EmptyState when filteredCount === 0
- Responsive column count based on container width

## Page Integration Pattern

```tsx
function EntitiesPage() {
  const { entities } = useHomeAssistant();
  const { filters, setFilter, clearFilters, activeFilterCount } = useFilterState();
  const { filtered, filteredCount, totalCount } = useFilteredEntities(entities, filters);

  return (
    <div className="flex flex-col h-full">
      <FilterBar
        filters={filters}
        onFilterChange={setFilter}
        onClear={clearFilters}
        resultCount={filteredCount}
        totalCount={totalCount}
      />
      <DataGrid
        items={filtered}
        renderItem={(entity) => <EntityCard entity={entity} />}
        emptyMessage="No entities match your filters"
        onClearFilters={clearFilters}
      />
    </div>
  );
}
```

## Dependencies

```bash
npm install fuse.js react-window react-virtualized-auto-sizer
npm install -D @types/react-window
```

## Performance Budget

- Filter operations: <16ms (single frame)
- Fuzzy search on 1000+ items: <50ms
- Initial render of 1180 entities: <100ms with virtualization
