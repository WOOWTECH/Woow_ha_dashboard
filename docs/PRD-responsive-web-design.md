# PRD: Responsive Web Design (RWD) Implementation

## Overview

This PRD outlines the comprehensive redesign of the HA Dashboard to support Responsive Web Design (RWD), ensuring optimal user experience across all device sizes including desktop, tablet, and mobile phones.

---

## Problem Statement

### Current Issues

1. **Fixed Sidebar Width**: Main sidebar uses hardcoded `w-64` (256px) / `w-16` (64px) on all screen sizes, consuming significant mobile viewport space
2. **Settings Sidebar**: Fixed `w-72` (288px) sidebar is unusable on mobile devices
3. **Grid Layouts Start at 2 Columns**: Most grids begin at `grid-cols-2`, too cramped for small phone screens (<400px)
4. **No Mobile Navigation**: Missing hamburger menu, bottom navigation, or mobile-first navigation patterns
5. **Touch Target Sizes**: Many interactive elements lack mobile-optimized touch targets (minimum 44x44px)
6. **Desktop-First Approach**: Layout assumes large viewport, then partially adapts down

### Impact

- Poor user experience on mobile devices (estimated 40-60% of home automation users)
- Difficult navigation on tablets in portrait mode
- Inconsistent breakpoint usage across components
- Maintenance overhead from ad-hoc responsive patterns

---

## Goals & Success Metrics

### Primary Goals

1. **Mobile-First Architecture**: Redesign core layout to work on 320px+ viewports
2. **Consistent Breakpoint System**: Standardize responsive patterns across all components
3. **Touch-Optimized UI**: Ensure all interactive elements meet accessibility touch target guidelines
4. **Seamless Transitions**: Smooth layout changes between breakpoints without jarring shifts

### Success Metrics

| Metric | Target |
|--------|--------|
| Mobile Usability Score (Lighthouse) | ≥ 90 |
| Largest Contentful Paint (Mobile) | < 2.5s |
| Touch Target Compliance | 100% of interactive elements ≥ 44x44px |
| Layout Shift (CLS) | < 0.1 |
| Viewport Coverage | 320px - 2560px without horizontal scroll |

---

## Breakpoint Strategy

### Standard Breakpoints (Tailwind v4)

| Breakpoint | Min Width | Target Devices | Layout |
|------------|-----------|----------------|--------|
| Base (xs) | 0px | Small phones | Single column, bottom nav |
| `sm:` | 640px | Large phones, small tablets | Single column, optional sidebar toggle |
| `md:` | 768px | Tablets portrait | 2-column grids, collapsible sidebar |
| `lg:` | 1024px | Tablets landscape, small laptops | Full sidebar, 3-4 column grids |
| `xl:` | 1280px | Desktops | Expanded sidebar, 4-5 column grids |
| `2xl:` | 1536px | Large monitors | Maximum columns, optimal spacing |

### Layout Modes

```
┌──────────────────────────────────────────────────────────────────┐
│  MOBILE (< 768px)                                                │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Header (sticky, with hamburger menu)                       │  │
│  ├────────────────────────────────────────────────────────────┤  │
│  │                                                            │  │
│  │                    Main Content                            │  │
│  │                   (Full Width)                             │  │
│  │                                                            │  │
│  ├────────────────────────────────────────────────────────────┤  │
│  │ Bottom Navigation (fixed)                                  │  │
│  └────────────────────────────────────────────────────────────┘  │
│  Sidebar: Drawer overlay (off-screen by default)                 │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│  TABLET (768px - 1023px)                                         │
│  ┌──────┬─────────────────────────────────────────────────────┐  │
│  │      │ Header (optional, or integrated in sidebar)         │  │
│  │  S   ├─────────────────────────────────────────────────────┤  │
│  │  i   │                                                     │  │
│  │  d   │              Main Content                           │  │
│  │  e   │             (Flexible Width)                        │  │
│  │  b   │                                                     │  │
│  │  a   │                                                     │  │
│  │  r   │                                                     │  │
│  │ (64) │                                                     │  │
│  └──────┴─────────────────────────────────────────────────────┘  │
│  Sidebar: Collapsed (icons only, w-16)                           │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│  DESKTOP (≥ 1024px)                                              │
│  ┌────────────┬───────────────────────────────────────────────┐  │
│  │            │                                               │  │
│  │  Sidebar   │              Main Content                     │  │
│  │  (w-64)    │             (Flexible Width)                  │  │
│  │  Expanded  │                                               │  │
│  │            │                                               │  │
│  │            │                                               │  │
│  │            │                                               │  │
│  │            │                                               │  │
│  └────────────┴───────────────────────────────────────────────┘  │
│  Sidebar: Expanded (full navigation, w-64)                       │
└──────────────────────────────────────────────────────────────────┘
```

---

## Component Redesign Specifications

### 1. AppShell & Sidebar

**Current State:**
- Sidebar always visible with fixed widths
- No mobile drawer/overlay mode
- SidebarContext manages expand/collapse only

