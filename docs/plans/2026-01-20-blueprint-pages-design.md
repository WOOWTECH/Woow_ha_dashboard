# Blueprint Pages Design

## Overview

Create Blueprint list and create pages matching HA Core's blueprint functionality with Woowtech visual styling. Users can browse available blueprints (automation and script types) and create automations/scripts from them via a full-page editor.

## Goals

- List all blueprints with type filtering (Automation/Script)
- Full-page editor for creating automations/scripts from blueprints
- Dynamic input rendering based on blueprint schema
- Full Woowtech design system (glass morphism, `var(--color-woow-blue)`, 20px border radius)

## Scope

**Included:**
- List all automation and script blueprints
- Create automations from automation blueprints
- Create scripts from script blueprints
- Search/filter blueprints

**Not Included:**
- Import blueprints from URL
- Re-import/update blueprints
- Delete blueprints

## Routes

| Route | Purpose |
|-------|---------|
| `/blueprints` | List page with tabs for Automation/Script types |
| `/blueprints/[id]/create` | Full-page editor to create from blueprint |

## Page Layouts

### List Page (`/blueprints`)

```
┌─────────────────────────────────────────────────────┐
│  ← Back        Blueprints                           │
├─────────────────────────────────────────────────────┤
│  [Automations (12)]  [Scripts (5)]                  │
├─────────────────────────────────────────────────────┤
│  [🔍 Search blueprints...]                          │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │ 🤖 Motion   │  │ 💡 Light    │  │ 🔔 Notify   │ │
│  │ Light       │  │ Schedule    │  │ on Event    │ │
│  │             │  │             │  │             │ │
│  │ Turn on a   │  │ Schedule    │  │ Send notif  │ │
│  │ light when  │  │ lights on/  │  │ when event  │ │
│  │ motion...   │  │ off at...   │  │ occurs...   │ │
│  │             │  │             │  │             │ │
│  │ Inputs: 3   │  │ Inputs: 4   │  │ Inputs: 2   │ │
│  │             │  │             │  │             │ │
│  │ [Use This]  │  │ [Use This]  │  │ [Use This]  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘ │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Create Page (`/blueprints/[id]/create`)

```
┌─────────────────────────────────────────────────────┐
│  ← Back    Create from Blueprint            [Save]  │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  🤖  Motion-activated Light                 │   │
│  │                                              │   │
│  │  Turn on a light when motion is detected.   │   │
│  │                                              │   │
│  │  Creates: Automation                        │   │
│  │  Source: homeassistant/motion_light.yaml    │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  Name                                       │   │
│  │  [Kitchen Motion Light              ]       │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  Blueprint Inputs                           │   │
│  │                                              │   │
│  │  Motion Sensor *                            │   │
│  │  [binary_sensor.kitchen_motion      ▼]      │   │
│  │                                              │   │
│  │  Light *                                    │   │
│  │  [light.kitchen_ceiling             ▼]      │   │
│  │                                              │   │
│  │  ─── Advanced Settings ──────────────       │   │
│  │                                              │   │
│  │  Timeout (minutes)                          │   │
│  │  [====●=====] 5                             │   │
│  │                                              │   │
│  │  Only run at night                          │   │
│  │  [  Toggle  ]                               │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Blueprint Card Design

```
┌─────────────────────────────────────────┐
│  🤖  Motion-activated Light            │  ← Icon + Name
│                                         │
│  Turn on a light when motion is         │  ← Description (2 lines max)
│  detected.                              │
│                                         │
│  Inputs: 3                              │  ← Input count
│                                         │
│  [Use This Blueprint]                   │  ← Action button
└─────────────────────────────────────────┘
```

## Data Flow & HA Core Integration

### TypeScript Types

```typescript
interface Blueprint {
  path: string;                    // e.g., "homeassistant/motion_light.yaml"
  domain: 'automation' | 'script';
  metadata: {
    name: string;
    description?: string;
    source_url?: string;
    input?: Record<string, BlueprintInput>;
  };
}

interface BlueprintInput {
  name?: string;
  description?: string;
  default?: unknown;
  selector?: Selector;
  section?: string;      // Input section grouping
}

interface BlueprintInputSection {
  name?: string;
  description?: string;
  collapsed?: boolean;
  input: Record<string, BlueprintInput>;
}

// HA Selector types
type Selector =
  | { entity: EntitySelector }
  | { device: DeviceSelector }
  | { area: AreaSelector }
  | { number: NumberSelector }
  | { text: TextSelector }
  | { boolean: null }
  | { select: SelectSelector }
  | { time: null }
  | { action: null };
```

