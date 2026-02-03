# Findings: Card Border Audit

## Screenshot Analysis
- Dark mode shows visible gray border lines on stat cards
- Border appears on: Lights, Switches, Climate, Scenes, Automations cards
- Area cards also have visible borders
- Need to remove or make transparent all these borders

## Critical Issues Found

### Issue 1: GlassCard.tsx has NO dark mode border handling
Lines 37-41 define borders but no dark: variants
```tsx
default: "bg-white/70 ... border border-white/40 ..."
solid: "bg-white/90 ... border border-white/50 ..."
transparent: "bg-white/50 ... border border-white/30 ..."
```

### Issue 2: Multiple components with visible borders in dark mode
- Card.tsx: `dark:border-white/10` - Still visible!
- StatCard.tsx: `dark:border-white/10` - Still visible!
- InputControls.tsx: `dark:border-gray-700`
- SettingsView.tsx: borders visible
- Sidebar.tsx: `dark:border-white/5`
- SceneEntityList.tsx: `dark:border-gray-600/50`

### Issue 3: `border-white/10` is still visible on dark backgrounds
Even at 10% opacity, white borders show against dark slate backgrounds

## Files to Fix (Priority Order)
1. GlassCard.tsx - Add dark mode handling with transparent borders
2. Card.tsx - Change to border-transparent in dark mode
3. StatCard.tsx - Change to border-transparent in dark mode
4. Sidebar.tsx - Make border more subtle
5. SettingsView.tsx - Fix card borders
6. InputControls.tsx - Fix slider borders
7. globals.css - Ensure base layer doesn't add borders
