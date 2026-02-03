---
name: site-management
description: Dynamic site branding customization with theme color, title, and background management
status: backlog
created: 2026-01-16T07:47:45Z
---

# PRD: Site Management

## Executive Summary

Implement a "Site Management" feature allowing users to customize global branding including App Title, Theme Color, and Background Image. Settings persist across sessions using Zustand with localStorage.

## Problem Statement

Users need the ability to personalize their dashboard to match their brand or preferences. Currently, the dashboard has a fixed title, theme color, and background, limiting customization options.

## User Stories

1. **As a user**, I want to change the "App Title" so I can brand the dashboard with my project name.
   - *Acceptance Criteria:* Title updates in browser tab and header immediately.

2. **As a user**, I want to pick a "Primary Theme Color" so buttons and active states match my preference.
   - *Acceptance Criteria:* All primary-colored elements update dynamically.

3. **As a user**, I want to set a "Global Background Image" to personalize the atmosphere.
   - *Acceptance Criteria:* Background updates immediately with proper overlay for readability.

4. **As a user**, I expect settings to persist after page refresh.
   - *Acceptance Criteria:* All settings are restored on page reload.

## Requirements

### Functional Requirements

1. **State Management (Zustand)**
   - Store: `siteTitle`, `primaryColor`, `backgroundImage`
   - Persistence via `localStorage` middleware
   - Default values: "HA Dashboard", "#6183FC", ""

2. **Theme Injection (ThemeManager)**
   - Dynamically update CSS `--primary` variable
   - Update `document.title`
   - Apply background image to body

3. **UI Components**
   - Settings form with Glass Card container
   - Color swatch picker with visual selection state
   - Background URL input
   - Live preview panel

### Non-Functional Requirements

- **Performance:** Theme changes must be instant (<16ms)
- **Persistence:** Settings survive page refresh
- **Accessibility:** WCAG 2.1 AA color contrast compliance

## Visual Design Specifications (Woowtech)

| Element | Specification |
|---------|---------------|
| Container | Glass Card: `bg-white/70 backdrop-blur-md border-white/40` |
| Labels | Deep Gray `#646262` |
| Input Text | Black `#212121` |
| Corners | Strictly `rounded-[20px]` |
| Default Primary | Azure Blue `#6183FC` |
| Page Background | Light Gray `#EFF1F5` |

## Success Criteria

- [ ] Title changes reflect in browser tab within 100ms
- [ ] Color picker supports at least 5 preset colors
- [ ] Settings persist across browser sessions
- [ ] UI follows Woowtech glassmorphism guidelines
- [ ] Live preview accurately represents changes

## Constraints & Assumptions

- Uses client-side storage only (no backend)
- Hex color format for consistency
- Background images must be valid URLs

## Out of Scope

- Server-side settings storage
- User accounts/authentication
- Multiple theme profiles
- Custom CSS injection

## Dependencies

- Zustand for state management
- Existing Woowtech component library
- Tailwind CSS for styling
