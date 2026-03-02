# Phase 3: Visual Editing - Planning

**Phase:** 03
**Goal:** Users can visually manage their icon layout through drag-drop operations with full undo/redo support

---

## Plan Overview

| Plan | Requirements | Waves | Files |
|------|--------------|-------|-------|
| 01 | EDIT-05, EDIT-06 | 1 | 2 |
| 02 | EDIT-05, EDIT-06 | 2 | 1 |
| 03 | EDIT-05, EDIT-06 | 2 | 1 |
| 04 | EDIT-05, EDIT-06 | 2 | 1 |
| 05 | EDIT-01 | 3 | 4 |
| 06 | EDIT-02, EDIT-03, EDIT-04 | 3 | 3 |
| 07 | EDIT-02, EDIT-03, EDIT-04 | 3 | 2 |
| 08 | EDIT-07 | 4 | 4 |

**Total:** 8 plans, 4 waves, 18 file modifications

---

## Plan 01: Type Definitions and Migration

**Goal:** Define multi-page data structures and migrate existing configs

**Depends on:** Phase 2 complete (config persistence system)

**Requirements:** EDIT-05, EDIT-06

**Waves:** 1

**Files Modified:** 2

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T1.1" wave="1">
    <files>
      - src/types/electron.d.ts
    </files>
    <action>
      Update AppConfig interface to support multi-page structure
      - Change apps: AppItem[] to pages: PageConfig[]
      - Add PageConfig interface with id, name, apps fields
      - Ensure backward-compatible type definitions
    </action>
    <verify>
      - TypeScript compiles without errors
      - PageConfig interface includes id: string, name: string, apps: AppItem[]
    </verify>
    <done>
      - AppConfig uses pages structure
      - Backward-compatible type definitions
    </done>
  </task>
  
  <task id="T1.2" wave="1">
    <files>
      - src/main/config.ts (or equivalent config utility)
    </files>
    <action>
      Create config migration utility
      - Migrate existing single-page configs to multi-page structure
      - Wrap existing apps array as first page with default name
      - Handle missing passwordHash gracefully
    </action>
    <verify>
      - Existing configs load without errors
      - New configs use multi-page structure
    </verify>
    <done>
      - Migration function implemented
      - Tests pass for migration scenarios
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] PageConfig interface defined with id, name, apps fields
- [ ] Existing config files migrate correctly (apps array → first page)
- [ ] New configs use multi-page structure from creation
- [ ] TypeScript compiles without errors

**Artifacts:**
- `src/types/electron.d.ts` - provides: PageConfig interface, min_lines: 50

### Must Haves

1. Backward-compatible config migration (existing users don't lose data)
2. TypeScript type safety maintained

---

## Plan 02: IPC Handlers for Page Operations

**Goal:** Update IPC handlers to support multi-page structure and page navigation

**Depends on:** Plan 01 complete (type definitions)

**Requirements:** EDIT-05, EDIT-06

**Waves:** 2

**Files Modified:** 1

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T2.1" wave="1">
    <files>
      - src/main/ipc-handlers.ts
    </files>
    <action>
      Update IPC handlers for multi-page support
      - Modify getConfig to return pages structure
      - Modify saveConfig to accept pages structure
      - Add getActivePage/setActivePage handlers for navigation state
    </action>
    <verify>
      - IPC handlers accept/return pages structure
      - New page navigation handlers work
    </verify>
    <done>
      - All IPC handlers updated
      - Handler tests pass
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] getConfig returns pages structure
- [ ] saveConfig accepts pages structure
- [ ] getActivePage/setActivePage handlers implemented
- [ ] All existing IPC functionality unchanged

**Artifacts:**
- `src/main/ipc-handlers.ts` - provides: Multi-page IPC handlers, min_lines: 100

### Must Haves

1. Atomic page operations (no partial writes)
2. Backward-compatible IPC API

---

## Plan 03: PageNavigation Component

**Goal:** Create PageNavigation UI component for page display and navigation

**Depends on:** Plan 01 complete (type definitions)

**Requirements:** EDIT-05, EDIT-06

**Waves:** 2

