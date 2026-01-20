# Scene Editor Full-Page Design

## Overview

Create a full-page Scene Editor matching HA Core's scene create/edit functionality with Woowtech visual styling. This replaces the current modal-based approach with dedicated routes for creating and editing scenes.

## Goals

- HA Core-native scene creation/editing logic
- Full Woowtech design system (glass morphism, `var(--color-woow-blue)`, 20px border radius)
- Live Mode for real-time entity state capture
- Review Mode for verifying/adjusting captured states
- Multiple entry points for easy access

## Routes

| Route | Purpose |
|-------|---------|
| `/scenes` | Scenes list page (view all, edit, delete) |
| `/scenes/create` | Create new scene (full-page editor) |
| `/scenes/[id]/edit` | Edit existing scene (e.g., `/scenes/scene.movie_time/edit`) |

## Page Layout

```
┌─────────────────────────────────────────────────────┐
│  ← Back to Scenes    Scene Editor    [Delete] [Apply] [Save] │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  [Icon]  Scene Name Input                   │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  [Live Mode]  [Review Mode]                 │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  Entity List / State Display                │   │
│  │  (content changes based on mode)            │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Modes

### Live Mode

**Purpose:** Capture real-time entity states by adjusting them via popup control cards.

**Workflow:**
1. User adds entities via "Add Entity" button
2. User taps an entity → popup shows the Woow entity control card
3. User adjusts state via the popup (brightness, color, position, etc.)
4. Changes apply to HA immediately and reflect in the entity list
5. User clicks "Capture States" to snapshot all current values → transitions to Review Mode

**UI:**
```
┌─────────────────────────────────────────────────────┐
│  🔴 LIVE MODE - Tap entities to adjust             │
├─────────────────────────────────────────────────────┤
│  [+ Add Entity]  [Capture States]                   │
│                                                     │
│  ┌─ light.living_room ─────────────────────────┐   │
│  │  Living Room Light    ● ON   80%      [🗑️]  │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─ cover.blinds ──────────────────────────────┐   │
│  │  Window Blinds        ● OPEN  75%     [🗑️]  │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

**Entity Popup:**
- Reuses existing `Woow{Domain}EntityControls` components
- Glass morphism styling
- Changes apply to HA in real-time

### Review Mode

**Purpose:** Review and fine-tune captured entity states before saving.

**Workflow:**
1. After "Capture States", user enters Review Mode
2. All captured states displayed with frozen values
3. User can manually adjust values via inline controls
4. Changes only affect scene config, not actual HA entities
5. User can switch back to Live Mode to re-capture if needed

**UI:**
```
┌─────────────────────────────────────────────────────┐
│  ✓ REVIEW MODE - Verify states before saving       │
├─────────────────────────────────────────────────────┤
│  [← Back to Live Mode]                              │
│                                                     │
│  ┌─ light.living_room ─────────────────────────┐   │
│  │  Living Room Light                           │   │
│  │  State: [ON ▼]                               │   │
│  │  Brightness: [====●=====] 80%                │   │
│  │  Color Temp: [====●=====] 3500K       [🗑️]  │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─ cover.blinds ──────────────────────────────┐   │
│  │  Window Blinds                               │   │
│  │  State: [OPEN ▼]                             │   │
│  │  Position: [======●===] 75%           [🗑️]  │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

**Inline Controls:**
- State dropdown (domain-appropriate: on/off, open/closed, heat/cool/off)
- Attribute sliders (brightness, position, temperature, etc.)
- Domain-specific controls based on entity type

## Entry Points

| Entry Point | Destination | Behavior |
|-------------|-------------|----------|
| Scenes list "Create" button | `/scenes/create` | New empty scene |
| Scenes list edit button | `/scenes/{id}/edit` | Load existing scene |
| Entity detail modal "Add to Scene" | `/scenes/create?entity={id}` | Pre-populate entity |
| Sidebar "Scenes" menu | `/scenes` | List page |
| Sidebar "+" icon | `/scenes/create` | Quick create |
| Direct URL | Any route | Shareable/bookmarkable |

## Header Toolbar

```
┌─────────────────────────────────────────────────────┐
│  ← Back    Movie Night Scene    [Delete] [Apply] [Save] │
└─────────────────────────────────────────────────────┘
```

| Action | Behavior |
|--------|----------|
| Back | Returns to `/scenes` (prompts if unsaved changes) |
| Delete | Removes scene with confirmation (edit mode only) |
| Apply | Activates scene immediately (`scene.turn_on`) |
| Save | Saves scene config to HA (`scene.create`) |

## File Structure

```
src/
├── app/
│   └── scenes/
│       ├── page.tsx                    # /scenes - List page
│       ├── create/
│       │   └── page.tsx                # /scenes/create
│       └── [id]/
│           └── edit/
│               └── page.tsx            # /scenes/{id}/edit
│
├── features/
│   └── scenes/
│       ├── components/
│       │   ├── SceneEditor.tsx         # Main editor component
│       │   ├── SceneEditorHeader.tsx   # Toolbar (back, delete, apply, save)
│       │   ├── SceneMetadataCard.tsx   # Name & icon input
│       │   ├── SceneModeToggle.tsx     # Live/Review mode switcher
│       │   ├── SceneEntityList.tsx     # Entity cards container
│       │   ├── SceneEntityCard.tsx     # Individual entity row
│       │   ├── SceneEntityPicker.tsx   # Add entity modal
│       │   ├── SceneEntityPopup.tsx    # Woow control popup (Live mode)
│       │   └── SceneReviewControls.tsx # Inline controls (Review mode)
│       │
│       ├── hooks/
│       │   ├── useSceneEditor.ts       # Editor state management
│       │   └── useSceneControl.ts      # (existing - add apply method)
│       │
│       └── index.ts                    # Exports
```

## Woowtech Styling

All components follow Woowtech design system:

- **Glass morphism:** `bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl`
- **Accent color:** `var(--color-woow-blue)` (#6183FC)
- **Border radius:** `rounded-[20px]`
- **Fonts:** Outfit (headings), DM Sans (body)
- **Borders:** `border border-white/20`
- **Shadows:** `shadow-lg`

## Dependencies

Reuse existing components:
- `Woow{Domain}EntityControls` - For entity popup in Live Mode
- `useHomeAssistant` - HA service calls
- `MdiIconPicker` - Icon selection
- `useRegistryStore` - Entity/area registry

## HA Service Calls

| Action | Service | Data |
|--------|---------|------|
| Save scene | `scene.create` | `{ scene_id, entities }` |
| Apply scene | `scene.turn_on` | `{ entity_id }` |
| Delete scene | `scene.delete` | `{ entity_id }` |

## Implementation Notes

1. **Unsaved changes prompt:** Use `beforeunload` event and router guards
2. **Entity state subscription:** Subscribe to HA state changes in Live Mode
3. **URL params:** Support `?entity={id}` for pre-populating entities
4. **Validation:** Require scene name and at least one entity before save
5. **Error handling:** Try/catch on all HA service calls with user feedback

## Sources

- [Home Assistant Scene Editor Documentation](https://www.home-assistant.io/docs/scene/editor/)
- [Home Assistant Scene Integration](https://www.home-assistant.io/integrations/scene/)
- [HA Frontend Scene Editor Architecture](https://deepwiki.com/home-assistant/frontend/4.2-automation-script-and-scene-configuration)
