# Architecture Research

**Domain:** Electron Desktop Application Launcher (企业应用启动器)
**Researched:** 2026-03-01
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer (Renderer)             │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Home View  │  │  Edit Mode  │  │  Settings   │         │
│  │  (Grid)     │  │  (Drag &    │  │  Panel      │         │
│  │             │  │   Drop)     │  │             │         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
│         │                │                │                 │
├─────────┴────────────────┴────────────────┴─────────────────┤
│                    State Management Layer                    │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Central Store (Zustand/Redux)           │    │
│  │   - icons/pages state  - edit mode state            │    │
│  │   - undo/redo stack    - configuration state        │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                    IPC Communication Layer                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              IPC Handlers (Renderer ↔ Main)          │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                    Application Layer (Main Process)          │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  App     │  │  File    │  │  Config  │  │  Icon    │    │
│  │  Launcher│  │  System  │  │  Manager │  │  Extractor│   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       │             │             │             │           │
├───────┴─────────────┴─────────────┴─────────────┴───────────┤
│                    Persistence Layer                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │  Config  │  │  Icon    │  │  User    │                  │
│  │  Store   │  │  Cache   │  │  Data    │                  │
│  │  (JSON)  │  │  (PNG)   │  │  Dir     │                  │
│  └──────────┘  └──────────┘  └──────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Home View** | Display icon grid, handle clicks, page navigation | React components with CSS Grid |
| **Edit Mode Panel** | Drag & drop management, property editing | React DnD or dnd-kit library |
| **Settings Panel** | Brand customization, password configuration | React forms with validation |
| **Central Store** | Single source of truth for app state | Zustand (recommended) or Redux Toolkit |
| **IPC Handlers** | Secure renderer↔main communication | Electron ipcMain/ipcRenderer |
| **App Launcher** | Execute programs, open URLs | Node.js child_process, shell.openExternal |
| **File System** | Read/write config files, icon storage | Node.js fs/promises with JSON |
| **Config Manager** | Validate, migrate, protect config data | JSON schema validation |
| **Icon Extractor** | Extract icons from .exe, .lnk files | Node.js native bindings or cached thumbnails |
| **Config Store** | Persistent JSON configuration | ~/.appname/config.json |
| **Icon Cache** | Store extracted/uploaded icons | ~/.appname/icons/ directory |

## Recommended Project Structure

```
src/
├── main/                   # Main process code (Node.js)
│   ├── index.ts            # Electron app entry point
│   ├── ipc/                # IPC handlers
│   │   ├── handlers.ts     # Register all IPC handlers
│   │   ├── channels.ts     # IPC channel definitions
│   │   └── protocol.ts     # Request/response types
│   ├── services/           # Business logic services
│   │   ├── appLauncher.ts  # Launch executables, URLs
│   │   ├── configManager.ts # Config CRUD, validation
│   │   ├── iconExtractor.ts # Extract icons from files
│   │   └── passwordManager.ts # Simple password verification
│   └── utils/              # Main process utilities
│       ├── paths.ts        # App directories, file paths
│       └── validators.ts   # Path, URL validation
│
├── renderer/               # Renderer process (React + TypeScript)
│   ├── index.tsx           # React app entry
│   ├── App.tsx             # Root component
│   ├── components/         # Reusable UI components
│   │   ├── IconGrid/       # Grid display component
│   │   ├── IconItem/       # Individual icon component
│   │   ├── EditPanel/      # Edit mode UI
│   │   ├── SettingsPanel/  # Configuration UI
│   │   └── common/         # Buttons, inputs, modals
│   ├── pages/              # Page-level components
│   │   ├── HomePage.tsx    # Main launcher view
│   │   └── EditPage.tsx    # Edit mode view
│   ├── store/              # State management
│   │   ├── index.ts        # Store configuration
│   │   ├── slices/         # State slices
│   │   │   ├── iconsSlice.ts
│   │   │   ├── pagesSlice.ts
│   │   │   ├── configSlice.ts
│   │   │   └── undoRedoSlice.ts
│   │   └── hooks.ts        # Typed hooks (useAppSelector, etc.)
│   ├── hooks/              # Custom React hooks
│   │   ├── useDragDrop.ts  # Drag & drop logic
│   │   ├── useUndoRedo.ts  # Undo/redo logic
│   │   └── useIPC.ts       # IPC communication wrapper
│   ├── styles/             # Global styles, theme
│   │   ├── globals.css     # Base styles
│   │   └── theme.ts        # Theme colors, tokens
│   └── utils/              # Renderer utilities
│       └── formatters.ts   # Name, path formatting
│
├── shared/                 # Shared between main & renderer
│   ├── types.ts            # TypeScript type definitions
│   ├── constants.ts        # App constants
│   └── schema.ts           # Config JSON schema
│
└── preload/                # Preload script (security bridge)
    └── index.ts            # contextBridge API exposure
```

