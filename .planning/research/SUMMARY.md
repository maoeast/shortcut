# Project Research Summary

**Project:** ShineCanShortcut
**Domain:** Electron Desktop Application Launcher (企业应用启动器)
**Researched:** 2026-03-01
**Confidence:** HIGH

## Executive Summary

This is an enterprise desktop application launcher built with Electron, designed to provide a customizable icon grid for launching business applications across Windows and Linux platforms. Experts build this type of product using a multi-process architecture with strict IPC boundaries, centralized state management, and atomic file operations for configuration persistence.

The recommended approach uses Electron 40.x with React 19, TypeScript 5.7, and Vite 6 for rapid development with type safety. Configuration is managed via electron-store with schema validation, state via Zustand with Immer for undo/redo, and icon drag-drop via @dnd-kit. Security is foundational: context isolation enabled, nodeIntegration disabled, all IPC arguments validated, and paths canonicalized before execution.

Key risks include configuration file corruption from concurrent writes (mitigated via atomic writes with fs.rename), insecure IPC communication (mitigated via strict contextBridge API exposure), and unsafe native module execution (mitigated via path allowlists and spawn with shell:false). Cross-platform path handling and icon extraction from platform-specific shortcut formats (.lnk vs .desktop) require careful implementation and testing on both target platforms.

## Key Findings

### Recommended Stack

**Core technologies:**
- **Electron 40.x** — Desktop app framework — Latest stable LTS with Chromium 144 + Node.js 24, bi-weekly security updates
- **TypeScript 5.7** — Type safety — Essential for catching IPC type errors at compile time
- **React 19** — UI framework — Component-based architecture ideal for icon grid and multi-page layouts
- **Vite 6** — Build tool — 10-100x faster HMR than Webpack, official Electron plugin available

**Supporting libraries:**
- **electron-store 11.x** — Config persistence with atomic writes, schema validation, encryption support
- **Zustand 5.x + Immer 10.x** — Minimalist state with immutable updates for undo/redo
- **@dnd-kit/core 6.x** — Modern, accessible drag-drop for visual icon reordering
- **Sharp 0.34.x** — Image processing for extracting icons from executables
- **Zod 3.24.x** — Runtime schema validation for config data

**Security configuration (mandatory):**
```javascript
webPreferences: {
  nodeIntegration: false,
  contextIsolation: true,
  preload: path.join(__dirname, 'preload.js'),
  sandbox: true
}
```

### Expected Features

**Must have (table stakes):**
- 点击图标启动程序 — Core value proposition, users expect to launch apps by clicking
- 图标网格展示 — Visual launcher standard layout
- 多页浏览 — Enterprise apps typically exceed single-page capacity
- 配置持久化 — Users expect configuration to persist after saving
- 权限控制 — Enterprise requirement to prevent unauthorized modifications
- 错误处理 — Friendly error messages when launch fails

**Should have (competitive differentiators):**
- 可视化编辑模式 — Drag-drop icon management lowers configuration barrier
- 图标自动提取 — Auto-extract icons from .exe/.lnk files improves UX
- 撤销重做 — Undo/redo for edit operations builds user confidence
- 搜索功能 — Quick locate when app count exceeds 20

**Defer (v2+):**
- 品牌定制 — Enterprise logo/theme customization after core validated
- 批量导入导出 — Admin advanced feature for bulk operations
- 应用状态指示 — Process monitoring adds complexity, validate core first
- 云端实时同步 — Increases architecture complexity significantly

### Architecture Approach

The application follows Electron's multi-process architecture with strict separation: Main process handles Node.js APIs (file system, process execution), Renderer process runs React UI, and Preload script provides secure IPC bridge via contextBridge. State management uses Zustand with slices mirroring domain concerns (icons, pages, config, undoRedo).

**Major components:**
1. **Main Process Services** — AppLauncher (execute programs), ConfigManager (CRUD + validation), IconExtractor (cache-based extraction), PasswordManager (argon2 hashing)
2. **Renderer Components** — IconGrid (display), IconItem (individual), EditPanel (drag-drop), SettingsPanel (configuration)
3. **IPC Communication Layer** — Typed channels with request/response protocol, all arguments validated server-side
4. **Persistence Layer** — Config stored as JSON with atomic writes, icons cached separately in content-addressable directory

### Critical Pitfalls

1. **Unsafe Native Module Execution** — Validate all paths against allowlist, use `spawn()` with `shell: false`, canonicalize paths to prevent traversal attacks. Address in Phase 1.

2. **Blocking Main Process with Sync I/O** — Use `fs.promises` for all file operations, move icon extraction to worker threads, show loading states. Address in Phase 1.

3. **Insecure IPC Communication** — Expose only necessary APIs via contextBridge, validate ALL IPC arguments, use opaque IDs instead of raw paths. Address in Phase 1.

4. **Configuration File Corruption** — Atomic writes via write-to-temp-then-rename pattern, serialize writes via queue, maintain backup of previous version. Address in Phase 2.

