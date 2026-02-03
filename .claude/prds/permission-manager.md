---
name: permission-manager
description: User permission management system for controlling access to Areas, Labels, Devices, and Panels
status: backlog
created: 2026-01-19T09:33:31Z
---

# PRD: Permission Manager

## Executive Summary

Implement a comprehensive Permission Manager feature that replicates the functionality of the Home Assistant Permission Manager addon. This feature will allow administrators to control user access to Areas, Labels, Devices, and Panels through a permission matrix interface. The system will sync users from Home Assistant, store permissions via HA API, and enforce access control at the UI level by hiding or disabling elements based on user permissions.

## Problem Statement

### What problem are we solving?
Currently, all authenticated users of the HA Dashboard have equal access to all features, areas, devices, and panels. There's no way to restrict what different users can see or control, which is problematic for:
- Multi-user households where some users should only control certain areas
- Shared environments where sensitive controls need restriction
- Businesses using HA where employees need role-based access

### Why is this important now?
As the dashboard grows in functionality and user base, access control becomes critical for:
- Security: Preventing unauthorized control of critical devices
- User experience: Showing users only what's relevant to them
- Compliance: Meeting household/business access policies

## User Stories

### Primary Personas

1. **Administrator** - Manages the HA instance and dashboard, needs to configure who can access what
2. **Regular User** - Family member or employee who should only access permitted resources
3. **Guest User** - Temporary user with minimal access rights

### User Journeys

#### Administrator Setting Up Permissions
1. Admin navigates to Settings → Permissions
2. Views a matrix of users (synced from HA) vs resources
3. Clicks permission buttons to cycle through: Denied → View → Control → Full
4. Changes are saved to Home Assistant automatically
5. Other users immediately see restricted UI based on new permissions

**Acceptance Criteria:**
- [ ] Can view all HA users in permission matrix
- [ ] Can filter by resource type (Areas, Labels, Devices, Panels)
- [ ] Can search for specific resources
- [ ] Permission changes persist across sessions
- [ ] Admin users are clearly marked with badge

#### Regular User Experiencing Restrictions
1. User logs into dashboard
2. Dashboard fetches user's permissions from HA
3. UI automatically hides denied resources
4. View-only resources show data but disable controls
5. Control resources allow operation but not configuration
6. Full access resources have no restrictions

**Acceptance Criteria:**
- [ ] Denied resources are completely hidden from UI
- [ ] View resources show read-only state
- [ ] Control resources allow toggling/operating
- [ ] Full resources show all options including settings
- [ ] No errors shown for permission-restricted actions

### Pain Points Being Addressed
- No current way to restrict user access
- All users see everything, causing clutter
- Security concerns with shared access
- No audit trail of who changed what

## Requirements

### Functional Requirements

#### FR1: User Synchronization
- Fetch users from Home Assistant user registry via WebSocket API
- Display users with avatar (first letter), username, and admin badge
- Auto-refresh user list when Permission Manager is opened
- Handle users being added/removed from HA

#### FR2: Permission Matrix Interface
- **Header Section:**
  - Title: "Permission Manager"
  - Stats display: X USERS, Y RESOURCES, Z RULES
  - Search input for filtering resources

- **Filter Tabs:**
  - All (default)
  - Areas
  - Labels
  - Devices
  - Panels

- **Matrix Tables (one per resource type):**
  - Rows: Users (with avatar and name)
  - Columns: Resources (areas/labels/devices/panels)
  - Cells: Clickable permission buttons

- **Permission Levels (clickable, cycles through):**
  | Level | Color | Meaning |
  |-------|-------|---------|
  | Denied | Red | No access, resource hidden |
  | View | Blue | Read-only, can see but not control |
  | Control | Yellow | Can operate/toggle, no settings |
  | Full | Green | Complete access including settings |

- **Footer:**
  - Legend showing all permission levels
  - "Click to cycle permission level" hint

#### FR3: Permission Storage
- Store permissions in Home Assistant via API
- Use HA's storage mechanism or custom component
- Permissions should persist across HA restarts
- Support import/export of permission configurations

#### FR4: Permission Enforcement (UI-Level)
- On dashboard load, fetch current user's permissions
- Apply restrictions to UI elements:
  - **Denied:** Hide element completely (remove from DOM)
  - **View:** Show element, disable all interactive controls
  - **Control:** Show element, enable controls, hide settings
  - **Full:** Show all features without restriction
- Admin users bypass all restrictions (always Full access)

