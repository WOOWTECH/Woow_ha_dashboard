# PRD: Background Color Separation for Glass Morphism UI

## Overview

**Problem**: After removing visible white borders from cards, internal section dividers (`border-t border-border`, `border-b border-border`) still created visible horizontal lines within cards, breaking the seamless glass morphism aesthetic.

**Solution**: Replace border-based dividers with subtle background color differentiation using semi-transparent overlays that provide visual separation without hard lines.

**Design Direction**: Luxury/refined glass morphism with invisible borders and background-based section separation.

---

## Design Specifications

### Background Color Separation Standard

Instead of using border dividers, sections are differentiated using subtle background tints:

```css
/* Primary content areas - transparent */
background: transparent;

/* Header/Footer sections - subtle tint */
background: rgba(0, 0, 0, 0.02);  /* bg-black/[0.02] */
/* Dark mode */
background: rgba(255, 255, 255, 0.02);  /* dark:bg-white/[0.02] */

/* Secondary sections - slightly stronger tint */
background: rgba(0, 0, 0, 0.03);  /* bg-black/[0.03] */
/* Dark mode */
background: rgba(255, 255, 255, 0.03);  /* dark:bg-white/[0.03] */

/* Tertiary/nested sections */
background: rgba(0, 0, 0, 0.04);  /* bg-black/[0.04] */
/* Dark mode */
background: rgba(255, 255, 255, 0.04);  /* dark:bg-white/[0.04] */
```

### Tailwind Classes Hierarchy

| Use Case | Light Mode | Dark Mode |
|----------|------------|-----------|
| Primary content | `bg-transparent` | `bg-transparent` |
| Header/footer sections | `bg-black/[0.02]` | `dark:bg-white/[0.02]` |
| Secondary sections | `bg-black/[0.03]` | `dark:bg-white/[0.03]` |
| Nested/tertiary sections | `bg-black/[0.04]` | `dark:bg-white/[0.04]` |
| Hover states | `hover:bg-black/[0.04]` | `dark:hover:bg-white/[0.04]` |

### Negative Margin Pattern

For sections that need full-width background within padded containers:

```html
<div className="pt-3 mt-3 bg-black/[0.02] dark:bg-white/[0.02] -mx-4 px-4 pb-3">
  <!-- Section content -->
</div>
```

---

## Components Updated

### Phase 1: Core Modals and Panels

| Component | Location | Changes |
|-----------|----------|---------|
| Modal.tsx | `src/components/ui/` | Header section uses background tint |
| EntityMoreInfo/index.tsx | `src/components/entities/` | Header, tab bar use background separation |
| DeviceMoreInfo/index.tsx | `src/components/devices/` | Header uses background separation |
| NotificationPanel.tsx | `src/features/notifications/` | Header and footer use background tints |
| EntityDetailModal.tsx | `src/components/entities/` | Header and entity info section |

### Phase 2: Settings and Info Panels

| Component | Location | Changes |
|-----------|----------|---------|
| AttributesPanel.tsx | `src/components/entities/EntityMoreInfo/` | Header, other attributes, entity ID sections |
| EntitySettings.tsx | `src/components/entities/EntityMoreInfo/` | Header, toggles, platform info sections |
| DeviceInfo.tsx | `src/components/devices/DeviceMoreInfo/` | Identifiers and device ID sections |
| DeviceSettings.tsx | `src/components/devices/DeviceMoreInfo/` | Via device section |
| LinkedEntities.tsx | `src/components/devices/DeviceMoreInfo/` | Header, entity group headers |

### Phase 3: Filtering and Pickers

| Component | Location | Changes |
|-----------|----------|---------|
| MultiSelector.tsx | `src/components/filtering/` | Selected chips area |
| FilterBar.tsx | `src/components/filtering/` | Container background |
| SimpleFilterBar.tsx | `src/components/filtering/` | Container background |
| MdiIconPicker.tsx | `src/components/ui/` | Header, categories, footer sections |
| LabelPicker.tsx | `src/components/labels/` | Search area, create option |

### Phase 4: Sidebar and Layout

| Component | Location | Changes |
|-----------|----------|---------|
| WoowSidebar.tsx | `src/components/woowtech/` | Logo area, bottom actions |

### Phase 5: Blueprint Components

| Component | Location | Changes |
|-----------|----------|---------|
| BlueprintInfoCard.tsx | `src/features/blueprints/components/` | Info grid section |