### Structure Rationale

- **main/:** Electron main process owns Node.js APIs (file system, process execution). Separating services keeps business logic testable and organized by capability.
- **renderer/:** React UI follows feature-based organization (components for reuse, pages for routes). Store slices mirror requirements (icons, pages, config, undo/redo).
- **shared/:** Types and schema shared across processes ensure type safety in IPC communication.
- **preload/:** Security-critical bridge that exposes only necessary APIs to renderer via contextBridge.

## Architectural Patterns

### Pattern 1: IPC Request-Response Pattern

**What:** Structured communication between renderer and main process using typed channels.

**When to use:** All cross-process communication (file access, app launching, config operations).

**Trade-offs:** 
- Pros: Clear boundaries, testable, type-safe
- Cons: Requires serialization, adds slight latency

**Example:**
```typescript
// shared/types.ts
interface LaunchAppRequest { path: string; args?: string[] }
interface LaunchAppResponse { success: boolean; error?: string }

// renderer/hooks/useIPC.ts
export function useAppLauncher() {
  const launchApp = async (path: string) => {
    return window.electronAPI.launchApp({ path }) as Promise<LaunchAppResponse>
  }
  return { launchApp }
}

// main/services/appLauncher.ts
export async function launchApp(request: LaunchAppRequest): Promise<LaunchAppResponse> {
  try {
    await shell.openPath(request.path)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}
```

### Pattern 2: Centralized State with Undo/Redo

**What:** Single source of truth with action history for undoable operations.

**When to use:** Edit mode operations (move icon, update property, add/delete page).

**Trade-offs:**
- Pros: Consistent state, easy undo/redo, debuggable
- Cons: More boilerplate, need to track which actions are undoable

**Example:**
```typescript
// store/slices/undoRedoSlice.ts
interface UndoRedoState {
  past: IconState[]
  present: IconState
  future: IconState[]
}

export const undo = () => (dispatch, getState) => {
  const { past, present, future } = getState().undoRedo
  if (past.length === 0) return
  const previous = past[past.length - 1]
  const newPast = past.slice(0, past.length - 1)
  dispatch(setPresent(previous))
  dispatch(setPast(newPast))
  dispatch(setFuture([present, ...future]))
}
```

### Pattern 3: Repository Pattern for Config

**What:** Abstract config storage behind a repository interface.

**When to use:** All config read/write operations.

**Trade-offs:**
- Pros: Easy to swap storage (JSON → database), central validation
- Cons: Extra abstraction layer

**Example:**
```typescript
// main/services/configManager.ts
class ConfigRepository {
  private readonly configPath: string
  
  async load(): Promise<AppConfig> {
    const content = await fs.readFile(this.configPath, 'utf-8')
    return validateConfig(JSON.parse(content))
  }
  
  async save(config: AppConfig): Promise<void> {
    await fs.writeFile(this.configPath, JSON.stringify(config, null, 2))
  }
}
```

### Pattern 4: Lazy Icon Loading with Cache

**What:** Load icons on-demand with filesystem cache to avoid repeated extraction.

**When to use:** Icon display for executables, especially with many icons.

**Trade-offs:**
- Pros: Fast subsequent loads, reduced CPU usage
- Cons: Cache invalidation complexity, disk space usage

**Example:**
```typescript
// main/services/iconExtractor.ts
class IconExtractor {
  private readonly cacheDir: string
  
  async getIconPath(executable: string): Promise<string> {
    const cacheKey = hash(executable)
    const cachedPath = path.join(this.cacheDir, `${cacheKey}.png`)
    
    if (await fs.exists(cachedPath)) {
      return cachedPath
    }
    
    const iconBuffer = await this.extractIcon(executable)
    await fs.writeFile(cachedPath, iconBuffer)
    return cachedPath
  }
}
```

## Data Flow

### Application Launch Flow

```
User clicks icon
        ↓
Renderer: IconItem onClick handler
        ↓
Renderer: useAppLauncher hook
        ↓
IPC: 'app:launch' channel (serialized path)
        ↓
Main: IPC handler validates path
        ↓
Main: AppLauncher service
        ↓
Node.js: shell.openPath() or child_process.spawn()
        ↓
OS: Application executes
        ↓
IPC: Response sent to renderer (success/error)
        ↓
Renderer: Optional toast notification
```

### Configuration Save Flow (Edit Mode)

```
User drags icon to new position
        ↓
Renderer: DragDrop handler updates store
        ↓
Store: Icons slice updated (optimistic UI)
        ↓
Store: UndoRedo slice records previous state
        ↓
Renderer: useConfigSync hook detects change
        ↓
IPC: 'config:save' channel (full config object)
        ↓
Main: ConfigManager validates schema
        ↓
Main: Password verification (if protected)
        ↓
Main: File System writes config.json
        ↓
IPC: Response sent (success/error)
        ↓
Renderer: Toast confirmation or error dialog
```

