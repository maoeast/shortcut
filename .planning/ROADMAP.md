# Roadmap: 企业应用启动器 (ShineCanShortcut)

**Created:** 2026-03-01
**Depth:** Standard
**Coverage:** 23/23 v1 requirements mapped ✓

---

## Phases

- [x] **Phase 1: Foundation & Core Launch** - Electron skeleton with secure IPC, basic icon grid, app launching service
- [x] **Phase 2: Configuration & Persistence** - Config repository with atomic writes, password protection, edit mode toggle
- [ ] **Phase 3: Visual Editing** - Drag-drop icon management, property editing, undo/redo, page operations
- [ ] **Phase 4: Multi-Page & Cross-Platform** - Page navigation, icon extraction, Linux support, responsive layouts

---

## Phase Details

### Phase 1: Foundation & Core Launch

**Goal:** Users can click icons to launch applications with secure, responsive infrastructure

**Depends on:** Nothing (first phase)

**Requirements:** 
- LAUNCH-01, LAUNCH-02, LAUNCH-03, LAUNCH-04 (application launching)
- DISP-01, DISP-04, DISP-05 (basic display: icons, title, copyright)
- PLAT-01, PLAT-03 (Windows support + responsive layout)

**Success Criteria** (what must be TRUE):
  1. User can click an icon to launch a local executable (.exe)
  2. User can click an icon to open a webpage (http/https)
  3. User can click an icon to run a system shortcut (.lnk)
  4. User sees friendly error message when target program doesn't exist
  5. User sees icon grid with icon + name for each application
  6. User sees fixed title at top and copyright info at bottom
  7. Application runs on Windows 10/11 at resolutions 1280x720 to 1920x1080

**Plans:** 4 plans

Plans:
- [x] 01-foundation-core-launch-01-PLAN.md — Project scaffold with TypeScript, Webpack, Electron dependencies
- [ ] 01-foundation-core-launch-02-PLAN.md — Electron main process with secure IPC and launch handlers
- [ ] 01-foundation-core-launch-03-PLAN.md — Vue 3 renderer with responsive layout and config loading
- [x] 01-foundation-core-launch-04-PLAN.md — Icon grid components with launch functionality

---

### Phase 2: Configuration & Persistence

**Goal:** Users can trust their configuration is saved securely and protected from unauthorized changes

**Depends on:** Phase 1 (IPC infrastructure)

**Requirements:**
- CONF-01, CONF-02, CONF-03, CONF-04 (configuration storage, password, atomic writes, edit mode)

**Success Criteria** (what must be TRUE):
  1. User's configuration persists after closing and reopening the app
  2. User must enter correct password to modify configuration
  3. User's configuration is not corrupted if app crashes during save
  4. User can switch between view mode (launch only) and edit mode

**Plans:** 4 plans

Plans:
- [x] 02-configuration-persistence-01-PLAN.md — IPC handlers for password verification and atomic config save
- [x] 02-configuration-persistence-02-PLAN.md — EditModeToggle UI component with password dialog
- [x] 02-configuration-persistence-03-PLAN.md — Password setup flow and config save integration
- [x] 02-configuration-persistence-04-PLAN.md — Config file location documentation and save callback

---

### Phase 3: Visual Editing

**Goal:** Users can visually manage their icon layout through drag-drop operations with full undo/redo support

**Depends on:** Phase 2 (configuration system)

**Requirements:**
- EDIT-01, EDIT-02, EDIT-03, EDIT-04, EDIT-05, EDIT-06, EDIT-07 (all edit operations)

**Success Criteria** (what must be TRUE):
  1. User can drag icons to reorder them in edit mode
  2. User can add a new application icon with name, path, and icon image
  3. User can delete an existing icon from the grid
  4. User can modify an icon's name, target path, or icon image
  5. User can add a new page to hold more icons
  6. User can delete an empty page
  7. User can undo and redo recent edit operations

**Plans:** 8 plans

