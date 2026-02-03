---
name: entity-controls
description: Full-feature entity controls with HA Core parity for all domains
status: backlog
created: 2026-01-15T08:17:51Z
priority: 1
series: ha-feature-parity
---

# PRD: Full-Feature Entity Controls

## Executive Summary

Upgrade the entity "More Info" dialog to achieve feature parity with Home Assistant Core Web UI. This includes implementing the 3-tab structure (Control, History, Settings), adding comprehensive controls for all entity domains based on `supported_features` bitmasks, and providing `device_class`-specific UI rendering.

**Value Proposition:** Users of this custom dashboard will have the same control capabilities as the official HA Web UI, eliminating the need to switch between interfaces for advanced entity management.

## Problem Statement

### Current State
- Entity detail modal has a single-page layout without tabs
- Limited domain coverage (Light, Climate, Media Player, Switch, Scene/Script)
- Missing controls for Cover, Fan, Humidifier, Vacuum, Lock, Alarm, Camera, etc.
- No History or Settings tabs within the entity dialog
- Partial `supported_features` handling in existing controls

### Why This Matters Now
- Users must switch to HA Core UI for advanced entity controls
- Incomplete control coverage breaks the "single dashboard" experience
- Missing feature flag handling leads to non-functional UI elements for some devices

## User Stories

### Primary Persona: Home Automation Power User
A user managing 50+ smart home devices who wants a unified, responsive dashboard.

### User Stories

**US-1: Cover Control**
> As a user with motorized blinds, I want to control position and tilt from the dashboard, so I don't need to open the HA app.

**Acceptance Criteria:**
- [ ] Position slider (0-100%)
- [ ] Tilt slider when `supported_features` includes tilt
- [ ] Open/Close/Stop buttons
- [ ] Device class icons (blind, shade, garage, curtain, etc.)

**US-2: Fan Control**
> As a user with smart ceiling fans, I want to adjust speed, direction, and oscillation, so I can control airflow precisely.

**Acceptance Criteria:**
- [ ] Speed percentage slider OR preset speed buttons
- [ ] Direction toggle (forward/reverse) when supported
- [ ] Oscillation toggle when supported
- [ ] Preset modes dropdown when available

**US-3: Humidifier Control**
> As a user with a smart humidifier, I want to set target humidity and modes, so I can maintain comfortable air quality.

**Acceptance Criteria:**
- [ ] Target humidity slider with min/max bounds
- [ ] Current humidity display
- [ ] Mode selection (normal, eco, boost, etc.)

**US-4: Lock Control**
> As a user with smart locks, I want to lock/unlock doors with visual status, so I can secure my home.

**Acceptance Criteria:**
- [ ] Lock/Unlock toggle with clear state indication
- [ ] Jammed/unlocking/locking transitional states
- [ ] Optional PIN entry for secure locks (if supported)

**US-5: Vacuum Control**
> As a user with a robot vacuum, I want to start/stop/return and see status, so I can manage cleaning.

**Acceptance Criteria:**
- [ ] Start/Pause/Stop/Return to base buttons
- [ ] Fan speed/mode selection when supported
- [ ] Battery level display
- [ ] Cleaning status (cleaning, returning, docked, error)

**US-6: Alarm Panel Control**
> As a user with a security system, I want to arm/disarm with mode selection, so I can protect my home.

**Acceptance Criteria:**
- [ ] Arm Home / Arm Away / Arm Night buttons
- [ ] Disarm button with visual confirmation
- [ ] Current state display (armed_home, armed_away, triggered, etc.)
- [ ] Optional code entry for arming/disarming

**US-7: Sensor Display Enhancement**
> As a user viewing sensors, I want device_class-specific icons and formatting, so data is intuitive.

**Acceptance Criteria:**
- [ ] Appropriate icons per device_class (temperature, humidity, battery, motion, etc.)
- [ ] Unit formatting based on device_class
- [ ] State color coding (battery low = warning, motion detected = active)

**US-8: 3-Tab Dialog Structure**
> As a user familiar with HA Core, I want the same Control/History/Settings tab layout, so the experience is consistent.

**Acceptance Criteria:**
- [ ] Tab bar with Control, History, Settings tabs
- [ ] Smooth tab transitions
- [ ] Tab state persistence during dialog session
- [ ] History tab placeholder (detailed in separate PRD)
- [ ] Settings tab placeholder (detailed in separate PRD)

## Requirements

### Functional Requirements

#### FR-1: Tab Structure Implementation
- Implement 3-tab layout matching HA Core: **Control** | **History** | **Settings**
- Control tab: Domain-specific controls (current functionality + new domains)
- History tab: Placeholder with "Coming Soon" indicator (separate PRD)
- Settings tab: Placeholder with "Coming Soon" indicator (separate PRD)