---

## Before/After Comparison

### Before (Border Dividers)
```tsx
{/* Header */}
<div className="p-4 border-b border-border">
  <h2>Title</h2>
</div>
{/* Content */}
<div className="p-4">
  <p>Content</p>
</div>
{/* Footer */}
<div className="p-4 border-t border-border">
  <button>Action</button>
</div>
```

### After (Background Separation)
```tsx
{/* Header */}
<div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
  <h2>Title</h2>
</div>
{/* Content */}
<div className="p-4">
  <p>Content</p>
</div>
{/* Footer */}
<div className="p-4 bg-black/[0.02] dark:bg-white/[0.02]">
  <button>Action</button>
</div>
```

---

## Collapsible Panel Pattern

For expandable sections (like AttributesPanel, EntitySettings):

```tsx
<div className="rounded-[16px] bg-white/50 dark:bg-slate-800/50 overflow-hidden">
  {/* Header - always visible, clickable */}
  <button className="w-full flex items-center justify-between p-3 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors">
    <span>Section Title</span>
    <ChevronIcon />
  </button>

  {/* Content - shown when expanded */}
  {expanded && (
    <div>
      {/* Primary content - transparent */}
      <div className="p-3">
        Primary items...
      </div>

      {/* Secondary section */}
      <div className="p-3 bg-black/[0.02] dark:bg-white/[0.02]">
        Secondary items...
      </div>

      {/* Tertiary/footer section */}
      <div className="p-3 bg-black/[0.03] dark:bg-white/[0.03]">
        Footer info...
      </div>
    </div>
  )}
</div>
```

---

## Implementation Guidelines

### When to Use Background Separation

1. **Modal/Panel headers and footers** - Always use `bg-black/[0.02]`
2. **Tab bars and navigation sections** - Use `bg-black/[0.02]` or `bg-black/[0.03]`
3. **Collapsible section headers** - Use `bg-black/[0.02]` with hover state
4. **Secondary content groups** - Use `bg-black/[0.02]`
5. **Technical/meta information** - Use `bg-black/[0.03]`

### When NOT to Replace Borders

Keep `border-border` in these cases:
- Form input fields (text inputs, selects, textareas)
- Buttons with visible borders (cancel buttons, secondary actions)
- Table cell borders
- Checkbox/radio button borders
- Focus rings and outlines

---

## Remaining Files with Border Dividers

The following files still have `border-t border-border` or `border-b border-border` patterns that could be converted in future iterations:

### Feature Views
- `src/features/timeline/TimelineView.tsx`
- `src/features/calendar/CalendarView.tsx`
- `src/features/calendar/CalendarSidebar.tsx`
- `src/features/calendar/AddEventModal.tsx`
- `src/features/calendar/EventModal.tsx`
- `src/features/space/SpaceView.tsx`
- `src/features/planner/PlannerView.tsx`
- `src/features/devices/DevicesView.tsx`
- `src/features/todo/TodoView.tsx`
- `src/features/todo/AddTodoModal.tsx`
- `src/features/todo/TodoItem.tsx`
- `src/features/settings/SettingsView.tsx`
- `src/features/settings/labels/LabelModal.tsx`
- `src/features/history/DateRangePicker.tsx`

### Entity Components
- `src/components/entities/EntityMoreInfo/HistoryTab.tsx`
- `src/components/entities/controls/MediaBrowser.tsx`

These can be addressed in a follow-up PR if the design team approves the background separation approach.

---

## Success Criteria

1. All primary modal/panel dividers use background color separation instead of borders
2. Collapsible panels use the standard pattern with hover states
3. Visual inspection shows smooth, borderless section transitions
4. Both light and dark modes display appropriate contrast
5. No regression in functional form input borders

---

## Visual Reference

The design achieves a "frosted glass" effect where sections appear to be different layers of the same translucent surface, rather than separate bordered containers. This creates:

- **Depth without hard edges** - Sections feel layered, not divided
- **Consistent glass metaphor** - Everything feels like looking through frosted glass
- **Subtle hierarchy** - Darker tints indicate less prominent information
- **Smooth transitions** - No jarring lines breaking the flow

---

## Related Documents

- [PRD-border-cleanup.md](./PRD-border-cleanup.md) - Initial border removal work
- Design system: Glass morphism with `border-transparent` pattern
