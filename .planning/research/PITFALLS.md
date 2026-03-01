# Pitfalls Research

**Domain:** Electron Enterprise Application Launcher
**Researched:** 2026-03-01
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Unsafe Native Module Execution

**What goes wrong:**
Directly executing user-configured paths without validation allows arbitrary code execution. If configuration is tampered with, malicious paths can be injected.

**Why it happens:**
Developers trust user input in configuration files, assuming enterprise environments are "safe". Attackers (or disgruntled employees) can modify config to launch malicious scripts.

**How to avoid:**
- Validate all executable paths against allowlist of approved directories
- Use `child_process.spawn()` with `shell: false` to prevent shell injection
- Hash and verify executable integrity before launch
- Implement path canonicalization to prevent `../../` traversal attacks

**Warning signs:**
- Configuration files are writable by non-admin users
- No validation between config read and process spawn
- Using `exec()` instead of `spawn()` with shell disabled

**Phase to address:**
Phase 1 (Core Architecture) — security must be foundational

---

### Pitfall 2: Blocking Main Process with File Operations

**What goes wrong:**
Synchronous file I/O in main process freezes the entire application, making UI unresponsive during config loads, icon extraction, or file watching.

**Why it happens:**
Electron's main process runs on a single thread. Developers treat it like Node.js CLI code, using `fs.readFileSync()` for "simple" operations.

**How to avoid:**
- Use `fs.promises` or `fs` async callbacks for all file operations
- Move heavy operations (icon extraction) to worker threads
- Pre-load configuration with loading states in UI
- Cache aggressively — config shouldn't reload on every render

**Warning signs:**
- UI freezes when opening app or switching pages
- `readFileSync` or `writeFileSync` in codebase
- Icon loading causes visible lag

**Phase to address:**
Phase 1 (Core Architecture) — performance patterns established early

---

### Pitfall 3: Insecure IPC Communication

**What goes wrong:**
Renderer process can invoke arbitrary main process functions if `ipcMain.handle()` doesn't validate arguments. Leads to privilege escalation.

**Why it happens:**
Developers expose main process APIs without input validation, assuming renderer is "trusted". But renderer = web content = potentially compromised.

**How to avoid:**
- Use `contextBridge.exposeInMainWorld()` with strict API surface
- Validate ALL IPC arguments in main process handlers
- Implement capability-based access (edit mode requires password token)
- Never pass file paths directly — use opaque IDs mapped server-side

**Warning signs:**
- `ipcRenderer.invoke()` calls with no argument validation
- Renderer can access `fs` module directly
- No separation between "edit mode" and "view mode" IPC handlers

**Phase to address:**
Phase 1 (Core Architecture) — IPC security is foundational

---

### Pitfall 4: Configuration File Corruption

**What goes wrong:**
Concurrent writes to config.json corrupt the file (truncated JSON, partial writes). App fails to start, users lose all shortcuts.

**Why it happens:**
Multiple async operations write to same file without locking. Power loss during write leaves partial data. No write-ahead logging or backups.

**How to avoid:**
- Use atomic writes: write to `.tmp` file, then `fs.rename()`
- Implement write queue — serialize all config modifications
- Keep backup of previous config version
- Validate config on load with fallback to defaults

**Warning signs:**
- Config writes happen from multiple places without coordination
- No error handling for corrupted config on startup
- Users report "app broken after update" randomly

**Phase to address:**
Phase 2 (Configuration System)

---

### Pitfall 5: Icon Caching Performance Degradation

**What goes wrong:**
App becomes slower over time as icon cache grows unbounded. First launch is fast, but after months of use, loading pages takes seconds.

**Why it happens:**
Icons are cached but cache is never pruned. Deleted shortcuts leave orphan cache entries. Cache stored in memory instead of disk causes high RAM usage.

**How to avoid:**
- Use LRU cache with size limits (e.g., max 100 icons in memory)
- Store icon cache on disk with content-addressable keys (hash of path)
- Implement cache invalidation on config change
- Lazy-load icons with placeholder during fetch

**Warning signs:**
- `appData` folder grows unbounded
- Memory usage increases with app uptime
- No cache cleanup mechanism exists