**Files Modified:** 1

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T3.1" wave="1">
    <files>
      - src/renderer/components/PageNavigation.vue (new)
    </files>
    <action>
      Create PageNavigation component
      - Display current page indicator (Page X of Y)
      - Add Add Page button (edit mode only)
      - Add Delete Page button (edit mode, disabled if page has apps)
      - Simple text-based navigation (no tabs yet)
    </action>
    <verify>
      - Component renders page indicator
      - Buttons gated by editMode
    </verify>
    <done>
      - PageNavigation component created
      - Visual tests pass
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] PageNavigation shows correct page count
- [ ] Add Page button visible only in edit mode
- [ ] Delete Page button disabled when page has apps
- [ ] Component integrates with IconGrid via App.vue

**Artifacts:**
- `src/renderer/components/PageNavigation.vue` - provides: Page navigation UI, min_lines: 100

### Must Haves

1. Edit mode gating for all page operations
2. Clear visual feedback for disabled states

---

## Plan 04: Page Add/Delete Integration

**Goal:** Integrate page add/delete operations in App.vue

**Depends on:** Plan 02 complete (IPC handlers), Plan 03 complete (PageNavigation component)

**Requirements:** EDIT-05, EDIT-06

**Waves:** 2

**Files Modified:** 1

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T4.1" wave="2">
    <files>
      - src/renderer/App.vue
    </files>
    <action>
      Update App.vue to integrate page navigation
      - Add currentPage state management
      - Wire PageNavigation to IconGrid
      - Update IconGrid to accept currentPage prop
    </action>
    <verify>
      - currentPage state tracks navigation
      - Components wired together
    </verify>
    <done>
      - App.vue manages page state
      - Navigation flow works
    </done>
  </task>
  
  <task id="T4.2" wave="2">
    <files>
      - src/renderer/App.vue
    </files>
    <action>
      Implement page add operation
      - Create new page with empty apps array
      - Generate unique page ID (UUID or timestamp)
      - Default page name (Page 2, Page 3, etc.)
      - Switch to newly created page
    </action>
    <verify>
      - New page created with unique ID
      - App switches to new page
    </verify>
    <done>
      - Add page function implemented
      - Page persists after save
    </done>
  </task>
  
  <task id="T4.3" wave="2">
    <files>
      - src/renderer/App.vue
    </files>
    <action>
      Implement page delete operation
      - Validate page is empty before deletion
      - Prevent deletion of last remaining page
      - Switch to previous page after deletion
      - Show toast notification on success/error
    </action>
    <verify>
      - Delete blocked if page has apps
      - Delete blocked if only 1 page
    </verify>
    <done>
      - Delete page function implemented
      - Toast notifications show
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] currentPage state tracks navigation
- [ ] Add page creates new empty page and switches to it
- [ ] Delete page button disabled when page has apps
- [ ] Delete page button disabled when only 1 page remains
- [ ] Page add/delete persists after app restart

**Key Links:**
- `App.vue` → `PageConfig` via `src/types/electron.d.ts`
- `App.vue` → `PageNavigation.vue` via component integration

### Must Haves

1. At least one page always exists (cannot delete last page)
2. Edit mode gating for all page operations
3. Page add/delete persists after app restart

---

## Plan 05: Drag-Drop Icon Reordering

**Goal:** Users can drag icons to swap positions in edit mode

**Depends on:** Plan 01 complete (multi-page structure), Phase 2 (edit mode system)

**Requirements:** EDIT-01

**Waves:** 3

