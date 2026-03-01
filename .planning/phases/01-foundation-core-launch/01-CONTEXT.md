# Phase 1: Foundation & Core Launch - Context

**Gathered:** 2026-03-01
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段交付 Electron 应用基础架构和核心启动功能：
- Electron 应用骨架（主进程 + 渲染进程）
- 安全 IPC 通信基础设施
- 基础图标网格展示（96x96 像素，Grid 布局）
- 应用启动服务（支持本地程序、网页链接、系统快捷方式）
- 窗口尺寸：最小 800x600，可拉伸
- 顶部可配置标题 + 底部可配置版权信息

**不交付**：
- 多页浏览（Phase 4）
- 可视化编辑模式（Phase 3）
- 配置密码保护（Phase 2）
- 图标自动提取（Phase 4）
- Linux 支持（Phase 4）

</domain>

<decisions>
## Implementation Decisions

### 技术栈
- **UI 框架**: Vue 3 + TypeScript
- **构建工具**: Webpack
- **布局方式**: CSS Grid
- **IPC 模式**: 请求 - 响应模式

### UI/UX
- **窗口尺寸**: 最小 800x600，支持用户拉伸
- **图标尺寸**: 96x96 像素
- **图标格式**: PNG（支持透明背景）
- **标题**: 从配置文件读取，支持企业定制
- **版权信息**: 从配置文件读取，支持定制
- **错误提示**: 视觉提示（图标变灰 + 悬停显示错误信息）
- **启动行为**: 点击图标直接启动，无需确认

### 数据存储
- **配置存储**: JSON 文件（简单直接，便于后期迁移到 electron-store）
- **配置文件位置**: 用户数据目录下的 config.json

### Claude's Discretion
以下细节由 Claude 决定最佳实践：
- 项目目录结构组织
- Vue 组件命名规范
- IPC 通道命名约定
- 错误处理具体实现方式
- 样式方案（CSS 模块/Scoped CSS）

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- 无（全新项目）

### Established Patterns
- 无（全新项目）

### Integration Points
- 需要在 Phase 1 建立基础架构，后续阶段基于此扩展

</code_context>

<specifics>
## Specific Ideas

- 图标网格参考手机桌面布局，但更简洁
- 错误提示采用温和的视觉反馈，不打断用户操作流程
- 配置文件设计需考虑后期扩展（密码、多页面等）

</specifics>

<deferred>
## Deferred Ideas

- **图标自动提取**: Phase 4 交付（从.exe/.lnk/.desktop 文件提取图标）
- **多页导航**: Phase 4 交付（翻页功能）
- **编辑模式**: Phase 3 交付（拖拽管理图标）
- **密码保护**: Phase 2 交付（配置修改需验证）
- **品牌定制完整功能**: Phase 4 交付（Logo、主题色）
- **Linux 支持**: Phase 4 交付（.desktop 文件解析）

</deferred>

---

*Phase: 01-foundation-core-launch*
*Context gathered: 2026-03-01*
