# Phase 2: Configuration & Persistence - Context

**Gathered:** 2026-03-01
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段交付配置存储和密码保护功能：
- JSON 配置文件读写（单个文件）
- 原子写入机制（临时文件 + 重命名）
- SHA256 密码哈希存储
- 密码验证（原生对话框）
- 编辑模式切换（顶部菜单按钮）
- 配置文件存储在应用安装目录

**不交付**：
- 可视化编辑模式（Phase 3）
- 品牌定制（Phase 4）
- 批量导入导出（Phase 4）

</domain>

<decisions>
## Implementation Decisions

### 密码安全
- **密码存储**: SHA256 哈希 — 基础安全，足够满足企业环境需求
- **密码策略**: 简单密码，无长度限制 — 降低使用门槛
- **验证方式**: 系统原生对话框 — 标准体验

### 配置存储
- **配置文件格式**: 单 JSON 文件 — 简单直接
- **配置文件位置**: 应用安装目录 — 方便备份和管理
- **原子写入**: 临时文件 + 重命名 — 标准做法防止损坏

### UI/UX
- **编辑模式切换**: 顶部菜单栏按钮 — 明确可见
- **密码验证界面**: 系统原生对话框 — 不破坏应用整体风格

### Claude's Discretion
以下细节由 Claude 决定最佳实践：
- 配置文件具体路径命名
- SHA256 哈希库选择（Node.js crypto 内置模块）
- 编辑模式状态管理方式
- 密码输入错误提示方式

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- 已有配置 JSON 结构（Phase 1 创建）
- 已有 IPC 基础设施（Phase 1 创建）
- 已有 Vue 3 组件模式（Phase 1 创建）

### Established Patterns
- Electron IPC 请求 - 响应模式
- Vue 3 Composition API
- TypeScript 类型定义
- CSS Grid 布局

### Integration Points
- 需要扩展现有 IPC handlers 添加配置读写接口
- 需要在现有 App.vue 顶部添加编辑模式切换按钮
- 需要扩展 config.json 添加密码字段

</code_context>

<specifics>
## Specific Ideas

- 编辑模式按钮设计要明显，让用户清楚当前是否处于可编辑状态
- 密码验证失败时给出友好提示，但不暴露密码规则
- 配置文件路径要易于用户找到和备份

</specifics>

<deferred>
## Deferred Ideas

- **可视化编辑模式**: Phase 3 交付（拖拽管理图标）
- **品牌定制**: Phase 4 交付（Logo、主题色）
- **批量导入导出**: Phase 4 交付
- **多配置文件管理**: 后期需求，首期单文件足够
- **密码修改功能**: 首期仅验证，修改功能后期添加

</deferred>

---

*Phase: 02-configuration-persistence*
*Context gathered: 2026-03-01*
