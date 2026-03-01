---
phase: 01-foundation-core-launch
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [package.json, tsconfig.json, webpack.config.js, src/main/tsconfig.json, src/renderer/tsconfig.json]
autonomous: true
requirements: [PLAT-01, PLAT-03]

must_haves:
  truths:
    - "Project builds successfully with TypeScript"
    - "Electron app launches and displays a window"
    - "Webpack bundles main and renderer processes correctly"
  artifacts:
    - path: "package.json"
      provides: "Project dependencies and scripts"
      contains: "electron, vue, typescript, webpack"
    - path: "tsconfig.json"
      provides: "Root TypeScript configuration"
      contains: "compilerOptions"
    - path: "webpack.config.js"
      provides: "Build configuration for Electron"
      exports: ["main config", "renderer config"]
  key_links:
    - from: "webpack.config.js"
      to: "package.json"
      via: "build scripts"
      pattern: "webpack --config"
---

<objective>
Set up Electron + Vue 3 + TypeScript project scaffold with Webpack build configuration.

Purpose: Establish the foundation for secure Electron application with proper TypeScript support and multi-process build.
Output: Working project structure with build scripts, TypeScript configuration, and Webpack setup for main/renderer processes.
</objective>

<execution_context>
@/home/maodong/.config/opencode/get-shit-done/workflows/execute-plan.md
@/home/maodong/.config/opencode/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/01-foundation-core-launch/01-RESEARCH.md
</context>

<interfaces>
<!-- Key types and contracts from research. Executor should use these directly. -->

From RESEARCH.md - Project structure:
```
src/
  main/        - Main process (Electron backend)
  renderer/    - Renderer process (Vue 3 frontend)
dist/          - Built files
```

From RESEARCH.md - Required dependencies:
```json
{
  "devDependencies": {
    "electron": "^35.x",
    "webpack": "^5.x",
    "typescript": "^5.x",
    "vue": "^3.5+",
    "vue-tsc": "^2.x"
  }
}
```
</interfaces>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Initialize project with package.json and dependencies</name>
  <files>package.json</files>
  <action>
    Create package.json with:
    - name: "shinecanshortcut", version: "0.1.0", description: "企业应用启动器"
    - scripts: { "dev": "concurrently \"npm run dev:renderer\" \"wait-on dist/index.html && electron .\"", "dev:renderer": "webpack --mode development --watch", "build": "webpack --mode production", "electron:build": "npm run build && electron-builder", "type-check": "vue-tsc --noEmit" }
    - devDependencies: electron@latest, webpack@latest, webpack-cli@latest, typescript@latest, vue@latest, vue-loader@latest, @vue/compiler-sfc@latest, vue-tsc@latest, concurrently@latest, wait-on@latest, electron-builder@latest, cross-env@latest
    - main: "dist/main/main.js"
    
    Run npm install after creating package.json
  </action>
  <verify>
    <automated>npm run type-check --dry-run 2>&1 | head -5</automated>
  </verify>
  <done>package.json created with all dependencies, npm install completes successfully</done>
</task>

<task type="auto" tdd="false">
  <name>Task 2: Create TypeScript configuration files</name>
  <files>tsconfig.json, src/main/tsconfig.json, src/renderer/tsconfig.json</files>
  <action>
    Create root tsconfig.json with:
    - compilerOptions: { target: "ES2022", module: "ESNext", moduleResolution: "node", strict: true, esModuleInterop: true, skipLibCheck: true, forceConsistentCasingInFileNames: true, resolveJsonModule: true, outDir: "./dist" }
    - include: ["src/**/*"], exclude: ["node_modules"]
    
    Create src/main/tsconfig.json extending root config:
    - compilerOptions: { module: "CommonJS", outDir: "../../dist/main" }
    - include: ["../main/**/*"]
    
    Create src/renderer/tsconfig.json extending root config:
    - compilerOptions: { module: "ESNext", outDir: "../../dist/renderer", types: ["vue", "webpack-env"] }
    - include: ["../renderer/**/*"]
  </action>
  <verify>
    <automated>npx tsc --noEmit -p tsconfig.json 2>&1 | head -10</automated>
  </verify>
  <done>All three tsconfig.json files created with correct module settings for main (CommonJS) and renderer (ESNext)</done>
</task>

<task type="auto" tdd="false">
  <name>Task 3: Create Webpack configuration for Electron multi-process build</name>
  <files>webpack.config.js</files>
  <action>
    Create webpack.config.js exporting two configurations:
    
    1. mainConfig:
       - entry: "./src/main/main.ts", target: "electron-main"
       - module rules: ts-loader for .ts files
       - output: { filename: "main.js", path: path.resolve(__dirname, "dist/main") }
       - resolve: { extensions: [".ts", ".js"] }
    
    2. rendererConfig:
       - entry: "./src/renderer/main.ts", target: "electron-renderer"
       - module rules: ts-loader for .ts, vue-loader for .vue
       - output: { filename: "renderer.js", path: path.resolve(__dirname, "dist/renderer") }
       - resolve: { extensions: [".ts", ".vue", ".js"] }
       - plugins: [HtmlWebpackPlugin with template: "./src/renderer/index.html"]
    
    Export both as array: module.exports = (env, argv) => [mainConfig, rendererConfig]
  </action>
  <verify>
    <automated>npm run build 2>&1 | tail -20</automated>
  </verify>
  <done>Webpack config created, npm run build completes without errors, dist/main/main.js and dist/renderer/renderer.js exist</done>
</task>

</tasks>

<verification>
- npm run type-check passes with no TypeScript errors
- npm run build completes successfully
- dist/main/main.js exists
- dist/renderer/renderer.js exists (or will exist once main.ts created)
</verification>

<success_criteria>
Project scaffold complete with TypeScript, Webpack, and Electron dependencies configured. Build pipeline functional.
</success_criteria>

<output>
After completion, create `.planning/phases/01-foundation-core-launch/01-SUMMARY.md`
</output>