Plans:
- [x] 03-visual-editing-01-PLAN.md — Type definitions and migration utility
- [x] 03-visual-editing-02-PLAN.md — IPC handlers for page operations
- [x] 03-visual-editing-03-PLAN.md — PageNavigation UI component
- [x] 03-visual-editing-04-PLAN.md — Page add/delete integration
- [ ] 03-visual-editing-05-PLAN.md — Drag-drop icon reordering
- [ ] 03-visual-editing-06-PLAN.md — IconEditDialog component
- [ ] 03-visual-editing-07-PLAN.md — Icon CRUD integration
- [ ] 03-visual-editing-08-PLAN.md — Undo/redo system

---

### Phase 4: Multi-Page & Cross-Platform

**Goal:** Users can navigate multiple pages of icons and the application works on Linux with automatic icon extraction

**Depends on:** Phase 3 (visual editing complete)

**Requirements:**
- DISP-02, DISP-03 (8 icons per page, multi-page navigation)
- DISP-06, DISP-07 (icon extraction and manual upload)
- PLAT-02 (Linux support)

**Success Criteria** (what must be TRUE):
  1. User sees navigation controls to browse between pages
  2. Each page displays maximum 8 icons
  3. User can upload a custom icon image for any application
  4. Application automatically extracts icons from executable files
  5. Application runs on Linux (Ubuntu/Debian) with .desktop shortcut support
  6. Layout adapts correctly across supported resolutions on both platforms

**Plans:** TBD (by /gsd-plan-phase)

---

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Core Launch | 4/4 | Complete | 2026-03-01 (All plans) |
| 2. Configuration & Persistence | 4/4 | Complete | 2026-03-02 (All plans) |
| 3. Visual Editing | 4/8 | In Progress | 2026-03-02 (Plans 01-04) |
| 4. Multi-Page & Cross-Platform | 0/6 | Not started | - |

---

## Requirement Coverage Map

| Requirement | Phase | Category |
|-------------|-------|----------|
| LAUNCH-01 | Phase 1 | 应用启动 |
| LAUNCH-02 | Phase 1 | 应用启动 |
| LAUNCH-03 | Phase 1 | 应用启动 |
| LAUNCH-04 | Phase 1 | 应用启动 |
| DISP-01 | Phase 1 | 图标展示 |
| DISP-04 | Phase 1 | 图标展示 |
| DISP-05 | Phase 1 | 图标展示 |
| PLAT-01 | Phase 1 | 跨平台支持 |
| PLAT-03 | Phase 1 | 跨平台支持 |
| CONF-01 | Phase 2 | 配置管理 |
| CONF-02 | Phase 2 | 配置管理 |
| CONF-03 | Phase 2 | 配置管理 |
| CONF-04 | Phase 2 | 配置管理 |
| EDIT-01 | Phase 3 | 可视化编辑 |
| EDIT-02 | Phase 3 | 可视化编辑 |
| EDIT-03 | Phase 3 | 可视化编辑 |
| EDIT-04 | Phase 3 | 可视化编辑 |
| EDIT-05 | Phase 3 | 可视化编辑 |
| EDIT-06 | Phase 3 | 可视化编辑 |
| EDIT-07 | Phase 3 | 可视化编辑 |
| DISP-02 | Phase 4 | 图标展示 |
| DISP-03 | Phase 4 | 图标展示 |
| DISP-06 | Phase 4 | 图标展示 |
| DISP-07 | Phase 4 | 图标展示 |
| PLAT-02 | Phase 4 | 跨平台支持 |

**Coverage Summary:**
- v1 requirements: 23 total
- Mapped to phases: 23 ✓
- Unmapped: 0 ✓

---

## Research Flags

**Phases needing deeper research during planning:**
- **Phase 4:** Icon extraction from Linux .desktop files needs experimentation with parsing libraries
- **Phase 4:** Enterprise update deployment mechanism requires electron-updater configuration research

**Phases with established patterns (standard research ok):**
- **Phase 1:** Electron IPC patterns well-documented
- **Phase 2:** electron-store provides atomic config persistence patterns
- **Phase 3:** Zustand + Immer undo/redo patterns documented

---

*Last updated: 2026-03-01 by gsd-execute-phase 01-foundation-core-launch-04*