**Files Modified:** 4

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T5.1" wave="1">
    <files>
      - src/renderer/components/AppIcon.vue
    </files>
    <action>
      Add grip indicator to AppIcon component
      - Display 3-dot grip icon (top-left or top-center)
      - Visible only in edit mode
      - CSS cursor: grab when draggable
      - Use existing editMode prop
    </action>
    <verify>
      - Grip visible only when editMode=true
      - Cursor changes to grab on hover
    </verify>
    <done>
      - Grip indicator renders
      - Visual tests pass
    </done>
  </task>
  
  <task id="T5.2" wave="1">
    <files>
      - src/renderer/components/IconGrid.vue
    </files>
    <action>
      Implement HTML5 drag-drop handlers in IconGrid
      - dragstart: store dragged icon index
      - dragover: allow drop, prevent default
      - drop: emit swap event with indices
      - dragenter/dragleave: visual feedback
    </action>
    <verify>
      - Drag events fire correctly
      - Drop emits swap event
    </verify>
    <done>
      - Drag-drop handlers implemented
      - Console logs confirm events
    </done>
  </task>
  
  <task id="T5.3" wave="1">
    <files>
      - src/renderer/components/IconGrid.vue
      - src/renderer/components/AppIcon.vue
    </files>
    <action>
      Add swap visual feedback
      - Highlight swap target icon during drag
      - Apply CSS class to drop target
      - Show dragged icon opacity change
      - Cursor feedback (grabbing during drag)
    </action>
    <verify>
      - Drop target highlights
      - Dragged icon shows opacity change
    </verify>
    <done>
      - CSS feedback styles added
      - Visual tests pass
    </done>
  </task>
  
  <task id="T5.4" wave="3">
    <files>
      - src/renderer/App.vue
    </files>
    <action>
      Implement swap logic and persistence
      - Handle swap event in parent component
      - Swap array positions in currentPage.apps
      - Call saveConfig after swap
      - Gate behind editMode check
      - Add to undo stack (for Plan 08)
    </action>
    <verify>
      - Icons swap positions on drop
      - Config saves after swap
    </verify>
    <done>
      - Swap logic implemented
      - Persistence works
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] Grip indicator visible only in edit mode
- [ ] Drag starts on mousedown of grip or icon
- [ ] Drop target highlights during dragover
- [ ] Icons swap positions on drop
- [ ] Config saves after successful swap
- [ ] Edit mode required (drag disabled in view mode)
- [ ] Works across 1280x720 to 1920x1080 resolutions
- [ ] No external drag-drop library dependencies added

**Artifacts:**
- `src/renderer/components/AppIcon.vue` - provides: Grip indicator, min_lines: 150
- `src/renderer/components/IconGrid.vue` - provides: Drag-drop handlers, min_lines: 200

**Key Links:**
- `AppIcon.vue` → `IconGrid.vue` via drag event emission
- `IconGrid.vue` → `App.vue` via swap event handling

### Must Haves

1. Swap-based reordering (iOS home screen style)
2. Clear visual feedback during drag operation
3. Config persists after swap
4. Edit mode gating prevents accidental reordering

---

## Plan 06: IconEditDialog Component

**Goal:** Create dialog component for icon editing with form validation and delete button

**Depends on:** Plan 01 complete (multi-page structure), Phase 2 (password modal pattern)

**Requirements:** EDIT-02, EDIT-03, EDIT-04

**Waves:** 3

**Files Modified:** 3

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T6.1" wave="1">
    <files>
      - src/renderer/components/IconEditDialog.vue (new)
    </files>
    <action>
      Create IconEditDialog component
      - Modal overlay pattern (reuse EditModeToggle structure)
      - 5 fields: Name, Path, Type, Icon, Description
      - Browse button for path selection
      - Icon preview with choose button
      - Cancel/Confirm action buttons
    </action>
    <verify>
      - Modal renders with all fields
      - Overlay pattern matches EditModeToggle
    </verify>
    <done>
      - IconEditDialog component created
      - Visual tests pass
    </done>
  </task>
  
  <task id="T6.2" wave="1">
    <files>
      - src/renderer/components/IconEditDialog.vue
    </files>
    <action>
      Implement form validation
      - Name: non-empty required
      - Path: file path validation for exe/shortcut
      - URL validation for url type
      - Real-time path check via checkPath IPC
      - Show validation errors inline
    </action>
    <verify>
      - Invalid forms show errors
      - Path validation works via IPC
    </verify>
    <done>
      - Validation logic implemented
      - Error display works
    </done>
  </task>
  
  <task id="T6.3" wave="1">
    <files>
      - src/renderer/components/AppIcon.vue
    </files>
    <action>
      Add delete button to AppIcon
      - X button in top-right corner
      - Visible only in edit mode
      - Hover reveal (opacity transition)
      - Red color on hover
      - Confirm dialog before deletion
    </action>
    <verify>
      - Delete button visible in edit mode
      - Hover reveals button
    </verify>
    <done>
      - Delete button renders
      - Confirm dialog wired
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] Dialog opens on double-click empty area (edit mode)
- [ ] Dialog opens on double-click icon (edit mode, pre-filled)
- [ ] Form validation prevents invalid submissions
- [ ] Browse button opens file picker
- [ ] Icon preview shows selected/custom image
- [ ] Delete button visible in edit mode
- [ ] Delete confirmation prevents accidental removal
- [ ] Add creates new icon in current page
- [ ] Edit updates existing icon properties
- [ ] All operations persist after restart

**Artifacts:**
- `src/renderer/components/IconEditDialog.vue` - provides: Add/edit form modal, min_lines: 250
- `src/renderer/components/AppIcon.vue` - provides: Delete button, min_lines: 180

