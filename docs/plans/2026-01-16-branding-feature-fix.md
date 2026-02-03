# Branding Feature Bug - Diagnostic & Fix Plan

## Problem Statement
The app title and background image set in branding settings do not update in the UI.

## Root Cause Analysis

### Issue 1: Background Image Not Showing

**Root Cause:** Multiple CSS rules set solid background colors that override the dynamic background-image:

1. `src/app/layout.tsx` line 17:
   ```jsx
   <body className="antialiased min-h-screen bg-bg-primary">
   ```
   The `bg-bg-primary` Tailwind class sets `background-color`, which prevents the background-image from showing.

2. `src/app/globals.css` line 148-149:
   ```css
   body {
     background: rgb(var(--bg-primary));
   }
   ```
   This also sets a solid background color.

**Why `!important` doesn't work:** The ThemeManager sets `background-image` with `!important`, but the CSS `background` shorthand property sets BOTH `background-color` AND `background-image`. The solid color effectively covers any image.

### Issue 2: Site Title Not Updating

**Root Cause:** The title appears to update via `document.title`, but there might be timing issues or the static SSR metadata takes precedence initially.

## Fix Plan

### Fix 1: Remove background-color conflicts
1. Remove `bg-bg-primary` class from `<body>` in layout.tsx
2. Change CSS `background` to `background-color` in globals.css to not override background-image

### Fix 2: Ensure ThemeManager applies after hydration
1. Only apply styles after Zustand store has hydrated
2. Add forced re-application on hydration complete

## Implementation

### Changes Made

#### 1. layout.tsx - Removed bg-bg-primary class
```diff
- <body className="antialiased min-h-screen bg-bg-primary">
+ <body className="antialiased min-h-screen">
```

#### 2. globals.css - Changed background to background-color
```diff
body {
-  background: rgb(var(--bg-primary));
+  background-color: rgb(var(--bg-primary));
   color: rgb(var(--text-primary));
   ...
}
```

**Why this works:**
- `background` shorthand sets ALL background properties including `background-image: none`
- `background-color` only sets the color, allowing `background-image` to be set separately
- The ThemeManager's `!important` rules will now properly apply the background-image

### Testing
1. Go to Settings → Site Branding
2. Change the Site Title → should update browser tab immediately
3. Add a Background Image URL → should show immediately
4. Change Primary Color → accent colors should update immediately