#### FR-2: Supported Features Utility
Create a centralized utility module for decoding `supported_features` bitmasks:

```typescript
// src/lib/utils/supportedFeatures.ts
export const DOMAIN_FEATURES = {
  light: {
    BRIGHTNESS: 1,
    COLOR_TEMP: 2,
    EFFECT: 4,
    FLASH: 8,
    COLOR: 16,
    TRANSITION: 32,
    WHITE_VALUE: 128,
  },
  climate: {
    TARGET_TEMPERATURE: 1,
    TARGET_TEMPERATURE_RANGE: 2,
    TARGET_HUMIDITY: 4,
    FAN_MODE: 8,
    PRESET_MODE: 16,
    SWING_MODE: 32,
    AUX_HEAT: 64,
    TURN_OFF: 128,
    TURN_ON: 256,
  },
  cover: {
    OPEN: 1,
    CLOSE: 2,
    SET_POSITION: 4,
    STOP: 8,
    SET_TILT_POSITION: 16,
    OPEN_TILT: 32,
    CLOSE_TILT: 64,
    STOP_TILT: 128,
  },
  fan: {
    SET_SPEED: 1,
    OSCILLATE: 2,
    DIRECTION: 4,
    PRESET_MODE: 8,
    TURN_OFF: 16,
    TURN_ON: 32,
  },
  vacuum: {
    TURN_ON: 1,
    TURN_OFF: 2,
    PAUSE: 4,
    STOP: 8,
    RETURN_HOME: 16,
    FAN_SPEED: 32,
    BATTERY: 64,
    STATUS: 128,
    SEND_COMMAND: 256,
    LOCATE: 512,
    CLEAN_SPOT: 1024,
    MAP: 2048,
    STATE: 4096,
    START: 8192,
  },
  humidifier: {
    MODES: 1,
  },
  lock: {
    OPEN: 1,
  },
  alarm_control_panel: {
    ARM_HOME: 1,
    ARM_AWAY: 2,
    ARM_NIGHT: 4,
    TRIGGER: 8,
    ARM_CUSTOM_BYPASS: 16,
    ARM_VACATION: 32,
  },
  media_player: {
    PAUSE: 1,
    SEEK: 2,
    VOLUME_SET: 4,
    VOLUME_MUTE: 8,
    PREVIOUS_TRACK: 16,
    NEXT_TRACK: 32,
    TURN_ON: 128,
    TURN_OFF: 256,
    PLAY_MEDIA: 512,
    VOLUME_STEP: 1024,
    SELECT_SOURCE: 2048,
    SELECT_SOUND_MODE: 65536,
    PLAY: 16384,
    SHUFFLE_SET: 32768,
    REPEAT_SET: 262144,
    GROUPING: 524288,
    BROWSE_MEDIA: 131072,
  },
  water_heater: {
    TARGET_TEMPERATURE: 1,
    OPERATION_MODE: 2,
    AWAY_MODE: 4,
  },
  siren: {
    TURN_ON: 1,
    TURN_OFF: 2,
    TONES: 4,
    VOLUME_SET: 8,
    DURATION: 16,
  },
} as const;

export function hasFeature(
  supportedFeatures: number | undefined,
  feature: number
): boolean {
  return ((supportedFeatures ?? 0) & feature) !== 0;
}

export function getEnabledFeatures<T extends Record<string, number>>(
  supportedFeatures: number | undefined,
  featureMap: T
): Record<keyof T, boolean> {
  return Object.fromEntries(
    Object.entries(featureMap).map(([key, value]) => [
      key,
      hasFeature(supportedFeatures, value),
    ])
  ) as Record<keyof T, boolean>;
}
```

#### FR-3: New Domain Controls

| Domain | Component | Priority |
|--------|-----------|----------|
| cover | `CoverControls.tsx` | High |
| fan | `FanControls.tsx` | High |
| humidifier | `HumidifierControls.tsx` | High |
| lock | `LockControls.tsx` | High |
| vacuum | `VacuumControls.tsx` | Medium |
| alarm_control_panel | `AlarmControls.tsx` | Medium |
| water_heater | `WaterHeaterControls.tsx` | Low |
| siren | `SirenControls.tsx` | Low |
| camera | `CameraControls.tsx` | Low |
| number | `NumberControls.tsx` | Medium |
| select | `SelectControls.tsx` | Medium |
| button | `ButtonControls.tsx` | High |
| text | `TextControls.tsx` | Low |
| date | `DateControls.tsx` | Low |
| time | `TimeControls.tsx` | Low |
| datetime | `DateTimeControls.tsx` | Low |