**Key Links:**
- `IconEditDialog.vue` → `App.vue` via v-model and emit events
- `IconGrid.vue` → `IconEditDialog.vue` via double-click trigger

### Must Haves

1. Modal reuses existing password dialog pattern
2. Form validation with real-time path checking
3. Delete confirmation prevents data loss
4. Edit mode gating on all operations
5. Icon upload works for all types (manual for Phase 3)

---

## Plan 07: Icon CRUD Integration

**Goal:** Integrate add/edit/delete operations with IconGrid and App.vue

**Depends on:** Plan 01 complete (multi-page structure), Plan 06 complete (IconEditDialog component)

**Requirements:** EDIT-02, EDIT-03, EDIT-04

**Waves:** 3

**Files Modified:** 2

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T7.1" wave="3">
    <files>
      - src/renderer/App.vue
      - src/renderer/components/IconGrid.vue
    </files>
    <action>
      Implement add icon operation
      - Double-click empty grid area triggers dialog
      - Or "+" button in edit mode
      - Create new AppItem with unique ID
      - Append to currentPage.apps array
      - Save config after successful add
    </action>
    <verify>
      - Dialog opens on double-click
      - New icon appears in grid
    </verify>
    <done>
      - Add operation implemented
      - Icon persists after save
    </done>
  </task>
  
  <task id="T7.2" wave="3">
    <files>
      - src/renderer/App.vue
      - src/renderer/components/IconEditDialog.vue
    </files>
    <action>
      Implement edit and delete operations
      - Edit: double-click existing icon (edit mode) opens dialog pre-filled
      - Delete: click X button removes from array
      - Both operations call saveConfig
      - Both gated by editMode
      - Add to undo stack (delete only for Plan 08)
    </action>
    <verify>
      - Edit opens dialog with values
      - Delete removes icon from grid
    </verify>
    <done>
      - Edit/delete operations work
      - Persistence confirmed
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] Dialog opens on double-click empty area (edit mode)
- [ ] Dialog opens on double-click icon (edit mode, pre-filled)
- [ ] New icon appears in grid after add
- [ ] Edit opens dialog with values pre-filled
- [ ] Delete removes icon from grid
- [ ] All operations persist after restart

**Artifacts:**
- `src/renderer/App.vue` - provides: CRUD integration, min_lines: 300
- `src/renderer/components/IconGrid.vue` - provides: Double-click trigger, min_lines: 220

**Key Links:**
- `IconGrid.vue` → `IconEditDialog.vue` via double-click trigger
- `App.vue` → `saveConfig` via IPC integration

### Must Haves

1. Double-click triggers dialog (empty area for add, icon for edit)
2. Edit mode gating on all operations
3. saveConfig integration for persistence
4. Add to undo stack for Plan 08

---

## Plan 08: Undo/Redo System

**Goal:** Users can undo and redo recent edit operations

**Depends on:** Plan 05 complete (drag-drop), Plan 07 complete (delete operation)

**Requirements:** EDIT-07

**Waves:** 4

**Files Modified:** 4

**Autonomous:** true

### Tasks

```xml
<tasks>
  <task id="T8.1" wave="3">
    <files>
      - src/renderer/composables/useUndoRedo.ts (new)
    </files>
    <action>
      Create useUndoRedo composable
      - Manage undo stack (max 10 operations)
      - Track operation type (move/delete)
      - Store before/after state for each operation
      - Expose push, undo, redo, canUndo, canRedo
    </action>
    <verify>
      - Composable exports correct API
      - Stack limits to 10 operations
    </verify>
    <done>
      - useUndoRedo composable implemented
      - Unit tests pass
    </done>
  </task>
  
  <task id="T8.2" wave="3">
    <files>
      - src/renderer/App.vue
    </files>
    <action>
      Integrate undo tracking into edit operations
      - Push to stack after successful move
      - Push to stack after successful delete
      - Store operation metadata (type, data, timestamp)
      - Clear stack on edit mode exit
    </action>
    <verify>
      - Operations push to stack
      - Stack clears on edit mode exit
    </verify>
    <done>
      - Move/delete tracked in stack
      - Integration complete
    </done>
  </task>
  
  <task id="T8.3" wave="3">
    <files>
      - src/renderer/App.vue
    </files>
    <action>
      Implement keyboard shortcuts
      - Ctrl+Z: undo
      - Ctrl+Y: redo
      - Prevent default when edit mode active
      - Check canUndo/canRedo before executing
    </action>
    <verify>
      - Keyboard shortcuts trigger undo/redo
      - Shortcuts disabled outside edit mode
    </verify>
    <done>
      - Keyboard handlers wired
      - Shortcuts tested
    </done>
  </task>
  
  <task id="T8.4" wave="4">
    <files>
      - src/renderer/components/Toast.vue (new)
    </files>
    <action>
      Create Toast notification component
      - Non-blocking feedback
      - Auto-dismiss after 2-3 seconds
      - Show what was undone/redone
      - Position bottom-center
      - Trigger after undo/redo execution
    </action>
    <verify>
      - Toast renders with message
      - Auto-dismiss works
    </verify>
    <done>
      - Toast component created
      - Wired to undo/redo actions
    </done>
  </task>
</tasks>
```

