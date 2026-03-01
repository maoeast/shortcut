---
phase: 01-foundation-core-launch
plan: 02
type: execute
wave: 2
depends_on: [01]
files_modified: [src/main/main.ts, src/main/preload.ts, src/main/ipc/handlers.ts]
autonomous: true
requirements: [LAUNCH-01, LAUNCH-02, LAUNCH-03, LAUNCH-04, PLAT-01]

must_haves:
  truths:
    - "Electron main process starts and creates a window"
    - "Preload script safely exposes IPC methods to renderer"
    - "IPC handlers process launch requests and return results"
  artifacts:
    - path: "src/main/main.ts"
      provides: "Main process entry point with window creation"
      contains: "BrowserWindow, webPreferences, preload"
    - path: "src/main/preload.ts"
      provides: "Context bridge exposing IPC methods"
      exports: ["electronAPI"]
    - path: "src/main/ipc/handlers.ts"
      provides: "IPC handler implementations for app launching"
      exports: ["launchApp", "openUrl", "checkPathExists"]
  key_links:
    - from: "src/main/main.ts"
      to: "src/main/preload.ts"
      via: "webPreferences.preload"
      pattern: "preload:.*preload"
    - from: "src/main/preload.ts"
      to: "src/main/ipc/handlers.ts"
      via: "ipcRenderer.invoke"
      pattern: "ipcRenderer.invoke"
---

<objective>
Implement Electron main process with secure IPC infrastructure and application launching handlers.

Purpose: Enable renderer to safely request application launches through context-isolated IPC bridge following Electron security best practices.
Output: Working main process with preload script and IPC handlers for launching executables, URLs, and shortcuts.
</objective>

<execution_context>
@/home/maodong/.config/opencode/get-shit-done/workflows/execute-plan.md
@/home/maodong/.config/opencode/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/01-foundation-core-launch/01-CONTEXT.md
@.planning/phases/01-foundation-core-launch/01-RESEARCH.md
</context>

<interfaces>
<!-- Key IPC contracts from research. Executor uses these directly. -->

From RESEARCH.md - Preload API:
```typescript
interface IElectronAPI {
  launchApp: (appPath: string) => Promise<void>,
  openUrl: (url: string) => Promise<void>,
  checkPathExists: (path: string) => Promise<boolean>,
  getConfig: () => Promise<object>,
  saveConfig: (config: object) => Promise<void>,
}
```

From RESEARCH.md - IPC channels:
- 'launch-app': (appPath: string) => void | error
- 'open-url': (url: string) => void | error
- 'check-path': (path: string) => boolean
- 'get-config': () => object
- 'save-config': (config: object) => void
</interfaces>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Create Electron main process entry point with window configuration</name>
  <files>src/main/main.ts</files>
  <action>
    Create src/main/main.ts with:
    - Import app, BrowserWindow, ipcMain, shell from 'electron', path, fs/promises
    - createWindow() function creating BrowserWindow with:
      - width: 1280, height: 720, minWidth: 800, minHeight: 600
      - title: '企业应用启动器'
      - webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
      - loadFile: 'dist/renderer/index.html'
    - validatePath() helper that rejects paths with '..' or absolute paths
    - IPC handlers registered via ipcMain.handle():
      - 'launch-app': validate path, call shell.openPath(), throw error if fails
      - 'open-url': validate http/https protocol, call shell.openExternal()
      - 'check-path': use fs.access() to check existence, return boolean
      - 'get-config': read from app.getPath('userData') + '/config.json', return defaults if missing
      - 'save-config': atomic write pattern (write to .tmp, then rename)
    - app.whenReady().then(createWindow), app.on('window-all-closed') quit handler
  </action>
  <verify>
    <automated>npx tsc --noEmit -p src/main/tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>Main process compiles without TypeScript errors, all IPC handlers registered</done>
</task>

<task type="auto" tdd="false">
  <name>Task 2: Create preload script with context bridge for IPC exposure</name>
  <files>src/main/preload.ts</files>
  <action>
    Create src/main/preload.ts with:
    - Import contextBridge, ipcRenderer from 'electron'
    - contextBridge.exposeInMainWorld('electronAPI', {...}) exposing:
      - launchApp: (appPath: string) => ipcRenderer.invoke('launch-app', appPath)
      - openUrl: (url: string) => ipcRenderer.invoke('open-url', url)
      - checkPathExists: (path: string) => ipcRenderer.invoke('check-path', path)
      - getConfig: () => ipcRenderer.invoke('get-config')
      - saveConfig: (config: object) => ipcRenderer.invoke('save-config', config)
    - Use specific method wrappers, never expose raw ipcRenderer
  </action>
  <verify>
    <automated>npx tsc --noEmit -p src/main/tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>Preload script compiles, exposes exactly 5 IPC methods via contextBridge</done>
</task>

<task type="auto" tdd="false">
  <name>Task 3: Create TypeScript type definitions for Electron API</name>
  <files>src/renderer/types/electron.d.ts</files>
  <action>
    Create src/renderer/types/electron.d.ts with:
    - IElectronAPI interface defining all 5 methods with signatures
    - Window interface extension adding electronAPI property
    - Global declaration block merging types
    
    Example:
    ```typescript
    export interface IElectronAPI {
      launchApp: (appPath: string) => Promise<void>;
      openUrl: (url: string) => Promise<void>;
      checkPathExists: (path: string) => Promise<boolean>;
      getConfig: () => Promise< AppConfig >;
      saveConfig: (config: AppConfig) => Promise<void>;
    }
    
    export interface AppConfig {
      apps: AppItem[];
      title: string;
      copyright: string;
    }
    
    declare global {
      interface Window {
        electronAPI: IElectronAPI;
      }
    }
    ```
  </action>
  <verify>
    <automated>npx tsc --noEmit -p src/renderer/tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>Type definitions created, TypeScript recognizes window.electronAPI in renderer</done>
</task>

</tasks>

<verification>
- Main process TypeScript compiles without errors
- Preload script TypeScript compiles without errors
- Type definitions allow window.electronAPI usage in renderer without TypeScript errors
- IPC channels match between preload and main handlers
</verification>

<success_criteria>
Electron main process functional with secure IPC bridge. All launch handlers implemented with proper error handling and path validation.
</success_criteria>

<output>
After completion, create `.planning/phases/01-foundation-core-launch/02-SUMMARY.md`
</output>