**Proposed Changes:**

```tsx
// New responsive behavior
<Sidebar className={cn(
  // Mobile: Hidden by default, overlay when open
  "fixed inset-y-0 left-0 z-50 transform transition-transform duration-300",
  "md:relative md:transform-none", // Tablet+: Always visible
  isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
  // Width responsive
  "w-72 md:w-16 lg:w-64" // Mobile drawer full, tablet collapsed, desktop expanded
)} />

// Mobile header with hamburger
<header className="md:hidden fixed top-0 inset-x-0 h-14 bg-bg-card z-40">
  <button onClick={toggleMobileMenu}>
    <Menu className="w-6 h-6" />
  </button>
</header>

// Bottom navigation for mobile
<nav className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-bg-card border-t">
  {/* 5 main navigation items */}
</nav>
```

**Files to Modify:**
- `/src/components/layout/AppShell.tsx`
- `/src/components/layout/Sidebar.tsx`
- `/src/context/SidebarContext.tsx` (add mobile state)
- Create: `/src/components/layout/MobileHeader.tsx`
- Create: `/src/components/layout/BottomNavigation.tsx`

### 2. Settings View

**Current State:**
- Fixed 2-column layout with `w-72` sidebar
- Navigation items in vertical list

**Proposed Changes:**

```tsx
// Mobile: Full-screen modal/sheet for navigation
// Tablet: Collapsed sidebar or tabs
// Desktop: Current 2-column layout

<div className={cn(
  "flex flex-col lg:flex-row h-full",
  "gap-0 lg:gap-6 p-0 lg:p-6"
)}>
  {/* Mobile/Tablet: Horizontal tabs or dropdown */}
  <div className="lg:hidden">
    <SettingsTabBar activeTab={activeTab} onTabChange={setActiveTab} />
  </div>

  {/* Desktop: Sidebar card */}
  <div className="hidden lg:block w-72 flex-shrink-0">
    <SettingsSidebarCard ... />
  </div>

  {/* Content */}
  <div className="flex-1 min-w-0">
    ...
  </div>
</div>
```

**Files to Modify:**
- `/src/features/settings/SettingsView.tsx`
- Create: `/src/components/settings/SettingsTabBar.tsx`

### 3. Grid Layouts

**Current Patterns & Proposed Updates:**

| Component | Current | Proposed |
|-----------|---------|----------|
| Dashboard Stats | `grid-cols-2 md:grid-cols-4 lg:grid-cols-5` | `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5` |
| Dashboard Areas | `grid-cols-2 md:grid-cols-3 lg:grid-cols-4` | `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4` |
| Device Cards | `grid-cols-2` | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` |
| Control Tiles | Various | Standardize with WoowGrid component |

**Create Responsive Grid Utility:**

```tsx
// /src/components/ui/ResponsiveGrid.tsx
interface ResponsiveGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: 'sm' | 'md' | 'lg';
}

const columnPatterns = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
};
```

### 4. Cards & Containers

**Touch Target & Spacing Adjustments:**

```tsx
// Interactive elements minimum sizing
<button className={cn(
  "min-h-[44px] min-w-[44px]", // Touch target minimum
  "p-3 sm:p-2", // Larger padding on mobile
  "text-base sm:text-sm" // Readable text on mobile
)} />

// Card padding responsive
<div className={cn(
  "rounded-[20px] p-4 sm:p-5 lg:p-6", // Progressive padding
  "space-y-4 sm:space-y-3" // Adjusted spacing
)} />
```

### 5. Calendar View

**Current State:**
- Horizontal calendar selector row at top
- Full calendar grid below

**Proposed Changes:**

```tsx
// Mobile: Simplified calendar with day/week toggle
// Hide month view on mobile (too cramped)
<div className="block sm:hidden">
  <MobileCalendarView />
</div>
<div className="hidden sm:block">
  <FullCalendarView />
</div>
```

### 6. Activity/Timeline View

**Current State:**
- Vertical list with search and filters

**Proposed Changes:**

```tsx
// Mobile: Full-width cards, sticky search
// Filter chips scroll horizontally
<div className="sticky top-0 z-10 bg-bg-primary p-4">
  <input className="w-full" placeholder="Search..." />
  <div className="flex gap-2 overflow-x-auto py-2 -mx-4 px-4">
    {filterChips}
  </div>
