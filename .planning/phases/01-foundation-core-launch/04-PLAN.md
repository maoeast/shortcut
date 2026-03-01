---
phase: 01-foundation-core-launch
plan: 04
type: execute
wave: 3
depends_on: [02, 03]
files_modified: [src/renderer/components/IconGrid.vue, src/renderer/components/AppIcon.vue]
autonomous: true
requirements: [LAUNCH-01, LAUNCH-02, LAUNCH-03, LAUNCH-04, DISP-01]

must_haves:
  truths:
    - "User sees icon grid with icon + name for each application"
    - "User can click an icon to launch the application"
    - "User sees friendly error when target doesn't exist"
  artifacts:
    - path: "src/renderer/components/IconGrid.vue"
      provides: "Grid container rendering app list"
      contains: "AppIcon, CSS Grid layout"
    - path: "src/renderer/components/AppIcon.vue"
      provides: "Individual app icon component"
      contains: "click handler, error display"
  key_links:
    - from: "src/renderer/components/AppIcon.vue"
      to: "window.electronAPI.launchApp"
      via: "click handler"
      pattern: "electronAPI\\.launchApp"
    - from: "src/renderer/components/IconGrid.vue"
      to: "src/renderer/components/AppIcon.vue"
      via: "component usage"
      pattern: "AppIcon.*v-for"
---

<objective>
Implement icon grid components with application launching functionality.

Purpose: Enable users to launch applications by clicking icons with proper error handling for missing targets.
Output: IconGrid and AppIcon components that display apps from config and handle launch requests through IPC.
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
<!-- Component contracts from App.vue. Executor uses these directly. -->

From Plan 02 - IElectronAPI:
```typescript
launchApp: (appPath: string) => Promise<void>;
openUrl: (url: string) => Promise<void>;
checkPathExists: (path: string) => Promise<boolean>;
```

From Plan 03 - AppItem type:
```typescript
interface AppItem {
  id: string;
  name: string;
  path: string;
  icon: string;
  type: 'exe' | 'url' | 'shortcut';
}
```
</interfaces>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Create IconGrid component with CSS Grid layout</name>
  <files>src/renderer/components/IconGrid.vue</files>
  <action>
    Create src/renderer/components/IconGrid.vue with:
    - Template: div.icon-grid containing AppIcon components via v-for
    - Script setup with TypeScript:
      - Import AppIcon from './AppIcon.vue'
      - Props: apps (AppItem[]), title (string)
      - Emits: launch (app: AppItem)
      - CSS Grid styles: repeat(auto-fill, minmax(120px, 1fr)), gap 32px, padding 32px
      - Responsive: minmax(140px, 1fr) at 1280px+
      - max-width 1000px, centered with margin: 0 auto
  </action>
  <verify>
    <automated>npx vue-tsc --noEmit -p src/renderer/tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>IconGrid.vue compiles, uses CSS Grid with responsive breakpoints</done>
</task>

<task type="auto" tdd="false">
  <name>Task 2: Create AppIcon component with launch handling</name>
  <files>src/renderer/components/AppIcon.vue</files>
  <action>
    Create src/renderer/components/AppIcon.vue with:
    - Template: div.app-icon with img (96x96), span.app-name, error tooltip
    - Script setup with TypeScript:
      - Props: app (AppItem)
      - Reactive: exists (boolean, default true), showTooltip (boolean)
      - handleLaunch() function:
        - If type === 'url': call electronAPI.openUrl(app.path)
        - Else: checkPathExists first, if !exists show error tooltip and return
        - Call electronAPI.launchApp() or electronAPI.openUrl()
        - catch errors and show alert with error message
    - Styles:
      - .app-icon: flex column, align center, cursor pointer, padding 16px, border-radius 8px
      - hover: background-color #f5f5f5
      - img: 96x96, object-fit contain, margin-bottom 12px
      - .app-name: font-size 14px, color #666, text-align center, word-break break-word
      - .error-tooltip: red text, shown on hover when !exists
  </action>
  <verify>
    <automated>npx vue-tsc --noEmit -p src/renderer/tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>AppIcon.vue compiles, launches apps via IPC, shows error for missing targets</done>
</task>

<task type="auto" tdd="false">
  <name>Task 3: Create default icon placeholder</name>
  <files>public/default-icon.png</files>
  <action>
    Create a simple default icon image at public/default-icon.png:
    - 96x96 pixels
    - Simple gray/white placeholder icon (can be a simple SVG converted to PNG or base64)
    - If image creation tools unavailable, create a 1x1 pixel transparent PNG as temporary placeholder
    
    Alternative: Create public/icons/ directory with a simple SVG icon that can be used as fallback
  </action>
  <verify>
    <automated>ls -la public/default-icon.png 2>&1 || ls -la public/icons/ 2>&1</automated>
  </verify>
  <done>Default icon exists at public/default-icon.png or public/icons/ contains fallback</done>
</task>

</tasks>

<verification>
- IconGrid.vue and AppIcon.vue compile without TypeScript errors
- AppIcon launches apps correctly based on type (exe/url/shortcut)
- Missing path shows user-friendly error tooltip
- CSS Grid layout responsive across resolutions
</verification>

<success_criteria>
Users can click icons to launch applications. Missing applications show friendly visual error. Icon grid displays 96x96 icons with names.
</success_criteria>

<output>
After completion, create `.planning/phases/01-foundation-core-launch/04-SUMMARY.md`
</output>
