# PRD: Complete Border Cleanup for Glass Morphism UI

## Overview

**Problem**: Despite multiple rounds of fixes, white border lines (`border-white/40`, `border-white/50`, `border-white/30`, `border-border`) are still visible on cards throughout the HA Dashboard application, breaking the seamless glass morphism aesthetic.

**Goal**: Eliminate ALL visible border lines from cards, panels, and containers to achieve a clean, borderless glass morphism design with soft shadows providing depth instead of borders.

**Design Direction**: Luxury/refined glass morphism with invisible borders and subtle shadow-based depth.

---

## Design Specifications

### Card Styling Standard

All cards and containers should use this consistent pattern:

```css
/* Light Mode */
background: rgba(255, 255, 255, 0.8);  /* bg-white/80 */
backdrop-filter: blur(20px);
border: 1px solid transparent;
border-radius: 20px;
box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

/* Dark Mode */
background: rgba(15, 23, 42, 0.6);  /* dark:bg-slate-900/60 */
border: 1px solid transparent;
box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
```

### Tailwind Classes Standard

```
rounded-[20px] border border-transparent bg-white/80 dark:bg-slate-900/60 backdrop-blur-[20px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.2)]
```

### Internal Dividers (Headers, Footers)

Use subtle, semi-transparent dividers for internal sections:

```
border-white/20 dark:border-slate-700/30
```

---

## Audit Checklist

### Phase 1: Search and Identify All Border Patterns

Search for these problematic patterns across the entire `src/` directory:

1. `border-white/40` - Semi-visible white border
2. `border-white/50` - More visible white border
3. `border-white/30` - Subtle but visible white border
4. `border-border` - Theme border (often visible)
5. `border border-` - Any border definition
6. `border-l border-` - Left borders (sidebars, panels)
7. `border-r border-` - Right borders
8. `border-t border-` - Top borders
9. `border-b border-` - Bottom borders

### Phase 2: Component Categories to Fix

#### 2.1 Core UI Components (`src/components/ui/`)
- [ ] Card.tsx
- [ ] StatCard.tsx
- [ ] Modal.tsx
- [ ] Input.tsx (if applicable to containers)
- [ ] Any other card-like components

#### 2.2 Layout Components (`src/components/layout/`)
- [ ] Sidebar.tsx
- [ ] Header.tsx
- [ ] StatusBar.tsx

#### 2.3 Woowtech Components (`src/components/woowtech/`)
- [ ] GlassCard.tsx
- [ ] WoowInput.tsx
- [ ] WoowSidebar.tsx
- [ ] WoowLayout.tsx
- [ ] DateDisplay.tsx
- [ ] Timeline.tsx

#### 2.4 Feature Components
- [ ] DashboardView.tsx (StatCard, AreaCard, System Status, Connection)
- [ ] ControlView.tsx
- [ ] SettingsView.tsx
- [ ] NotificationPanel.tsx
- [ ] EntityMoreInfo/index.tsx
- [ ] DeviceMoreInfo/index.tsx

#### 2.5 Entity Controls (`src/features/*/components/`)
- [ ] WoowLightControlDialog.tsx
- [ ] WoowMediaPlayerEntityControls.tsx
- [ ] WoowCameraEntityControls.tsx
- [ ] WoowSensorEntityControls.tsx
- [ ] WoowAlarmPanelEntityControls.tsx
- [ ] WoowValveEntityControls.tsx
- [ ] WoowWaterHeaterEntityControls.tsx
- [ ] WoowHumidifierEntityControls.tsx
- [ ] WoowVacuumEntityControls.tsx
- [ ] WoowLockEntityControls.tsx
- [ ] WoowSwitchToggle.tsx
- [ ] LightControlDialog.tsx
- [ ] IconButtonGroup.tsx
- [ ] WoowIconButtonGroup.tsx
- [ ] WoowControlSlider.tsx

#### 2.6 Filtering Components (`src/components/filtering/`)
- [ ] SearchInput.tsx
- [ ] MultiSelector.tsx
- [ ] FilterBar.tsx
- [ ] SimpleFilterBar.tsx

#### 2.7 Other Features
- [ ] History/EntitySelector.tsx
- [ ] History/DateRangePicker.tsx
- [ ] Calendar components
- [ ] Todo components
- [ ] Areas components
- [ ] Labels components

### Phase 3: Replacement Rules

| Find Pattern | Replace With |
|--------------|--------------|
| `border border-white/40` | `border border-transparent` |
| `border border-white/50` | `border border-transparent` |
| `border border-white/30` | `border border-transparent` |
| `border-l border-white/40` | `border-l border-transparent` |
| `border-r border-white/40` | `border-r border-transparent` |
| `border-white/40 dark:border-transparent` | `border-transparent` |
| `border-white/50 dark:border-transparent` | `border-transparent` |
| Container `border-border` | `border-transparent` |
| Internal divider `border-border` | `border-white/20 dark:border-slate-700/30` |

---

## Implementation Plan

### Step 1: Global Search
```bash
grep -r "border-white" src/ --include="*.tsx"
grep -r "border-border" src/ --include="*.tsx"
```

### Step 2: Fix Each File
For each file found:
1. Read the file
2. Identify if border is for a card/container (make transparent) or internal divider (use subtle divider)
3. Apply the appropriate replacement
4. Verify no `border-white/` patterns remain

### Step 3: Verification
Run final grep to confirm no visible border patterns remain:
```bash
grep -r "border-white/" src/ --include="*.tsx"
```

---

## Success Criteria

1. Zero instances of `border-white/40`, `border-white/50`, `border-white/30` in container/card borders
2. All cards use `border border-transparent`
3. Internal dividers use `border-white/20 dark:border-slate-700/30`
4. Visual inspection shows no visible border lines on any cards in both light and dark modes

---

## Files Already Fixed (Reference)

These files have been updated but may need re-verification:
- Card.tsx
- StatCard.tsx
- GlassCard.tsx
- Modal.tsx
- Sidebar.tsx
- DashboardView.tsx
- EntityMoreInfo/index.tsx
- DeviceMoreInfo/index.tsx
- NotificationPanel.tsx
- SearchInput.tsx
- MultiSelector.tsx
- EntitySelector.tsx
- WoowInput.tsx
- Various entity control components

---

## Estimated Scope

- **Files to audit**: ~50-70 files
- **Patterns to fix**: ~100-150 instances
- **Priority**: High (visual consistency issue)
