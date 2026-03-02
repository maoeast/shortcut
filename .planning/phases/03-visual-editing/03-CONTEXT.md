# Phase 3: Visual Editing - Context

**Gathered:** 2026-03-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can visually manage their icon layout through drag-drop operations with full undo/redo support. This includes reordering icons, adding new icons, deleting icons, and modifying icon properties. Page operations (add/delete pages) are included. Multi-page navigation and cross-platform Linux support belong to Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Add/Edit Icon Dialog
- **Trigger:** Double-click empty grid area to open add dialog
- **Fields:** 5 fields — Name, Path (with Browse button), Type selector (exe/url/shortcut), Icon (with Choose button), Description tooltip
- **Icon selection:** Auto-extract from .exe files with option to upload custom image
- **Dialog style:** Modal overlay (like EditModeToggle password dialog) — blocks interaction, focused

### Drag-Drop Interaction
- **Drag behavior:** Swap positions with target icon (like iOS home screen) — simple, predictable
- **Drop feedback:** Highlighted drop zone shows where icon will land — clear visual cue
- **Multi-select:** Single icon drag only — simpler, matches current single-select pattern
- **Touch/trackpad:** Long-press to initiate drag — mobile/trackpad friendly

### Undo/Redo Behavior
- **Undo scope:** Move and delete operations only — most critical reversible changes
- **Undo depth:** Last 10 operations — reasonable history without memory overhead
- **Undo trigger:** Both keyboard shortcuts (Ctrl+Z / Ctrl+Y) and toolbar buttons — discoverable and efficient
- **Undo feedback:** Toast notification showing what was undone — clear confirmation

### Visual Feedback in Edit Mode
- **Delete action:** X button appears on hover during edit mode — clear, standard pattern
- **Draggable indicator:** Visual grip indicator on icons — explicit cue that icons are draggable
- **Edit mode state:** Ambient background color change for grid — subtle but noticeable
- **Selected state:** Focus effect — dim other icons, highlight the selected one

### Claude's Discretion
- Specific drag-and-drop library choice
- Toast notification design and animation
- Exact color values for ambient background change
- Grip indicator icon design
- Dialog form layout and spacing

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- **IconGrid.vue:** CSS Grid layout with auto-fill minmax pattern — can extend with drag-drop
- **AppIcon.vue:** Individual icon component with hover states — add grip indicator and delete button
- **EditModeToggle.vue:** Modal overlay pattern for password dialog — reuse for add/edit dialog
- **Password modal structure:** Can copy dialog structure (overlay, content box, actions)

### Established Patterns
- **Modal overlay pattern:** EditModeToggle uses `modal-overlay` + `modal-content` with z-index 9999
- **CSS Grid responsive:** `repeat(auto-fill, minmax(120px, 1fr))` with breakpoints at 1280px
- **Icon sizing:** 96x96 icons with 32px gap, break-word names at 120px max-width
- **Vue 3 Composition API:** `<script setup lang="ts">` throughout
- **TypeScript types:** `AppItem` interface in types/electron.d.ts defines icon structure

### Integration Points
- **IPC handlers needed:** `saveConfig` for persisting changes, `checkPathExists` for validation
- **Config structure:** Icon array order determines grid position — index = position
- **Event flow:** IconGrid emits `launch` events — will need `edit`, `delete`, `move` events
- **Password verification:** EditModeToggle emits `update:edit-mode` — gate all edit operations behind editMode state

</code_context>

<specifics>
## Specific Ideas

- "Like iOS home screen" — swap positions, not push-to-insert
- Modal should feel like the existing password dialog in EditModeToggle
- Auto-extract icon from .exe is important — users shouldn't need to find icon images manually

</specifics>

<deferred>
## Deferred Ideas

- Multi-page navigation — Phase 4
- Linux icon extraction — Phase 4
- Responsive layout optimizations for different screen sizes — Phase 4
- Icon import/export functionality — future phase

</deferred>

---

*Phase: 03-visual-editing*
*Context gathered: 2026-03-02*
