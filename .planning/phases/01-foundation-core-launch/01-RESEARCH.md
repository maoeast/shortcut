# Phase 1: Foundation & Core Launch - Research

**Researched:** 2026-03-01
**Domain:** Electron Desktop Application Development with Vue 3 + TypeScript
**Confidence:** HIGH

## Summary

This research investigates the technical foundations required to build an Electron-based application launcher with Vue 3, TypeScript, and Webpack. The focus is on secure IPC communication, application launching capabilities, and responsive UI design.

Key findings confirm that Electron's multi-process architecture with context isolation (default since Electron 12) provides the security foundation needed. The `ipcRenderer.invoke()` / `ipcMain.handle()` pattern is the recommended approach for request-response IPC communication. For launching applications, Electron's `shell.openPath()` API handles local executables and shortcuts, while `shell.openExternal()` handles URLs.

**Primary recommendation:** Use Electron 35+ (current stable), Vue 3 with Composition API + `<script setup>`, Webpack 5, and follow security-first patterns with context isolation and preload scripts.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Electron | 35.x (current stable as of 2026) | Desktop application framework | Embeds Chromium + Node.js, cross-platform support, active maintenance |
| Vue 3 | 3.5+ | UI framework | Composition API, TypeScript support, reactive system |
| TypeScript | 5.x | Type safety | Official Vue support, compile-time error detection |
| Webpack | 5.x | Module bundler | Mature ecosystem, supports Electron multi-process builds |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vue-tsc | 2.x | Vue SFC type checking | Command-line type validation for `.vue` files |
| @vue/tsconfig | 0.5+ | TypeScript configuration | Pre-configured tsconfig for Vue projects |
| electron/main | builtin | TypeScript types for main process | Type-safe main process development |
| electron/renderer | builtin | TypeScript types for renderer | Type-safe renderer process development |
| cross-env | 7.x | Cross-platform env variables | Windows/Linux build script compatibility |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Webpack | Vite | Vite faster for dev but Electron integration less mature |
| Composition API | Options API | Composition API preferred for TypeScript projects |
| shell.openPath() | child_process.exec() | shell API safer, handles platform differences automatically |

**Installation:**

```bash
npm create vue@latest shinecanshortcut
cd shinecanshortcut
npm install electron@latest --save-dev
npm install --save-dev concurrently wait-on electron-builder
```

## Architecture Patterns

### Recommended Project Structure

```
shinecanshortcut/
├── src/
│   ├── main/
│   │   ├── main.ts           # Main process entry point
│   │   ├── preload.ts        # Preload script for IPC exposure
│   │   └── ipc/
│   │       └── handlers.ts   # IPC handler implementations
│   ├── renderer/
│   │   ├── main.ts           # Renderer process entry
│   │   ├── App.vue           # Root component
│   │   ├── components/
│   │   │   ├── IconGrid.vue  # Icon grid display
│   │   │   └── AppIcon.vue   # Individual app icon
│   │   └── types/
│   │       └── api.d.ts      # Context bridge type definitions
│   └── config/
│       └── config.json       # Default configuration
├── dist/                     # Built files
├── electron/                 # Electron build config
├── package.json
├── tsconfig.json
└── webpack.config.js
```

### Pattern 1: Secure IPC with Context Bridge

**What:** Use `contextBridge` in preload script to safely expose IPC methods to renderer

**When to use:** All renderer-to-main-process communication

**Example:**

```typescript
// src/main/preload.ts
// Source: https://www.electronjs.org/docs/latest/tutorial/context-isolation
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // ✅ Good: Specific method per IPC action
  launchApp: (appPath: string) => ipcRenderer.invoke('launch-app', appPath),
  openUrl: (url: string) => ipcRenderer.invoke('open-url', url),
  checkPathExists: (path: string) => ipcRenderer.invoke('check-path', path),
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config: object) => ipcRenderer.invoke('save-config', config),
})
```

```typescript
// src/renderer/types/api.d.ts
// Source: https://www.electronjs.org/docs/latest/tutorial/context-isolation#usage-with-typescript
export interface IElectronAPI {
  launchApp: (appPath: string) => Promise<void>,
  openUrl: (url: string) => Promise<void>,
  checkPathExists: (path: string) => Promise<boolean>,
  getConfig: () => Promise<object>,
  saveConfig: (config: object) => Promise<void>,
}

declare global {
  interface Window {
    electronAPI: IElectronAPI
  }
}
```

