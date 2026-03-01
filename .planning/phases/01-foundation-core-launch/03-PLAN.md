---
phase: 01-foundation-core-launch
plan: 03
type: execute
wave: 2
depends_on: [01]
files_modified: [src/renderer/main.ts, src/renderer/App.vue, src/renderer/index.html]
autonomous: true
requirements: [DISP-01, DISP-04, DISP-05, PLAT-03]

must_haves:
  truths:
    - "Vue 3 app renders in Electron window"
    - "Icon grid displays applications from config"
    - "Title and copyright render from config"
  artifacts:
    - path: "src/renderer/main.ts"
      provides: "Vue app entry point"
      contains: "createApp, App.vue"
    - path: "src/renderer/App.vue"
      provides: "Root component with layout"
      contains: "header, main, footer, IconGrid"
    - path: "src/renderer/index.html"
      provides: "HTML template for renderer"
      contains: "div#app"
  key_links:
    - from: "src/renderer/main.ts"
      to: "src/renderer/App.vue"
      via: "import and mount"
      pattern: "import.*App.*from.*App.vue"
    - from: "src/renderer/App.vue"
      to: "src/renderer/components/IconGrid.vue"
      via: "component import"
      pattern: "import.*IconGrid"
---

<objective>
Create Vue 3 renderer process entry point and root component with responsive layout.

Purpose: Display application UI with header, icon grid, and footer following the 96x96 icon specification and responsive layout requirements.
Output: Working Vue 3 application with CSS Grid layout that adapts to resolutions from 1280x720 to 1920x1080.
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
<!-- Key component contracts. Executor uses these directly. -->

From RESEARCH.md - AppItem type:
```typescript
interface AppItem {
  id: string;
  name: string;
  path: string;
  icon: string;
  type: 'exe' | 'url' | 'shortcut';
}
```

From RESEARCH.md - AppConfig type:
```typescript
interface AppConfig {
  apps: AppItem[];
  title: string;
  copyright: string;
}
```
</interfaces>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Create renderer entry point and HTML template</name>
  <files>src/renderer/main.ts, src/renderer/index.html</files>
  <action>
    Create src/renderer/index.html:
    - Standard HTML5 boilerplate
    - div#app as mount point
    - Link to built CSS if needed
    
    Create src/renderer/main.ts:
    - Import { createApp } from 'vue'
    - Import App from './App.vue'
    - createApp(App).mount('#app')
    - Use TypeScript with proper typing
  </action>
  <verify>
    <automated>npx tsc --noEmit -p src/renderer/tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>Renderer entry compiles, index.html has #app mount point</done>
</task>

<task type="auto" tdd="false">
  <name>Task 2: Create root App.vue component with responsive layout</name>
  <files>src/renderer/App.vue</files>
  <action>
    Create src/renderer/App.vue with:
    - Template: header (h1 title), main (IconGrid component), footer (copyright)
    - Script setup with TypeScript:
      - Import IconGrid from './components/IconGrid.vue'
      - Reactive state: title, copyright, apps (AppItem[])
      - onMounted lifecycle hook calling loadConfig() via window.electronAPI.getConfig()
      - Error handling for config load failures
    - Styles:
      - .app-container: flex column, height 100vh, font-family system
      - .app-header: padding 24px, center text, border-bottom
      - .main-content: flex 1, overflow-y auto, padding 32px
      - .app-footer: padding 16px, center text, border-top, color #999, font-size 12px
      - h1: margin 0, font-size 28px, color #333
  </action>
  <verify>
    <automated>npx vue-tsc --noEmit -p src/renderer/tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>App.vue compiles with TypeScript, imports IconGrid, loads config on mount</done>
</task>

<task type="auto" tdd="false">
  <name>Task 3: Create default configuration file</name>
  <files>src/config/config.json</files>
  <action>
    Create src/config/config.json with sample data for testing:
    ```json
    {
      "apps": [
        {
          "id": "1",
          "name": "记事本",
          "path": "C:\\Windows\\System32\\notepad.exe",
          "icon": "/icons/notepad.png",
          "type": "exe"
        },
        {
          "id": "2",
          "name": "计算器",
          "path": "C:\\Windows\\System32\\calc.exe",
          "icon": "/icons/calc.png",
          "type": "exe"
        },
        {
          "id": "3",
          "name": "百度",
          "path": "https://www.baidu.com",
          "icon": "/icons/baidu.png",
          "type": "url"
        }
      ],
      "title": "企业应用启动器",
      "copyright": "© 2026 ShineCanShortcut. All rights reserved."
    }
    ```
  </action>
  <verify>
    <automated>node -e "JSON.parse(require('fs').readFileSync('src/config/config.json'))" && echo "Valid JSON"</automated>
  </verify>
  <done>Default config.json created with valid JSON structure and 3 sample apps</done>
</task>

</tasks>

<verification>
- npm run build completes with renderer bundle created
- TypeScript compilation succeeds for renderer process
- App.vue uses IconGrid component
- Config structure matches AppConfig interface
</verification>

<success_criteria>
Vue 3 renderer functional with responsive layout. Root component properly structured with header, main content area, and footer.
</success_criteria>

<output>
After completion, create `.planning/phases/01-foundation-core-launch/03-SUMMARY.md`
</output>