### Verification Criteria

- [ ] Undo reverses last move operation
- [ ] Undo reverses last delete operation (restores icon)
- [ ] Redo re-applies undone operation
- [ ] Keyboard shortcuts work in edit mode
- [ ] Toast shows "Undid move" or "Undid delete"
- [ ] Stack clears when edit mode exits
- [ ] Stack limited to 10 operations (oldest dropped)
- [ ] Undo/redo disabled when stack empty/full

**Artifacts:**
- `src/renderer/composables/useUndoRedo.ts` - provides: Undo/redo state management, min_lines: 120
- `src/renderer/components/Toast.vue` - provides: Notification component, min_lines: 80

**Key Links:**
- `App.vue` → `useUndoRedo.ts` via composable import
- `useUndoRedo.ts` → `Toast.vue` via emit events

### Must Haves

1. In-memory storage only (cleared on restart/edit mode exit)
2. Maximum 10 operations tracked
3. Both keyboard shortcuts and programmatic triggers
4. Clear user feedback via toast notifications
5. Move and delete operations tracked

---

## Wave Assignments Summary

| Wave | Plans | Parallel Execution |
|------|-------|-------------------|
| 1 | Plan 01 (all tasks) | Sequential - type definitions and migration |
| 2 | Plan 02 (all tasks), Plan 03 (all tasks), Plan 04 (T4.1) | Parallel - IPC handlers and UI components |
| 2 | Plan 04 (T4.2-T4.3) | Sequential - depends on Plan 02+03 |
| 3 | Plan 05 (T5.1-T5.3), Plan 06 (T6.1-T6.3) | Parallel - drag-drop and dialog components |
| 3 | Plan 05 (T5.4), Plan 07 (T7.1-T7.2) | Parallel - integration |
| 4 | Plan 08 (T8.1-T8.3) | Sequential - undo/redo logic |
| 4 | Plan 08 (T8.4) | Sequential - toast component |

**Execution Order:**
1. Plan 01 (Wave 1) - Foundation: types and migration
2. Plan 02 + Plan 03 (Wave 2, parallel) - IPC handlers and PageNavigation component
3. Plan 04 (Wave 2) - Page integration in App.vue
4. Plan 05 + Plan 06 (Wave 3, parallel) - Drag-drop and dialog components
5. Plan 07 (Wave 3) - Icon CRUD integration
6. Plan 08 (Wave 4) - Undo/redo polish

---

## Requirements Coverage

| Requirement | Plan | Status |
|-------------|------|--------|
| EDIT-01 (drag-drop reorder) | Plan 05 | Covered |
| EDIT-02 (add icon) | Plan 07 | Covered |
| EDIT-03 (delete icon) | Plan 07 | Covered |
| EDIT-04 (modify icon) | Plan 07 | Covered |
| EDIT-05 (add page) | Plan 01, Plan 02, Plan 04 | Covered |
| EDIT-06 (delete empty page) | Plan 01, Plan 02, Plan 04 | Covered |
| EDIT-07 (undo/redo) | Plan 08 | Covered |

**All Phase 3 requirements mapped: 7/7 ✓**

---

## Deferred to Phase 4

- Multi-page navigation UI (tabs, breadcrumbs)
- Icon extraction from .exe files (Windows)
- Icon extraction from .desktop files (Linux)
- Touch/trackpad long-press drag support
- Responsive layout optimizations
- Undo for modify operations

---

*Phase 3 Planning complete: 2026-03-02*
*Ready for execution*