### API Endpoints

| Action | API |
|--------|-----|
| List automation blueprints | WebSocket: `blueprint/list` with `domain: automation` |
| List script blueprints | WebSocket: `blueprint/list` with `domain: script` |
| Get blueprint details | WebSocket: `blueprint/info` with `path` and `domain` |
| Create automation | WebSocket: `config/automation/create` with `use_blueprint` |
| Create script | WebSocket: `config/script/create` with `use_blueprint` |

### Create Payload Example

```typescript
// Creating automation from blueprint
await callService('automation', 'reload'); // After creating

// WebSocket call for creation
{
  type: 'config/automation/create',
  config: {
    alias: 'Kitchen Motion Light',
    use_blueprint: {
      path: 'homeassistant/motion_light.yaml',
      input: {
        motion_entity: 'binary_sensor.kitchen_motion',
        light_target: { entity_id: 'light.kitchen_ceiling' },
        no_motion_wait: 5
      }
    }
  }
}
```

## Input Selector UI Mapping

| Selector Type | UI Control | Description |
|---------------|------------|-------------|
| `entity` | Entity picker dropdown | Filter by domain if specified |
| `device` | Device picker dropdown | Filter by integration if specified |
| `area` | Area picker dropdown | List of HA areas |
| `number` | Slider or number input | Based on min/max/step |
| `text` | Text input | With optional multiline |
| `boolean` | Toggle switch | On/Off |
| `select` | Dropdown select | From options list |
| `time` | Time picker | HH:MM format |
| `action` | Simplified action builder | For advanced blueprints |
| `target` | Entity/device/area picker | Multi-select target |

## File Structure

```
src/
├── app/
│   └── blueprints/
│       ├── page.tsx                      # /blueprints - List page
│       └── [id]/
│           └── create/
│               └── page.tsx              # /blueprints/{id}/create
│
├── features/
│   └── blueprints/
│       ├── components/
│       │   ├── BlueprintList.tsx         # Main list with tabs
│       │   ├── BlueprintCard.tsx         # Individual blueprint card
│       │   ├── BlueprintTypeTabs.tsx     # Automation/Script tabs
│       │   ├── BlueprintCreateEditor.tsx # Create page main component
│       │   ├── BlueprintHeader.tsx       # Header with back/save
│       │   ├── BlueprintInfoCard.tsx     # Blueprint details display
│       │   ├── BlueprintInputs.tsx       # Dynamic inputs renderer
│       │   ├── BlueprintInputField.tsx   # Single input field by selector
│       │   └── index.ts                  # Exports
│       │
│       ├── hooks/
│       │   ├── useBlueprints.ts          # Fetch blueprints list
│       │   └── useBlueprintCreate.ts     # Create automation/script state
│       │
│       ├── types.ts                      # Blueprint TypeScript types
│       └── index.ts                      # Feature exports
```

## Woowtech Styling

All components follow Woowtech design system:

- **Glass morphism:** `bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl`
- **Accent color:** `var(--color-woow-blue)` (#6183FC)
- **Border radius:** `rounded-[20px]`
- **Borders:** `border border-white/20`
- **Shadows:** `shadow-lg`
- **Fonts:** Outfit (headings), DM Sans (body)

## Component Behaviors

### List Page
- Tabs persist selection via URL query (`?type=automation`)
- Search filters by name and description
- Empty state when no blueprints of selected type
- Cards animate on load (staggered)

### Create Page
- Back button prompts if unsaved changes
- Save disabled until required inputs filled
- Input sections collapsible (if blueprint defines sections)
- Success redirects to automations/scripts list
- Error displayed inline

## Entry Points

| Entry Point | Destination |
|-------------|-------------|
| Sidebar "Blueprints" menu | `/blueprints` |
| Direct URL | `/blueprints` or `/blueprints/{id}/create` |
| Future: Automation editor | Link to blueprint selection |

## Error Handling

- Failed blueprint fetch: Show error message with retry
- Invalid blueprint path: Show "Blueprint not found" with back link
- Create failure: Show error inline, keep form state
- Required inputs missing: Highlight fields, disable save

## Sources

- [Using Automation Blueprints - Home Assistant](https://www.home-assistant.io/docs/automation/using_blueprints/)
- [About Blueprints - Home Assistant](https://www.home-assistant.io/docs/blueprint/)
- [Blueprint Schema - Home Assistant](https://www.home-assistant.io/docs/blueprint/schema/)