#### FR-4: Device Class Specific Rendering

Implement `device_class` aware icon and label selection:

```typescript
// src/lib/utils/deviceClass.ts
export const DEVICE_CLASS_ICONS: Record<string, Record<string, LucideIcon>> = {
  cover: {
    awning: AwningIcon,
    blind: BlindsIcon,
    curtain: CurtainIcon,
    damper: DamperIcon,
    door: DoorIcon,
    garage: GarageIcon,
    gate: GateIcon,
    shade: ShadeIcon,
    shutter: ShutterIcon,
    window: WindowIcon,
  },
  sensor: {
    temperature: ThermometerIcon,
    humidity: DropletsIcon,
    battery: BatteryIcon,
    illuminance: SunIcon,
    power: ZapIcon,
    pressure: GaugeIcon,
    motion: ActivityIcon,
    // ... etc
  },
  binary_sensor: {
    motion: ActivityIcon,
    door: DoorOpenIcon,
    window: WindowIcon,
    moisture: DropletsIcon,
    smoke: CloudIcon,
    // ... etc
  },
};
```

#### FR-5: Enhanced DomainControls Router

Update the domain switch to include all new controls:

```typescript
// src/components/entities/EntityMoreInfo/DomainControls.tsx
function DomainControls({ entity, domain }: DomainControlsProps) {
  switch (domain) {
    case "light": return <LightControls entity={entity} />;
    case "climate": return <ClimateControls entity={entity} />;
    case "media_player": return <MediaPlayerControls entity={entity} />;
    case "cover": return <CoverControls entity={entity} />;
    case "fan": return <FanControls entity={entity} />;
    case "humidifier": return <HumidifierControls entity={entity} />;
    case "lock": return <LockControls entity={entity} />;
    case "vacuum": return <VacuumControls entity={entity} />;
    case "alarm_control_panel": return <AlarmControls entity={entity} />;
    case "water_heater": return <WaterHeaterControls entity={entity} />;
    case "siren": return <SirenControls entity={entity} />;
    case "camera": return <CameraControls entity={entity} />;
    case "number": return <NumberControls entity={entity} />;
    case "select": return <SelectControls entity={entity} />;
    case "button": return <ButtonControls entity={entity} />;
    case "text": return <TextControls entity={entity} />;
    case "date":
    case "time":
    case "datetime": return <DateTimeControls entity={entity} />;
    case "scene":
    case "script": return <ActivatableControls entity={entity} />;
    case "switch":
    case "input_boolean": return <SwitchControls entity={entity} />;
    case "sensor":
    case "binary_sensor": return <SensorDisplay entity={entity} />;
    case "counter": return <CounterControls entity={entity} />;
    case "timer": return <TimerControls entity={entity} />;
    case "input_number": return <NumberControls entity={entity} />;
    case "input_select": return <SelectControls entity={entity} />;
    case "input_text": return <TextControls entity={entity} />;
    case "input_datetime": return <DateTimeControls entity={entity} />;
    default: return <GenericEntityDisplay entity={entity} />;
  }
}
```

### Non-Functional Requirements

#### NFR-1: Performance
- Tab switching must be < 100ms
- Controls must respond to user input within 50ms
- Debounce slider changes to prevent API flooding (300ms)

#### NFR-2: Responsiveness
- Primary target: Desktop (1024px+)
- Must remain usable on tablet (768px-1023px)
- Mobile-friendly but not optimized (320px-767px)

#### NFR-3: Accessibility
- All controls must be keyboard navigable
- ARIA labels for screen readers
- Focus management within modal

#### NFR-4: Type Safety
- Strict TypeScript types for all `supported_features` bitmasks
- Type guards for entity attribute access
- Discriminated unions for domain-specific attributes

#### NFR-5: State Management Integration
- Integrate with existing Zustand store
- Optimistic UI updates with rollback on failure
- Real-time state sync via WebSocket subscription

## Success Criteria

| Metric | Target | Measurement |
|--------|--------|-------------|
| Domain Coverage | 100% of priority domains | Audit against HA Core |
| Feature Flag Accuracy | 100% correct UI rendering | Test with varied devices |
| Tab Navigation | < 100ms transition | Performance profiling |
| User Task Completion | No fallback to HA Core needed | User testing |

## Constraints & Assumptions

### Constraints
- Must work with existing WebSocket connection infrastructure
- Cannot modify backend/HA Core
- Must maintain dark mode aesthetic consistency
- Must integrate with existing Zustand store pattern