**Phase to address:**
Phase 2 (Configuration System)

---

### Pitfall 6: Password Stored in Plaintext

**What goes wrong:**
Admin password stored in config.json as plain text. Anyone can read it and modify configuration, defeating the security model.

**Why it happens:**
Developers implement "security theater" without crypto knowledge. Using `crypto.createHash()` without salt is not password storage.

**How to avoid:**
- Use `argon2` or `bcrypt` for password hashing with random salt
- Store salt + hash separately from config data
- Implement rate limiting on password attempts
- Consider OS keychain integration for higher security

**Warning signs:**
- Password compared with `===` against stored value
- Using MD5/SHA without salt for "hashing"
- No rate limiting on password verification

**Phase to address:**
Phase 2 (Configuration System)

---

### Pitfall 7: Cross-Platform Path Assumptions

**What goes wrong:**
App works on Windows but fails on Linux due to path separators, executable extensions, or shortcut file formats (.lnx vs .desktop).

**Why it happens:**
Windows developers assume `.lnk` files exist everywhere. Linux paths are case-sensitive. Executable extensions (`.exe`) are Windows-specific.

**How toavoid:**
- Use `path.join()` everywhere, never string concatenation
- Detect platform and use appropriate shortcut format
- Linux: parse `.desktop` files, not `.lnk`
- Windows: use PowerShell to resolve `.lnk` targets
- Test on both platforms during development