5. **Password Stored in Plaintext** — Use argon2 with random salt, store salt+hash separately, implement rate limiting. Never use plain comparison. Address in Phase 2.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation & Core Launch
**Rationale:** Security and performance patterns must be foundational; cannot retrofit IPC security or async I/O after the fact.
**Delivers:** Electron skeleton, IPC infrastructure, basic icon grid with static data, app launching service
**Addresses:** 点击图标启动程序，图标网格展示，应用名称显示，错误处理
**Avoids:** Unsafe native execution, blocking main process, insecure IPC, missing single-instance lock

### Phase 2: Configuration & Persistence
**Rationale:** Config system builds on IPC foundation; atomic writes and password security require careful implementation before features depend on them.
**Delivers:** Config repository with schema validation, atomic save/load, password protection, icon cache system
**Addresses:** 配置持久化，权限控制
**Avoids:** Config file corruption, password plaintext storage, icon cache performance degradation
**Uses:** electron-store with encryption, argon2 for hashing, fs.promises for async I/O

### Phase 3: Edit Mode & Multi-Page
**Rationale:** Edit operations require stable config system; undo/redo depends on all edit actions being implemented first.
**Delivers:** Edit mode toggle, drag-drop reordering, property editing, undo/redo history, page navigation
**Addresses:** 多页浏览，可视化编辑模式，撤销重做
**Avoids:** Undo/redo state complexity, tightly coupled edit operations
**Implements:** Zustand store with undoRedo slice, @dnd-kit for drag-drop, command pattern for inverse operations

### Phase 4: Polish & Cross-Platform
**Rationale:** Platform-specific features (icon extraction, .desktop parsing) can be added once core works; update mechanism planned from start but implemented last.
**Delivers:** Icon extraction from executables, Linux .desktop support, settings panel, auto-update integration
**Addresses:** 图标自动提取，分类/分组，搜索功能
**Avoids:** Cross-platform path assumptions, missing update mechanism
**Uses:** Sharp for image processing, platform detection for shortcut formats, electron-updater for deployment

### Phase Ordering Rationale

- **Security first:** IPC infrastructure and async I/O patterns (Phase 1) cannot be added after insecure patterns are established
- **Config before features:** Edit mode (Phase 3) requires working persistence (Phase 2) to be useful
- **Undo/redo last among features:** Requires all edit actions implemented to track history correctly
- **Cross-platform polish:** Core works on one platform first, then extend to second platform with appropriate shortcuts

### Research Flags

**Phases likely needing deeper research during planning:**
- **Phase 4:** Icon extraction from Linux .desktop files has sparse documentation; may need experimentation with freedesktop.org parser libraries
- **Phase 4:** Enterprise deployment update mechanism requires research into electron-updater configuration for private endpoints

**Phases with standard patterns (skip research-phase):**
- **Phase 1:** Electron IPC patterns are well-documented with official examples
- **Phase 2:** electron-store provides established patterns for atomic config persistence
- **Phase 3:** Zustand + Immer undo/redo patterns documented in community examples

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified against Electron releases (v40.6.1), package peer dependencies checked via Context7 |
| Features | HIGH | Based on competitor analysis (Start Menu, Rainmeter, enterprise launchers) and established UX patterns |
| Architecture | HIGH | Follows Electron official documentation security best practices, Zustand/dnd-kit have mature docs |
| Pitfalls | HIGH | Sourced from Electron security docs, community post-mortems, and enterprise deployment case studies |

**Overall confidence:** HIGH

### Gaps to Address

- **Icon extraction on Linux:** Research has identified .desktop file parsing as requirement, but specific library recommendations (beyond "parse INI format") need validation during implementation
- **Enterprise update deployment:** electron-updater supports private endpoints, but specific configuration for enterprise IT (silent updates, group policy) needs documentation review during Phase 4 planning
- **Argon2 integration:** Password hashing library identified but Electron-specific integration (native module compatibility with Electron 40.x) needs verification

## Sources

### Primary (HIGH confidence)
- **Electron Docs (https://electronjs.org/docs/latest/)** — Verified API patterns, security best practices, IPC architecture
- **Electron Releases (https://github.com/electron/electron/releases)** — Current stable version v40.6.1 as of Feb 2026
- **electron-store (https://github.com/sindresorhus/electron-store)** — Config persistence with schema validation, atomic writes
- **Zustand (https://zustand-demo.pmnd.rs)** — State management patterns, undo/redo examples
- **@dnd-kit (https://dndkit.com)** — Drag-drop library documentation

### Secondary (MEDIUM confidence)
- **Electron Forge (https://electronforge.io/)** — Build and distribution tooling
- **Sharp (https://sharp.pixelplumbing.com/)** — Image processing for icon extraction
- **Microsoft Windows Start Menu feature analysis** — Competitor feature baseline
- **Rainmeter desktop customization study** — Alternative customization approach

### Tertiary (LOW confidence)
- **Enterprise launcher product调研 (Workfront, Smartsheet)** — Feature prioritization input, needs validation with actual users
- **开源启动器项目 (uTools, Wox, Flow Launcher)** — Architecture inspiration, may not apply to enterprise context

---
*Research completed: 2026-03-01*
*Ready for roadmap: yes*