### Assumptions
- Users have HA 2024.1+ for full WebSocket API support
- Device `supported_features` are accurately reported by integrations
- Entity registry data is available for all entities

## Out of Scope

The following are explicitly NOT part of this PRD:

1. **History Tab Implementation** - Covered in `history-integration` PRD
2. **Settings Tab Implementation** - Covered in `entity-device-config` PRD
3. **Logbook/Timeline** - Covered in `logbook` PRD
4. **Entity creation/deletion** - Admin functions out of scope
5. **Integration configuration** - HA Core admin only
6. **Automation/Script editing** - Separate feature
7. **Camera live streaming** - Complex, may require separate PRD
8. **Media browser integration** - Requires separate implementation

## Dependencies

### Internal Dependencies
- Existing `useHomeAssistant` hook for `callService`
- Existing `HassEntity` type definitions
- Existing UI components (Button, Slider)
- Zustand store for entity state

### External Dependencies
- Home Assistant WebSocket API
- Recharts (for History tab - separate PRD)
- Lucide React (icons)

## Technical Implementation Notes

### File Structure
```
src/
├── components/
│   └── entities/
│       ├── EntityMoreInfo/
│       │   ├── index.tsx              # Main modal with tabs
│       │   ├── EntityHeader.tsx       # Existing
│       │   ├── ControlTab.tsx         # Control tab container
│       │   ├── HistoryTab.tsx         # Placeholder
│       │   ├── SettingsTab.tsx        # Placeholder
│       │   └── DomainControls.tsx     # Enhanced router
│       └── controls/
│           ├── LightControls.tsx      # Existing
│           ├── ClimateControls.tsx    # Existing
│           ├── MediaPlayerControls.tsx# Existing
│           ├── CoverControls.tsx      # NEW
│           ├── FanControls.tsx        # NEW
│           ├── HumidifierControls.tsx # NEW
│           ├── LockControls.tsx       # NEW
│           ├── VacuumControls.tsx     # NEW
│           ├── AlarmControls.tsx      # NEW
│           ├── NumberControls.tsx     # NEW
│           ├── SelectControls.tsx     # NEW
│           ├── ButtonControls.tsx     # NEW
│           ├── SensorDisplay.tsx      # NEW
│           └── ...
└── lib/
    └── utils/
        ├── supportedFeatures.ts       # NEW - Bitmask utility
        └── deviceClass.ts             # NEW - Device class mapping
```

### WebSocket Service Calls
All controls use the existing `callService` pattern:
```typescript
await callService(domain, service, serviceData, { entity_id });
```

### Zustand Integration
Controls should read entity state from the existing store and use optimistic updates:
```typescript
const entity = useEntityStore((state) => state.entities[entityId]);
```

## Appendix: HA Core Feature Flags Reference

### Cover Features (Bitmask)
| Feature | Value | Description |
|---------|-------|-------------|
| OPEN | 1 | Can open |
| CLOSE | 2 | Can close |
| SET_POSITION | 4 | Can set specific position |
| STOP | 8 | Can stop movement |
| SET_TILT_POSITION | 16 | Can set tilt angle |
| OPEN_TILT | 32 | Can open tilt |
| CLOSE_TILT | 64 | Can close tilt |
| STOP_TILT | 128 | Can stop tilt |

### Fan Features (Bitmask)
| Feature | Value | Description |
|---------|-------|-------------|
| SET_SPEED | 1 | Can set speed percentage |
| OSCILLATE | 2 | Can oscillate |
| DIRECTION | 4 | Can set rotation direction |
| PRESET_MODE | 8 | Has preset modes |
| TURN_OFF | 16 | Can turn off |
| TURN_ON | 32 | Can turn on |

### Vacuum Features (Bitmask)
| Feature | Value | Description |
|---------|-------|-------------|
| TURN_ON | 1 | Can turn on |
| TURN_OFF | 2 | Can turn off |
| PAUSE | 4 | Can pause |
| STOP | 8 | Can stop |
| RETURN_HOME | 16 | Can return to dock |
| FAN_SPEED | 32 | Can set fan speed |
| BATTERY | 64 | Reports battery |
| STATUS | 128 | Reports status |
| SEND_COMMAND | 256 | Can send commands |
| LOCATE | 512 | Can locate |
| CLEAN_SPOT | 1024 | Can spot clean |
| MAP | 2048 | Has map |
| STATE | 4096 | Reports state |
| START | 8192 | Can start |

---

## Next Steps

After this PRD is approved:
1. Run `/pm:prd-parse entity-controls` to create implementation epic
2. Begin with `supportedFeatures.ts` utility
3. Implement tab structure in modal
4. Add domain controls in priority order