**Warning signs:**
- Hardcoded `/` or `\` in path strings
- Assuming `.exe` extension exists
- No Linux testing in CI/CD

**Phase to address:**
Phase 3 (Cross-Platform Support)

---

### Pitfall 8: Missing Single Instance Lock

**What goes wrong:**
Users can launch multiple instances of the app, causing config conflicts, duplicate system tray icons, and race conditions on file writes.

**Why it happens:**
Electron apps don't have single-instance lock by default. Developers forget to call `app.requestSingleInstanceLock()`.

**How to avoid:**
- Call `app.requestSingleInstanceLock()` on startup
- Handle `second-instance` event to focus existing window
- Exit duplicate instances gracefully
- Show message if another instance is running

**Warning signs:**
- Multiple app windows appear when launching
- System tray shows duplicate icons
- Config file access errors during runtime

**Phase to address:**
Phase 1 (Core Architecture)

---

### Pitfall 9: No Update Mechanism

**What goes wrong:**
Enterprise IT has no way to deploy updates. Each machine must be manually updated, leading to fragmentation and security vulnerabilities.

**Why it happens:**
Developers focus on features, not deployment. Electron's auto-updater requires code signing infrastructure which enterprises may not have.

**How to avoid:**
- Plan update strategy from day one (electron-updater, custom endpoint)
- Support silent updates for enterprise deployment
- Document manual update procedure for IT admins
- Version config files for migration support

**Warning signs:**
- No `autoUpdater` integration
- No version tracking in config
- No migration strategy for config format changes

**Phase to address:**
Phase 4 (Deployment & Updates)

---

### Pitfall 10: Undo/Redo State Management Complexity

**What goes wrong:**
Undo/redo implemented naively causes state corruption, memory leaks from unbounded history, or incorrect restoration of deleted items.

**Why it happens:**
Developers store full state snapshots (memory heavy) or try to implement operational transforms incorrectly. Edge cases (undo after page switch) break.

**How to avoid:**
- Use command pattern with inverse operations
- Limit history depth (e.g., 20 operations max)
- Serialize history to disk for crash recovery
- Test edge cases: undo across page boundaries, redo after new action

**Warning signs:**
- `useState([])` for history without limits
- No tests for undo/redo edge cases
- Memory grows with each edit operation

**Phase to address:**
Phase 3 (Edit Mode & Undo/Redo)

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Store password as plaintext | Fast to implement | Security model meaningless | Never |
| Sync file I/O in main process | Simpler code | UI freezes, poor UX | Never |
| No config validation | Faster initial dev | Corrupted configs, data loss | Never |
| Hardcode Windows paths | Works for dev testing | Linux broken, refactor needed | MVP only |
| No icon cache | Simple implementation | Slow loading, poor UX | MVP only |
| Store full state for undo | Easy to implement | Memory leaks, slow | MVP only |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Windows .lnk parsing | Read as text file | Use PowerShell `WScript.Shell` COM object |
| Linux .desktop parsing | Manual string parsing | Use `freedesktop.org` parser or parse key-value properly |
| Icon extraction from .exe | Read file bytes directly | Use `node-icc` or native module like `extract-icon` |
| File watching | `fs.watch()` with polling | Use `chokidar` for cross-platform reliability |
| Global shortcuts | Register in renderer | Register in main process, communicate via IPC |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Loading all icons upfront | 5+ second startup time | Lazy load per page, placeholder icons | >20 shortcuts |
| Reading config on every render | UI lag during navigation | Cache config in memory, invalidate on change | >5 pages |
| No debouncing on edit saves | Disk thrashing during bulk edits | Debounce saves (500ms), batch operations | >10 rapid edits |
| Storing icons in config JSON | Config file >10MB, slow saves | Store icon paths, not base64 data | >50 icons |
| Re-extracting icons on launch | Slow startup after first run | Cache extracted icons with hash-based keys | Any restart |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| `shell.openPath()` with user paths | Arbitrary file access | Validate against allowlist before opening |
| `child_process.exec()` for launching | Shell injection attacks | Use `spawn()` with `shell: false` |
| No CSP on renderer | XSS leads to main process compromise | Set `Content-Security-Policy` header |
| `nodeIntegration: true` | Renderer can access Node.js | Use `nodeIntegration: false`, `contextIsolation: true` |
| Config file world-readable | Password hash exposed | Set file permissions to 0600 |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No loading states during icon fetch | Users think app is frozen | Show skeleton loaders, spinners |
| Edit mode activated by accident | Users accidentally break config | Require explicit "Enter Edit Mode" + password |
| No confirmation before delete | Lost shortcuts, frustration | Show "Are you sure?" dialog |
| Undo not working after page switch | Users lose confidence in feature | Persist undo history, support cross-page undo |
| No visual feedback on drag | Users unsure if drag worked | Show ghost image, highlight drop zones |

## "Looks Done But Isn't" Checklist

- [ ] **Icon extraction:** Often missing error handling — verify behavior when executable doesn't exist or has no icon
- [ ] **Password protection:** Often missing rate limiting — verify brute force is not possible
- [ ] **Config saves:** Often missing atomic writes — verify no corruption on power loss
- [ ] **Shortcut launching:** Often missing path validation — verify malicious paths cannot be launched
- [ ] **Cross-platform:** Often missing Linux .desktop support — verify works on Ubuntu/Fedora
- [ ] **Undo/redo:** Often missing history limits — verify memory doesn't grow unbounded

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Config file corrupted | LOW | Restore from backup, manual edit JSON |
| Password forgotten | MEDIUM | Provide admin reset mechanism (config file edit) |
| Icon cache bloated | LOW | Clear cache folder, rebuild on next launch |
| Wrong executable launched | HIGH | Audit launched processes, restore from known-good config |
| Cross-platform paths broken | MEDIUM | Release patch, manual config migration for users |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Unsafe native execution | Phase 1 | Code review of all spawn/exec calls, security test |
| Blocking main process | Phase 1 | Performance profiling, no sync I/O in codebase |
| Insecure IPC | Phase 1 | Audit all IPC handlers, penetration test |
| Single instance missing | Phase 1 | Launch multiple instances, verify only one runs |
| Config corruption | Phase 2 | Simulate power loss during write, verify recovery |
| Icon cache issues | Phase 2 | Add 100+ shortcuts, measure startup time |
| Password storage | Phase 2 | Inspect config file, verify hash not reversible |
| Cross-platform paths | Phase 3 | Test on Windows + Linux, verify all paths resolve |
| Undo/redo complexity | Phase 3 | Test edge cases, verify memory bounded |
| No update mechanism | Phase 4 | Document update procedure, test migration |

## Sources

- Electron Security Best Practices (official docs)
- Electron anti-patterns from community post-mortems
- Enterprise desktop deployment case studies
- Common IPC vulnerability patterns in Electron apps

---
*Pitfalls research for: Electron Enterprise Application Launcher*
*Researched: 2026-03-01*