```typescript
// src/main/main.ts
// Source: https://www.electronjs.org/docs/latest/api/ipc-main
import { app, BrowserWindow, ipcMain, shell } from 'electron'
import path from 'path'

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,  // ✅ Enabled by default since Electron 12
      nodeIntegration: false,  // ✅ Disabled for security
      sandbox: true,           // ✅ Enabled by default since Electron 20
    },
  })
  win.loadFile('dist/index.html')
}

// IPC Handler - Request/Response pattern
ipcMain.handle('launch-app', async (event, appPath: string) => {
  // ✅ Validate sender for security
  if (!validateSender(event.senderFrame)) {
    throw new Error('Invalid sender')
  }
  
  const error = await shell.openPath(appPath)
  if (error) {
    throw new Error(`Failed to launch: ${error}`)
  }
})

function validateSender(frame: any): boolean {
  // Validate the URL using proper parser
  const url = new URL(frame.url)
  return url.protocol === 'file:' || url.host === 'localhost'
}

app.whenReady().then(createWindow)
```

### Pattern 2: Request-Response IPC (invoke/handle)

**What:** Use `ipcRenderer.invoke()` and `ipcMain.handle()` for async request-response

**When to use:** All IPC requiring a response (preferred over `send`/`on`)

**Example:**

```typescript
// Renderer - Vue Component
// Source: https://www.electronjs.org/docs/latest/api/ipc-renderer
async function launchApplication(appPath: string) {
  try {
    await window.electronAPI.launchApp(appPath)
  } catch (error) {
    // Handle error - show user-friendly message
    console.error('Launch failed:', error)
  }
}
```

### Pattern 3: CSS Grid for Icon Layout

**What:** Use CSS Grid for responsive icon grid layout

**When to use:** Icon display with consistent spacing

**Example:**

```vue
<!-- src/renderer/components/IconGrid.vue -->
<template>
  <div class="icon-grid">
    <AppIcon 
      v-for="app in apps" 
      :key="app.id"
      :app="app"
      @launch="handleLaunch"
    />
  </div>
</template>

<style scoped>
.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 24px;
  padding: 32px;
  max-width: 1200px;
  margin: 0 auto;
}

@media (min-width: 1280px) {
  .icon-grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
}
</style>
```

### Anti-Patterns to Avoid

- **Direct IPC exposure:** Never expose `ipcRenderer` directly via contextBridge (security risk)
- **Synchronous IPC:** Avoid `sendSync()` - blocks renderer until response received
- **No sender validation:** Always validate `event.senderFrame` in IPC handlers
- **Remote code loading:** Never load remote URLs with `nodeIntegration: true`
- **Disabling webSecurity:** Keep `webSecurity: true` (default) for same-origin policy

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Application launching | child_process.exec() | shell.openPath() | Handles platform differences, safer, built-in |
| URL opening | Manual protocol handler | shell.openExternal() | Respects user's default browser/apps |
| File dialogs | Custom UI | dialog.showOpenDialog() | Native OS integration, accessibility |
| IPC security | Manual message passing | contextBridge + invoke/handle | Built-in serialization, type safety |
| Config persistence | Custom JSON writer | fs with atomic write pattern | Prevents corruption on crash |

**Key insight:** Electron provides battle-tested APIs for all common desktop operations. Custom implementations add security risks and platform-specific bugs.

## Common Pitfalls

### Pitfall 1: Exposing Raw IPC to Renderer

**What goes wrong:** Passing `ipcRenderer.on` or `ipcRenderer.send` directly through contextBridge allows renderer to listen to ALL IPC events

**Why it happens:** Developers want convenience but don't realize security implications

**How to avoid:** Create specific wrapper methods for each IPC action needed

**Warning signs:** contextBridge exposes generic `send` or `on` methods

### Pitfall 2: Not Validating IPC Sender

**What goes wrong:** Malicious renderer can spoof IPC messages

**Why it happens:** IPC handlers trust all incoming messages

**How to avoid:** Always validate `event.senderFrame.url` in handlers

**Warning signs:** IPC handlers that don't check `event.senderFrame`

### Pitfall 3: Using file:// Protocol

**What goes wrong:** `file://` protocol grants excessive privileges, XSS can access any local file

**Why it happens:** Convenience of loading local files directly

**How to avoid:** Use custom protocol via `protocol.handle()` or serve from bundled dist/

