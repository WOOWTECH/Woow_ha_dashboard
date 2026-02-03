---
name: ha-dashboard-enhancement
description: Upgrade Next.js Home Assistant dashboard to achieve 1:1 feature parity with official HA Core Web UI
status: backlog
created: 2026-01-15T10:15:55Z
---

# PRD: ha-dashboard-enhancement

## Executive Summary

Upgrade the current Next.js Home Assistant dashboard to achieve 1:1 feature parity with the official Home Assistant Core Web UI. This enhancement focuses on full-feature entity controls, history integration, entity/device configuration, and logbook functionality using the existing tech stack (Next.js 15, TypeScript, Tailwind CSS, Zustand, home-assistant-js-websocket).

## Problem Statement

The current custom dashboard lacks comprehensive entity control capabilities that exist in the official Home Assistant UI. Users cannot:
- Fully interact with all entity domains (lights, climate, covers, media players, etc.)
- View historical state data for entities
- Configure entity settings (rename, change icons, reassign areas)
- Access a chronological logbook of events

This limits the dashboard's usefulness as a primary interface for home automation control.

## User Stories

### US-1: Entity Control Interaction
**As a** home automation user
**I want to** interact with all my smart devices through comprehensive control dialogs
**So that** I can fully manage my home without switching to the official HA UI

**Acceptance Criteria:**
- All entity domains render appropriate controls based on `supported_features` bitmask
- Controls update in real-time via WebSocket connection
- Modal system with Controls, History, and Settings tabs
- Responsive to entity state changes

### US-2: Historical Data Viewing
**As a** home automation user
**I want to** view historical state changes for my entities
**So that** I can understand patterns and troubleshoot issues

**Acceptance Criteria:**
- Mini-charts (sparklines) showing last 24 hours in entity dialog
- Global history page with date-range picker (up to 7 days)
- Support for multiple entity selection
- Line charts for continuous data, timeline bars for discrete data

### US-3: Entity Configuration
**As a** home automation user
**I want to** rename entities, override icons, and reassign areas
**So that** I can organize my dashboard without using the official HA UI

**Acceptance Criteria:**
- Entity settings accessible from More Info dialog
- Changes persist via `config/entity_registry/update` API
- Device info displays manufacturer, firmware, and model

### US-4: Event Logbook
**As a** home automation user
**I want to** view a chronological timeline of events
**So that** I can understand what happened and when

**Acceptance Criteria:**
- Timeline view with chronological event ordering
- Filterable by entity, area, or time range
- Real-time updates for new events

## Requirements

### Functional Requirements

#### Priority 1: Full-Feature Entity Controls
| Domain | Key Controls |
|--------|-------------|
| Light | On/off, brightness, color temp, RGB color |
| Climate | HVAC modes, target temp, fan modes, presets |
| Cover | Open/close/stop, position slider, tilt |
| Media Player | Play/pause, volume, source selection, seek |
| Humidifier | On/off, target humidity, modes |
| Fan | On/off, speed, direction, oscillation |
| Water Heater | On/off, target temp, operation modes |
| Vacuum | Start/stop, return to base, locate, fan speed |

**UI Structure:**
- 3-tab modal system: Controls | History | Settings
- Real-time state updates via WebSocket
- `supported_features` bitmask decoding for conditional UI

#### Priority 2: History Integration
- Contextual History: Sparklines in entity dialog (last 24 hours)
- Global History Page: Date-range picker, multi-entity selection
- Data retention: Up to 7 days
- Visualization: Recharts for line charts and timeline bars

#### Priority 3: Entity/Device Configuration
- Entity Settings: Rename, icon override, area reassignment
- Device Info: Manufacturer, firmware version, hardware model
- Registry APIs: `config/entity_registry/update`, `config/device_registry/update`

#### Priority 4: Logbook
- Timeline View: Chronological event list
- Filtering: By entity, area, time range
- Real-time updates

### Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| Response Time | < 100ms for control actions |
| WebSocket Latency | < 50ms for state updates |
| History Load Time | < 2s for 7-day data |
| Browser Support | Chrome, Firefox, Safari, Edge (latest 2 versions) |
| Accessibility | WCAG 2.1 AA compliance |
| PWA | Offline indicator, service worker for caching |

## Success Criteria

| Metric | Target |
|--------|--------|
| Entity Domain Coverage | 100% of HA-supported domains |
| Control Feature Parity | 95%+ match with official HA UI |
| History Data Accuracy | 100% match with HA recorder data |
| User Task Completion | Users can complete common tasks without official UI |
| Performance | P95 response time < 200ms |

## Constraints & Assumptions

### Constraints
- Must use existing tech stack (Next.js 15, TypeScript, Tailwind, Zustand)
- Limited to `home-assistant-js-websocket` library capabilities
- History data limited by HA recorder configuration
- Desktop-first design (PWA responsiveness secondary)

### Assumptions
- Home Assistant instance is accessible via WebSocket
- User has appropriate HA permissions for registry updates
- Recharts library meets charting requirements
- HA recorder is configured with reasonable retention

## Out of Scope

- Mobile-native app development
- Automation/script creation or editing
- Add-on management
- YAML configuration editing
- Supervisor/OS-level controls
- Multi-instance HA support
- Custom card/dashboard layout editor
- Voice control integration

## Dependencies

### External Dependencies
| Dependency | Purpose |
|------------|---------|
| home-assistant-js-websocket | HA WebSocket communication |
| Recharts | Data visualization |
| Home Assistant Core API | Entity/device registry, history |

### Internal Dependencies
| Dependency | Purpose |
|------------|---------|
| Existing entity card components | Base for enhanced controls |
| Zustand store | State management for entity data |
| WebSocket connection manager | Real-time updates |

## Implementation Priorities

1. **Phase 1**: Full-feature entity controls (all domains)
2. **Phase 2**: History integration (mini-charts + global page)
3. **Phase 3**: Entity/device configuration
4. **Phase 4**: Logbook functionality