</div>
```

---

## Implementation Phases

### Phase 1: Foundation (Priority: High)

**Scope:** Core layout responsive architecture

| Task | Files | Effort |
|------|-------|--------|
| Add mobile state to SidebarContext | `SidebarContext.tsx` | S |
| Create MobileHeader component | New file | M |
| Create BottomNavigation component | New file | M |
| Update AppShell for responsive layout | `AppShell.tsx` | L |
| Update Sidebar for drawer mode | `Sidebar.tsx` | L |
| Add useMediaQuery hook | New file | S |

**Deliverable:** Functional mobile navigation with drawer sidebar

### Phase 2: Settings & Views (Priority: High)

**Scope:** Major view layouts

| Task | Files | Effort |
|------|-------|--------|
| Settings responsive tabs | `SettingsView.tsx` | L |
| Dashboard grid updates | `DashboardView.tsx` | M |
| Calendar mobile view | `CalendarView.tsx` | M |
| Activity mobile optimization | `ActivityView.tsx` | M |

**Deliverable:** All main views usable on mobile

### Phase 3: Components (Priority: Medium)

**Scope:** Individual component updates

| Task | Files | Effort |
|------|-------|--------|
| Create ResponsiveGrid utility | New file | S |
| Update all card components padding | Multiple | M |
| Touch target audit & fixes | Multiple | M |
| Modal/Sheet responsive behavior | Multiple | M |

**Deliverable:** Consistent responsive patterns

### Phase 4: Polish (Priority: Low)

**Scope:** Fine-tuning and edge cases

| Task | Files | Effort |
|------|-------|--------|
| Animation/transition polish | Multiple | S |
| Landscape phone optimization | Multiple | S |
| Large monitor optimization (2xl) | Multiple | S |
| Performance optimization | Multiple | M |

**Deliverable:** Production-ready responsive experience

---

## Technical Implementation Details

### useMediaQuery Hook

```tsx
// /src/hooks/useMediaQuery.ts
import { useState, useEffect } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

// Convenience hooks
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
export const useIsTablet = () => useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
```

### Responsive Container Pattern

```tsx
// Standard responsive container
<div className={cn(
  "w-full mx-auto",
  "px-4 sm:px-6 lg:px-8", // Responsive horizontal padding
  "max-w-screen-2xl" // Maximum width constraint
)}>
  {children}
</div>
```

### Safe Area Handling (iOS)

```css
/* globals.css addition */
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom, 0);
}

.safe-area-top {
  padding-top: env(safe-area-inset-top, 0);
}
```

---

## Files Summary

### New Files to Create

| File | Purpose |
|------|---------|
| `/src/components/layout/MobileHeader.tsx` | Mobile sticky header with menu toggle |
| `/src/components/layout/BottomNavigation.tsx` | Mobile bottom nav bar |
| `/src/components/ui/ResponsiveGrid.tsx` | Standardized responsive grid |
| `/src/components/settings/SettingsTabBar.tsx` | Mobile settings tabs |
| `/src/hooks/useMediaQuery.ts` | Media query hook utilities |

### Files to Modify

| File | Changes |
|------|---------|
| `/src/components/layout/AppShell.tsx` | Add mobile layout structure |
| `/src/components/layout/Sidebar.tsx` | Drawer mode, responsive widths |
| `/src/context/SidebarContext.tsx` | Add mobile menu state |
| `/src/features/settings/SettingsView.tsx` | Responsive tabs/sidebar |
| `/src/features/dashboard/DashboardView.tsx` | Update grid breakpoints |
| `/src/features/calendar/CalendarView.tsx` | Mobile calendar adaptation |
| `/src/features/activity/ActivityView.tsx` | Mobile-optimized filters |
| `/src/app/globals.css` | Safe area utilities |

---

## Testing Requirements

### Device Testing Matrix

| Device Type | Viewport | Priority |
|-------------|----------|----------|
| iPhone SE | 375×667 | High |
| iPhone 14 Pro | 393×852 | High |
| iPad Mini | 768×1024 | High |
| iPad Pro 12.9" | 1024×1366 | Medium |
| Desktop 1080p | 1920×1080 | High |
| Desktop 4K | 3840×2160 | Low |

### Automated Testing

1. **Visual Regression**: Percy/Chromatic snapshots at each breakpoint
2. **Lighthouse CI**: Mobile usability score ≥ 90
3. **Axe Accessibility**: Touch target size validation
4. **Playwright**: E2E tests at multiple viewport sizes

---

## Rollout Strategy

1. **Feature Flag**: `FEATURE_RESPONSIVE_LAYOUT=true`
2. **A/B Testing**: 10% → 50% → 100% rollout
3. **Monitoring**: Track mobile engagement metrics
4. **Feedback**: In-app feedback for mobile users

---

## Appendix: Current vs Proposed Class Patterns

### Sidebar Width

```diff
- className="w-64" // or w-16
+ className="w-72 md:w-16 lg:w-64"
```

### Grid Columns

```diff
- className="grid-cols-2 md:grid-cols-4"
+ className="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
```

### Touch Targets

```diff
- className="p-2"
+ className="p-3 sm:p-2 min-h-[44px]"
```

### Container Padding

```diff
- className="p-6"
+ className="p-4 sm:p-5 lg:p-6"
```

---

## References

- [Tailwind CSS Responsive Design](https://tailwindcss.com/docs/responsive-design)
- [WCAG 2.1 Touch Target Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/target-size.html)
- [Material Design Responsive Layout](https://m3.material.io/foundations/layout/understanding-layout)
- [Apple Human Interface Guidelines - Adaptivity](https://developer.apple.com/design/human-interface-guidelines/layout)