**Warning signs:** `loadURL('file://...')` in BrowserWindow configuration

### Pitfall 4: Disabling Context Isolation

**What goes wrong:** Renderer can access Node.js APIs and Electron internals directly

**Why it happens:** Legacy tutorials, convenience during development

**How to avoid:** Keep `contextIsolation: true` (default), use contextBridge properly

**Warning signs:** `contextIsolation: false` in webPreferences

### Pitfall 5: Not Handling Path Existence Checks

**What goes wrong:** Launching non-existent paths shows cryptic errors

**Why it happens:** Assuming all configured paths are valid

**How to avoid:** Check path existence before launch, show user-friendly errors

**Warning signs:** No error handling around `shell.openPath()`

## Code Examples

### Main Process Entry Point

```typescript
// src/main/main.ts
// Source: https://www.electronjs.org/docs/latest/tutorial/process-model
import { app, BrowserWindow, ipcMain, shell, dialog } from 'electron'
import path from 'path'
import fs from 'fs/promises'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    title: '企业应用启动器',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// IPC: Launch application
ipcMain.handle('launch-app', async (event, appPath: string) => {
  const validatedPath = await validatePath(appPath)
  if (!validatedPath) {
    throw new Error('应用不存在')
  }
  const error = await shell.openPath(validatedPath)
  if (error) {
    throw new Error(`启动失败：${error}`)
  }
})

// IPC: Open URL
ipcMain.handle('open-url', async (event, url: string) => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    throw new Error('无效的 URL')
  }
  await shell.openExternal(url)
})

// IPC: Check path exists
ipcMain.handle('check-path', async (event, appPath: string) => {
  try {
    await fs.access(appPath)
    return true
  } catch {
    return false
  }
})

// IPC: Get config
ipcMain.handle('get-config', async () => {
  const configPath = path.join(app.getPath('userData'), 'config.json')
  try {
    const data = await fs.readFile(configPath, 'utf-8')
    return JSON.parse(data)
  } catch {
    return { apps: [], title: '企业应用启动器', copyright: '' }
  }
})

// IPC: Save config (atomic write pattern)
ipcMain.handle('save-config', async (event, config: object) => {
  const configPath = path.join(app.getPath('userData'), 'config.json')
  const tempPath = configPath + '.tmp'
  await fs.writeFile(tempPath, JSON.stringify(config, null, 2), 'utf-8')
  await fs.rename(tempPath, configPath)  // Atomic on most filesystems
})

function validatePath(appPath: string): Promise<string | null> {
  // Validate path doesn't escape allowed directories
  if (appPath.includes('..') || appPath.startsWith('/')) {
    return Promise.resolve(null)
  }
  return Promise.resolve(appPath)
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
```

### Preload Script

```typescript
// src/main/preload.ts
// Source: https://www.electronjs.org/docs/latest/api/context-bridge
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  launchApp: (appPath: string) => ipcRenderer.invoke('launch-app', appPath),
  openUrl: (url: string) => ipcRenderer.invoke('open-url', url),
  checkPathExists: (path: string) => ipcRenderer.invoke('check-path', path),
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config: object) => ipcRenderer.invoke('save-config', config),
})
```

### Vue Component - Icon Grid