### Icon Extraction Flow (First Time)

```
User adds new executable
        ↓
Renderer: File picker or path input
        ↓
IPC: 'icon:extract' channel (file path)
        ↓
Main: IconExtractor checks cache
        ↓
[Cache miss] → Extract icon from .exe/.lnk
        ↓
Main: Save extracted icon to cache directory
        ↓
IPC: Return cached icon path (base64 or file://)
        ↓
Renderer: Display icon in preview
        ↓
Store: Icon slice updated with new entry
```

### State Management

```
[Central Store (Zustand)]
        ↓ (subscribe)
[Components re-render on slice change]
        ↓
[User actions dispatch to slices]
        ↓
[UndoRedo slice tracks history for editable slices]
        ↓
[Config sync effect persists changes to main process]
```

### Key Data Flows

1. **Icon Grid Rendering:** Store (icons array) → IconGrid component → IconItem components (parallel render) → Icon images loaded from cache URLs
2. **Edit Mode Toggle:** Settings button → Store.editMode = true → EditPanel mounts → DragDrop handlers activate
3. **Page Navigation:** Page indicator click → Store.currentPage = N → IconGrid filters icons by page → View updates

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k icons | Monolithic config.json, all icons in single directory, no optimization needed |
| 1k-10k icons | Paginate config (split by page), organize icons into subdirectories by hash prefix |
| 10k+ icons | Consider SQLite for config indexing, implement icon lazy loading, background extraction queue |

### Scaling Priorities

1. **First bottleneck:** Config file size (>10MB) → Split config by page, lazy load non-active pages
2. **Second bottleneck:** Icon extraction CPU usage → Background worker thread for batch extraction, progress reporting

## Anti-Patterns

### Anti-Pattern 1: Direct File System Access from Renderer

**What people do:** Expose fs module via preload to let renderer read/write config directly.

**Why it's wrong:** Breaks Electron security model, no validation, vulnerable to injection attacks.

**Do this instead:** All file operations through main process services with IPC validation.

### Anti-Pattern 2: Storing Icons in Config as Base64

**What people do:** Embed icon images directly in config.json as base64 strings.

**Why it's wrong:** Config file becomes huge, slow to load/save, wasteful for unchanged icons.

**Do this instead:** Store icon file paths in config, cache icons separately in icon directory.

### Anti-Pattern 3: Synchronous Config Loading on Startup

**What people do:** Read and parse config synchronously in main process before window creation.

**Why it's wrong:** Blocks app startup, feels sluggish, no loading state possible.

**Do this instead:** Show loading skeleton in renderer, load config asynchronously, update store when ready.

### Anti-Pattern 4: Tightly Coupled Edit Operations

**What people do:** Edit logic scattered across components, no central undo/redo tracking.

**Why it's wrong:** Inconsistent state, impossible to undo, hard to test.

**Do this instead:** All edits go through store actions, undo/redo slice tracks history uniformly.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Windows .exe icons | Native node bindings (node-gyp) or cached thumbnails | Consider using built-in Windows APIs via PowerShell for .lnk files |
| Linux .desktop files | Parse INI format, extract Icon field | Icon field may be name (lookup in icon theme) or path |
| URL links | shell.openExternal() | Validate URLs before opening, consider HTTPS enforcement |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Renderer ↔ Main | IPC (ipcRenderer.invoke/send) | All cross-process calls must be typed and validated |
| Store ↔ Components | React hooks (useSelector) | Components subscribe only to needed slices |
| Services ↔ File System | Repository pattern | Abstract for testability, easy to mock |

## Build Order Implications

**Phase 1 Foundation (must build first):**
1. Electron app skeleton (main + renderer + preload)
2. IPC channel infrastructure
3. Config file structure and schema
4. Basic icon grid display (static data)

**Phase 2 Core Features:**
5. App launching service (IPC → shell.openPath)
6. Config persistence (load/save via IPC)
7. Icon cache system

**Phase 3 Edit Mode:**
8. Edit mode toggle and UI
9. Drag & drop system
10. Property editing forms
11. Undo/redo state management

**Phase 4 Polish:**
12. Settings panel (branding, password)
13. Icon extraction from executables
14. Page management
15. Password protection for config

**Dependencies:**
- IPC infrastructure must exist before any main process services
- Config schema must be defined before persistence
- Store structure must be stable before UI components
- Undo/redo requires all edit actions to be implemented first

## Sources

- Electron Documentation: https://www.electronjs.org/docs
- Electron Security Best Practices: https://www.electronjs.org/docs/latest/tutorial/security
- Zustand State Management: https://zustand-demo.pmnd.rs
- dnd-kit Drag & Drop: https://dndkit.com
- Electron Builder (packaging): https://www.electron.build

---
*Architecture research for: Electron Desktop Application Launcher (企业应用启动器)*
*Researched: 2026-03-01*
