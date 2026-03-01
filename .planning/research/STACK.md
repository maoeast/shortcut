# Stack Research

**Domain:** Electron Desktop Application Launcher
**Researched:** 2026-03-01
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Electron | ^40.0.0 | Desktop app framework | Latest stable LTS (v40.6.1 as of Feb 2026). Chromium 144 + Node.js 24. Active maintenance with bi-weekly releases. Required for Win 10/11 + Linux cross-platform support. |
| Node.js | ^24.0.0 | Runtime environment | Bundled with Electron 40.x. Use matching version for native module compatibility. |
| TypeScript | ^5.7.0 | Type safety | Essential for maintainable Electron apps. Catch IPC type errors at compile time. |
| React | ^19.0.0 | UI framework | Component-based architecture ideal for icon grid, multi-page layouts. Rich ecosystem for drag-drop, state management. |
| Vite | ^6.0.0 | Build tool | 10-100x faster HMR than Webpack. Native ESM support. Official Electron template available. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| electron-store | ^11.0.0 | Config persistence | Default choice for local JSON config storage. Atomic writes, schema validation, encryption support. Use for icon layouts, page configs, theme settings. |
| electron-updater | ^6.3.0 | Auto-updates | Required for production deployments. Supports GitHub Releases, S3, private servers. Auto-downloads + installs on restart. |
| uuid | ^11.0.0 | Unique IDs | Generate unique IDs for icon entries, page identifiers. |
| zod | ^3.24.0 | Schema validation | Runtime validation for config data. Better error messages than JSON Schema. Use alongside electron-store schema option. |
| @dnd-kit/core | ^6.3.0 | Drag-and-drop | Modern React DnD library. Lightweight, accessible. Use for visual icon reordering in edit mode. |
| zustand | ^5.0.0 | State management | Minimalist state for icon pages, edit mode toggle, undo/redo history. |
| immer | ^10.0.0 | Immutable updates | Required for undo/redo functionality. Create snapshots of config state. |
| sharp | ^0.34.0 | Image processing | Extract icons from executables (.exe, .lnk). Resize, convert to PNG for display. |
| react-hot-toast | ^2.5.0 | Notifications | User feedback for actions (app launched, config saved, error states). |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| @electron-forge/cli | Build & package | Use with @electron-forge/maker-squirrel (Windows exe/msi), @electron-forge/maker-deb (Linux). |
| @electron-forge/plugin-vite | Vite integration | Required for Vite builds. Handles main/renderer process bundling. |
| @electron-forge/publisher-github | GitHub Releases | Auto-publish distributables to GitHub Releases. |
| electron-builder | Alternative packager | Use if Forge doesn't support target format (e.g., AppImage, Snap). |
| playwright | E2E testing | Test cross-platform behavior. Automate icon launch, config editing flows. |
| eslint + prettier | Code quality | Use @typescript-eslint/parser. Enforce consistent IPC patterns. |

## Installation