#### FR5: Resource Discovery
- **Areas:** Fetch from HA area registry
- **Labels:** Fetch from HA label registry
- **Devices:** Fetch from HA device registry
- **Panels:** Derive from dashboard sections (Dashboard, Space, Control, Timeline, Planner, Settings)

### Non-Functional Requirements

#### NFR1: Performance
- Permission check should complete in <50ms
- Matrix should handle 100+ resources smoothly
- Virtual scrolling for large resource lists
- Cache permissions locally after initial fetch

#### NFR2: Security
- Permissions are UI-level only (HA handles actual API security)
- Never expose permission bypass methods to client
- Validate admin status on each session
- Log permission changes for audit trail

#### NFR3: Usability
- Permission buttons must be easily clickable (min 44px touch target)
- Color-blind friendly with text labels on hover
- Keyboard navigation support (Tab + Enter to cycle)
- Responsive design for tablet/mobile admin

#### NFR4: Reliability
- Graceful degradation if HA connection lost
- Show cached permissions when offline
- Queue permission changes if offline, sync when reconnected
- Clear error messages for permission save failures

## Success Criteria

| Metric | Target |
|--------|--------|
| Permission matrix load time | <2 seconds |
| Permission save success rate | >99% |
| UI restriction application time | <100ms |
| Admin user identification accuracy | 100% |
| User satisfaction with permission UI | >4/5 rating |

## Technical Architecture

### Component Structure
```
src/features/settings/permissions/
├── PermissionManager.tsx      # Main container
├── PermissionMatrix.tsx       # Matrix table component
├── PermissionButton.tsx       # Clickable permission cell
├── PermissionFilters.tsx      # Search and filter tabs
├── PermissionStats.tsx        # Header stats display
├── usePermissions.ts          # Permission state hook
├── useHAUsers.ts              # HA user sync hook
└── types.ts                   # TypeScript interfaces
```

### Data Model
```typescript
type PermissionLevel = 'denied' | 'view' | 'control' | 'full';

interface PermissionRule {
  userId: string;
  resourceType: 'area' | 'label' | 'device' | 'panel';
  resourceId: string;
  level: PermissionLevel;
}

interface HAUser {
  id: string;
  name: string;
  is_admin: boolean;
  is_active: boolean;
}

interface PermissionState {
  users: HAUser[];
  rules: PermissionRule[];
  loading: boolean;
  error: string | null;
}
```

### Integration Points
- Home Assistant WebSocket API for user/resource data
- HA storage API for persisting permissions
- SidebarContext for applying UI restrictions
- Existing registry hooks for areas/devices/labels

## Constraints & Assumptions

### Constraints
- Must work with existing Home Assistant authentication
- Cannot modify HA core permission system
- UI-only enforcement (HA API remains accessible)
- Must support HA Permission Manager addon data format

### Assumptions
- Users are authenticated via HA before accessing dashboard
- Home Assistant instance is accessible via WebSocket
- Admin users in HA should have full dashboard access
- Permissions don't need to be time-based or conditional

## Out of Scope

- **Role-based templates** - Pre-defined permission sets (e.g., "Guest", "Family")
- **Time-based permissions** - Permissions that vary by time of day
- **Conditional permissions** - Based on device state or location
- **API-level enforcement** - Blocking actual HA API calls
- **Permission inheritance** - Area permissions cascading to entities
- **Audit logging UI** - Interface to view permission change history
- **Bulk permission operations** - Set same permission for multiple resources at once

## Dependencies

### External Dependencies
- Home Assistant WebSocket API
- HA User Registry
- HA Area/Device/Label Registry
- HA storage or custom component for persistence

### Internal Dependencies
- Existing authentication system (LoginPage)
- SidebarContext for navigation state
- Registry hooks (useRegistry, useAreas, etc.)
- Settings page infrastructure

## Implementation Notes

### Phase 1: Core Permission Matrix
- Build PermissionManager UI component
- Implement user sync from HA
- Create permission matrix with clickable buttons
- Add filter tabs and search

### Phase 2: Storage Integration
- Integrate with HA storage API
- Implement permission persistence
- Add import/export functionality

### Phase 3: UI Enforcement
- Create permission checking utilities
- Update components to respect permissions
- Handle admin bypass logic

### Phase 4: Polish
- Add keyboard navigation
- Implement responsive design
- Performance optimization
- Error handling and edge cases

## Mockup Reference

The UI should closely match the HA Permission Manager addon:
- Screenshot reference: `/tmp/ha-permission-manager.png`
- Key visual elements:
  - Blue header with stats boxes
  - Segmented filter buttons
  - Collapsible section headers with item counts
  - Color-coded permission buttons
  - User avatars with first letter
  - Admin badge indicator
