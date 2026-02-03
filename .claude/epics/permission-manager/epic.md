---
name: permission-manager
status: backlog
created: 2026-01-19T09:35:00Z
progress: 0%
prd: .claude/prds/permission-manager.md
github: [Will be updated when synced to GitHub]
---

# Epic: Permission Manager

## Overview

Implement a Permission Manager feature that allows administrators to control user access to Areas, Labels, Devices, and Panels through a matrix interface. The system syncs users from Home Assistant, stores permissions via HA WebSocket API, and enforces access at the UI level.

## Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State Management | Zustand store | Consistent with existing stores (registryStore), enables global permission access |
| User Data Source | HA WebSocket API | Direct integration with `config/auth/list` command |
| Permission Storage | HA WebSocket `config/config_entries` or localStorage fallback | Persist in HA when possible, fallback for reliability |
| UI Enforcement | React Context + HOC | Wrap components with permission checks, minimal code changes |
| Matrix Rendering | Virtual scrolling disabled initially | Start simple, optimize if needed for 100+ resources |

## Technical Approach

### Frontend Components

Leverage existing patterns from the codebase:

```
src/features/settings/permissions/
├── index.ts                   # Exports
├── PermissionManager.tsx      # Main container with header, filters, matrix
├── PermissionMatrix.tsx       # Table component for user×resource grid
├── PermissionButton.tsx       # Clickable cell (cycles: denied→view→control→full)
└── types.ts                   # TypeScript interfaces
```

**Reuse existing components:**
- `Tabs` component for filter tabs (Areas, Labels, Devices, Panels)
- `Card` component for section wrappers
- Existing search input patterns from filtering components

### State Management

```typescript
// src/stores/permissionStore.ts
interface PermissionStore {
  users: HAUser[];
  rules: Map<string, PermissionLevel>; // key: `${userId}:${resourceType}:${resourceId}`
  loading: boolean;

  // Actions
  fetchUsers: (connection: Connection) => Promise<void>;
  fetchRules: (connection: Connection) => Promise<void>;
  setPermission: (userId: string, resourceType: string, resourceId: string, level: PermissionLevel) => void;
  saveRules: (connection: Connection) => Promise<void>;

  // Selectors
  getPermission: (userId: string, resourceType: string, resourceId: string) => PermissionLevel;
  canAccess: (resourceType: string, resourceId: string) => boolean; // For current user
}
```

### Integration Points

1. **HA WebSocket Commands:**
   - `config/auth/list` - Fetch users
   - Custom storage via `config/config_entries` or browser localStorage

2. **Existing Hooks to Extend:**
   - `useHomeAssistant` - Access connection for API calls
   - `useRegistry` - Get areas, devices, labels data
   - `useSidebar` - Apply panel-level restrictions

### Permission Enforcement Strategy

Create a simple hook for components to check permissions:

```typescript
// Usage in any component:
const { canView, canControl, hasFull } = usePermission('area', areaId);

if (!canView) return null; // Hidden
if (!canControl) return <ReadOnlyView data={data} />;
return <FullControlView data={data} />;
```

## Implementation Strategy

**Simplified 6-task approach:**

1. **Task 1: Types & Store Setup** - Create permission types and Zustand store
2. **Task 2: HA Users Integration** - Fetch users from HA, display in matrix
3. **Task 3: Permission Matrix UI** - Build the main UI with filters and grid
4. **Task 4: Permission Storage** - Save/load rules via HA or localStorage
5. **Task 5: Settings Integration** - Add "Permissions" section to Settings
6. **Task 6: UI Enforcement** - Create usePermission hook and apply to key components

## Task Breakdown Preview

- [ ] Task 1: Create permission types, Zustand store with actions/selectors
- [ ] Task 2: Implement HA user fetching via WebSocket API
- [ ] Task 3: Build PermissionManager UI (header, filters, matrix, buttons)
- [ ] Task 4: Implement permission persistence (HA storage or localStorage)
- [ ] Task 5: Add Permissions section to Settings page navigation
- [ ] Task 6: Create usePermission hook and apply enforcement to components

## Dependencies

### External
- Home Assistant WebSocket API (already integrated)
- HA User Registry access

### Internal (Already Exists)
- `useHomeAssistant` hook for connection
- `registryStore` for areas/devices/labels
- `Tabs` component for filter UI
- Settings page infrastructure

## Success Criteria (Technical)

| Criteria | Measurement |
|----------|-------------|
| Matrix loads with users and resources | Manual test |
| Permission button cycles through 4 levels | Click test |
| Permissions persist after page reload | Refresh test |
| Admin users see full access regardless | Login as admin test |
| Denied resources hidden from non-admin | Login as regular user test |
| No TypeScript errors | `npm run build` passes |

## Estimated Effort

| Task | Complexity | Estimate |
|------|------------|----------|
| Types & Store | Low | Small |
| HA Users | Medium | Medium |
| Matrix UI | High | Large |
| Storage | Medium | Medium |
| Settings Integration | Low | Small |
| UI Enforcement | Medium | Medium |

**Critical Path:** Tasks 1 → 2 → 3 → 5 (can demo matrix)
**Parallel Work:** Task 4 and Task 6 can be done after Task 3

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| HA user API changes | Use try-catch, fallback to mock data for testing |
| Large resource lists slow UI | Implement virtualization in Task 3 if needed |
| Storage API unavailable | localStorage fallback already planned |
| Permission bypass via browser DevTools | Documented as UI-only, HA handles real security |

## Tasks Created

- [ ] 001.md - Permission Types and Zustand Store (parallel: true)
- [ ] 002.md - HA Users Integration (parallel: false, depends: 001)
- [ ] 003.md - Permission Matrix UI (parallel: false, depends: 001, 002)
- [ ] 004.md - Permission Storage (parallel: true, depends: 001)
- [ ] 005.md - Settings Integration (parallel: false, depends: 003)
- [ ] 006.md - UI Permission Enforcement (parallel: true, depends: 001, 004)

**Total tasks:** 6
**Parallel tasks:** 3 (001, 004, 006)
**Sequential tasks:** 3 (002, 003, 005)
**Estimated total effort:** 19-26 hours

### Dependency Graph

```
001 (Types & Store)
 ├── 002 (HA Users) → 003 (Matrix UI) → 005 (Settings)
 ├── 004 (Storage)
 └── 006 (UI Enforcement) ← 004
```