```bash
# Core
npm install electron@^40.0.0 react@^19.0.0 react-dom@^19.0.0

# Supporting
npm install electron-store@^11.0.0 electron-updater@^6.3.0 uuid@^11.0.0 zod@^3.24.0 @dnd-kit/core@^6.3.0 zustand@^5.0.0 immer@^10.0.0 sharp@^0.34.0 react-hot-toast@^2.5.0

# Dev dependencies
npm install -D typescript@^5.7.0 vite@^6.0.0 @vitejs/plugin-react@^5.0.0 @electron-forge/cli@^7.7.0 @electron-forge/maker-squirrel@^7.7.0 @electron-forge/maker-deb@^7.7.0 @electron-forge/publisher-github@^7.7.0 @electron-forge/plugin-vite@^7.7.0 playwright@^1.50.0 eslint@^9.0.0 prettier@^3.4.0
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Electron | Tauri v2 | If binary size is critical (Tauri ~10MB vs Electron ~150MB). Requires Rust knowledge. Linux support less mature. |
| Electron | Neutralinojs | For extremely lightweight apps (<5MB). Limited native API access. Not suitable for icon extraction from executables. |
| electron-store | lowdb | If you need to query/filter large datasets. Overkill for simple config storage. |
| electron-store | conf | For non-Electron Node.js projects. electron-store adds Electron-specific path handling. |
| Vite | Webpack 5 | If you need advanced code-splitting or have legacy Webpack config. Slower dev server. |
| React | Vue 3 | If team has Vue expertise. Similar component model. Slightly smaller bundle. |
| @dnd-kit | react-beautiful-dnd | For complex list reordering. react-beautiful-dnd is heavier, less maintained. |
| Zustand | Redux Toolkit | Only if you need time-travel debugging or middleware ecosystem. Overkill for this use case. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| electron@<38 | Deprecated Chromium versions. Security vulnerabilities unpatched. | electron@^40.0.0 |
| electron-remote | Deprecated. Performance issues, security risks. | Use IPC (ipcMain/ipcRenderer) with context isolation |
| Remote module | Disabled by default since Electron 10. Major security risk. | preload.js with contextBridge |
| nodeIntegration: true | Allows renderer to access Node.js directly. XSS = full system access. | Use preload.js with explicit contextBridge APIs |
| electron-config | Predecessor to electron-store. No longer maintained. | electron-store |
| JSON.parse(fs.readFileSync()) | No type safety, no validation, race conditions on concurrent writes. | electron-store with schema validation |
| manual icon extraction | Writing native bindings to Windows API directly. | sharp + native-image module |
| localStorage for config | 5MB limit, synchronous API blocks renderer, no encryption. | electron-store |
| webpack-dev-server | Doesn't support Electron's dual-process architecture. | Vite with @electron-forge/plugin-vite |
| Tauri v1 | Uses older system webviews. Inconsistent behavior across platforms. | Tauri v2 (if not using Electron) |

## Stack Patterns by Variant

**If targeting only Windows 10/11:**
- Add `@electron-forge/maker-wix` for MSI installers
- Use `windows-shortcut` module for .lnk file parsing
- Consider `node-ffi-napi` for direct Windows API calls if icon extraction fails

**If targeting enterprise deployment:**
- Add `electron-publisher-msi` for enterprise MSI packages
- Configure group policy-compatible install paths
- Use `electron-updater` with private update server (not GitHub Releases)

**If icon extraction from executables is critical:**
- Add `file-icon` npm package (Windows only)
- Add `icojs` for parsing .ico files
- Fallback to default icons for Linux executables

**If offline-first is required:**
- Add `better-sqlite3` for local database (if config grows beyond JSON)
- Configure `sessionData` path to user-writable location
- Implement conflict resolution for multi-user scenarios

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| electron@40.x | Node.js 24.x | Bundled version. Do not install separate Node.js. |
| electron-store@11.x | Electron 30+ | Requires ES modules. No CommonJS support. |
| @electron-forge@7.x | Electron 35+ | Use @electron-forge/plugin-vite for Vite builds. |
| sharp@0.34.x | Node.js 20-24 | Prebuilt binaries available for Electron versions. |
| @dnd-kit@6.x | React 18-19 | No breaking changes between React versions. |
| playwright@1.50.x | Electron 38-42 | Use playwright's electron launcher for E2E tests. |

## Security Considerations

**Mandatory configurations:**

```javascript
// main.js
const mainWindow = new BrowserWindow({
  webPreferences: {
    nodeIntegration: false,        // NEVER enable
    contextIsolation: true,        // MUST be true
    preload: path.join(__dirname, 'preload.js'),
    sandbox: true                  // Recommended for launcher apps
  }
})
```

**Password protection:**
- Use `argon2` for password hashing (not bcrypt - too slow for Electron)
- Store hash in electron-store with `encryptionKey`
- Never store plaintext passwords

**Config file encryption:**
```javascript
const store = new Store({
  encryptionKey: 'your-key',  // Derive from user password via argon2
  encryptionAlgorithm: 'aes-256-gcm'  // Authenticated encryption
})
```

## Sources

- Electron Docs — Verified API patterns, security best practices (https://electronjs.org/docs/latest/)
- Electron Releases — Current stable version v40.6.1 (https://github.com/electron/electron/releases)
- Electron Forge — Build and distribution tooling (https://electronforge.io/)
- electron-store — Config persistence with schema validation (https://github.com/sindresorhus/electron-store)
- Context7 MCP — Verified package versions and peer dependencies

---
*Stack research for: Electron 企业应用启动器 (ShineCanShortcut)*
*Researched: 2026-03-01*