```vue
<!-- src/renderer/components/IconGrid.vue -->
<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface AppItem {
  id: string
  name: string
  path: string
  icon: string
  type: 'exe' | 'url' | 'shortcut'
}

const apps = ref<AppItem[]>([])
const title = ref('')
const copyright = ref('')

async function loadConfig() {
  const config = await window.electronAPI.getConfig()
  apps.value = config.apps || []
  title.value = config.title || '企业应用启动器'
  copyright.value = config.copyright || ''
}

async function handleLaunch(app: AppItem) {
  try {
    if (app.type === 'url') {
      await window.electronAPI.openUrl(app.path)
    } else {
      const exists = await window.electronAPI.checkPathExists(app.path)
      if (!exists) {
        alert(`应用不存在：${app.name}`)
        return
      }
      await window.electronAPI.launchApp(app.path)
    }
  } catch (error) {
    alert(`启动失败：${error instanceof Error ? error.message : '未知错误'}`)
  }
}

onMounted(() => {
  loadConfig()
})
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <h1>{{ title }}</h1>
    </header>
    
    <main class="main-content">
      <div class="icon-grid">
        <div 
          v-for="app in apps" 
          :key="app.id"
          class="app-icon"
          @click="handleLaunch(app)"
        >
          <img :src="app.icon || '/default-icon.png'" :alt="app.name" />
          <span class="app-name">{{ app.name }}</span>
        </div>
      </div>
    </main>
    
    <footer class="app-footer" v-if="copyright">
      {{ copyright }}
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.app-header {
  padding: 24px;
  text-align: center;
  border-bottom: 1px solid #e0e0e0;
}

.app-header h1 {
  margin: 0;
  font-size: 28px;
  color: #333;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 32px;
  max-width: 1000px;
  margin: 0 auto;
}

.app-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 16px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.app-icon:hover {
  background-color: #f5f5f5;
}

.app-icon img {
  width: 96px;
  height: 96px;
  object-fit: contain;
  margin-bottom: 12px;
}

.app-name {
  font-size: 14px;
  color: #666;
  text-align: center;
  word-break: break-word;
}

.app-footer {
  padding: 16px;
  text-align: center;
  border-top: 1px solid #e0e0e0;
  color: #999;
  font-size: 12px;
}
</style>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `remote` module | IPC with contextBridge | Electron 10 (deprecated), Electron 14 (removed) | More explicit, safer IPC |
| `nodeIntegration: true` | `nodeIntegration: false` + preload | Electron 5+ default | Prevents RCE via XSS |
| `send`/`on` pattern | `invoke`/`handle` pattern | Electron 7+ | Promise-based, cleaner |
| `webPreferences: {}` | Explicit secure defaults | Electron 12+ | contextIsolation on by default |
| Manual sandboxing | `sandbox: true` default | Electron 20+ | OS-level process isolation |

**Deprecated/outdated:**

- **`remote` module:** Removed in Electron 14, use IPC instead
- **`nodeIntegration: true`:** Security risk, use preload scripts
- **`enableRemoteModule`:** Deprecated, never enable
- **Synchronous IPC (`sendSync`):** Use async `invoke` instead

## Open Questions

1. **Icon extraction from .exe files on Windows**
   - What we know: Windows provides icon extraction APIs via shell32.dll
   - What's unclear: Best Node.js library for cross-platform icon extraction
   - Recommendation: Defer to Phase 4, use static PNG icons for Phase 1

2. **Linux .desktop file parsing**
   - What we know: .desktop files follow freedesktop.org specification
   - What's unclear: Node.js library for parsing .desktop files
   - Recommendation: Simple regex parsing for Phase 1, proper parser for Phase 4

3. **Atomic writes for config on Windows**
   - What we know: fs.rename() is atomic on most filesystems
   - What's unclear: Atomicity guarantees on Windows with open files
   - Recommendation: Use temp file + rename pattern, acceptable for Phase 1

## Sources

### Primary (HIGH confidence)

- **Electron Documentation** - https://www.electronjs.org/docs/latest/ - Official docs (checked 2026-03-01)
  - Process Model: https://www.electronjs.org/docs/latest/tutorial/process-model
  - Context Isolation: https://www.electronjs.org/docs/latest/tutorial/context-isolation
  - Security: https://www.electronjs.org/docs/latest/tutorial/security
  - IPC Main: https://www.electronjs.org/docs/latest/api/ipc-main
  - IPC Renderer: https://www.electronjs.org/docs/latest/api/ipc-renderer
  - Shell API: https://www.electronjs.org/docs/latest/api/shell

- **Vue.js Documentation** - https://vuejs.org/ - Official docs (checked 2026-03-01)
  - TypeScript: https://vuejs.org/guide/typescript/overview.html
  - Composition API: https://vuejs.org/guide/introduction.html

- **Webpack Documentation** - https://webpack.js.org/ - Official docs (checked 2026-03-01)
  - Getting Started: https://webpack.js.org/guides/getting-started/

### Secondary (MEDIUM confidence)

- Electron release notes and version history (electron/electron GitHub releases)
- Vue.js GitHub repository (vuejs/core)

### Tertiary (LOW confidence)

- Community tutorials and blog posts (not cited - verify with official docs)

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH - Verified with official Electron, Vue, Webpack documentation
- Architecture: HIGH - Electron official patterns and security recommendations
- Pitfalls: HIGH - Based on Electron security checklist and official warnings

**Research date:** 2026-03-01

**Valid until:** 2026-09-01 (6 months - Electron releases frequently but patterns are stable)
