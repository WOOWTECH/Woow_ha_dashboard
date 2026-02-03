# Task: Remove Dark Sideline Borders from All Cards

## Goal
Eliminate all visible dark/gray border outlines from cards across the entire HA Dashboard application, ensuring cards have a clean glass morphism look without harsh border lines.

## Problem Analysis
From screenshot review:
- Cards in dark mode show visible gray/dark border lines
- This breaks the glass morphism aesthetic
- Need to audit all card-like components across the codebase

## Phases

### Phase 1: Audit - Find All Border Definitions
- [ ] Search for `border` classes in all TSX files
- [ ] Search for `border` in CSS files
- [ ] Identify all card-related components
- [ ] Document findings in findings.md

### Phase 2: Fix Core Components
- [ ] Fix Card.tsx
- [ ] Fix StatCard.tsx
- [ ] Fix any other UI card components

### Phase 3: Fix Feature Components
- [ ] Fix dashboard page cards
- [ ] Fix entity control cards
- [ ] Fix area/room cards
- [ ] Fix scene cards
- [ ] Fix any modal/dialog cards

### Phase 4: Fix Global CSS
- [ ] Update globals.css base layer
- [ ] Update woow-glass classes
- [ ] Add utility classes for borderless cards
- [ ] Ensure dark mode compatibility

### Phase 5: Verification
- [ ] Review all changes
- [ ] Test in light mode
- [ ] Test in dark mode

## Current Phase
Phase 1: Audit

## Files Modified
(Will be updated as we progress)

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| - | - | - |
