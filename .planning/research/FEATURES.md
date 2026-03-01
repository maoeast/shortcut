# Feature Research

**Domain:** Electron 企业应用启动器 (Desktop Application Launcher)
**Researched:** 2026-03-01
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| 点击图标启动程序 | 核心功能，用户基本期望 | LOW | 支持本地程序路径、URL 链接、系统快捷方式 |
| 图标网格展示 | 视觉化启动器的标准布局 | LOW | 需支持多种图标尺寸和间距配置 |
| 应用名称显示 | 用户需要识别每个图标 | LOW | 图标下方或悬停显示 |
| 多页浏览 | 应用数量超过单页容量 | MEDIUM | 需要页码指示器和翻页按钮 |
| 搜索功能 | 应用数量多时快速定位 | MEDIUM | 支持拼音、中文、英文搜索 |
| 分类/分组 | 企业应用通常按部门或功能分组 | MEDIUM | 支持自定义分类标签 |
| 配置持久化 | 用户期望配置保存后不丢失 | MEDIUM | 本地存储或云端同步 |
| 响应式布局 | 不同分辨率屏幕适配 | LOW | 至少支持 1280x720 到 1920x1080 |
| 错误处理 | 启动失败时给出提示 | LOW | 程序不存在或路径错误时友好提示 |
| 权限控制 | 企业环境需要防止随意修改 | MEDIUM | 普通员工 vs 管理员区分 |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| 可视化编辑模式 | 拖拽管理图标，降低配置门槛 | HIGH | 类似手机桌面的编辑体验，支持 undo/redo |
| 品牌定制 | 企业 Logo、主题色、标题定制 | MEDIUM | 增强企业归属感，支持导入导出配置包 |
| 图标自动提取 | 从程序文件自动获取图标 | MEDIUM | Windows 从 exe/lnk 提取，Linux 从 desktop 文件提取 |
| 撤销重做 | 编辑操作支持历史记录 | MEDIUM | 需要维护操作历史栈 |
| 页面模板 | 预设常用布局模板 | LOW | 快速创建标准页面结构 |
| 批量导入导出 | 一次性导入应用列表或导出配置 | MEDIUM | 支持 JSON、CSV 格式 |
| 应用状态指示 | 显示程序运行状态 | HIGH | 需要进程监控，增加复杂度 |
| 快捷方式预览 | 悬停显示应用详情 | LOW | 显示路径、描述、最后使用时间 |
| 使用统计 | 记录应用启动频率 | MEDIUM | 用于优化布局推荐，但涉及隐私 |
| 智能排序 | 按使用频率自动调整位置 | MEDIUM | 需要学习用户习惯算法 |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| 云端实时同步 | 多设备配置一致 | 增加架构复杂度，需要账号系统、冲突解决 | 首期本地存储，后期可选云同步插件 |
| 应用内购买/付费 | 商业化需求 | 偏离核心功能，增加支付合规成本 | 作为独立模块，不在启动器核心 |
| 社交分享 | 分享应用配置 | 企业环境不适合社交功能 | 配置包导出导入即可满足需求 |
| 自动更新检测 | 保持应用最新 | 需要维护应用版本数据库，跨平台复杂 | 依赖操作系统或程序自身更新机制 |
| 应用评论评分 | 帮助用户选择 | 企业环境不适用，且需要后端支持 | 管理员配置时添加内部备注即可 |
| 跨平台完全一致 | 用户体验统一 | Windows 和 Linux 程序机制差异大 | 允许平台特定配置，核心体验一致即可 |
| 实时协作编辑 | 多人同时配置 | 企业场景需求低，技术复杂度高 | 配置导出导入 + 版本历史足够 |

## Feature Dependencies

```
[点击启动程序]
    └──requires──> [图标展示]
                       └──requires──> [配置持久化]

[可视化编辑]
    └──requires──> [图标展示]
    └──requires──> [权限控制]
    └──enhances──> [点击启动程序]

[多页浏览]
    └──requires──> [配置持久化]
    └──enhances──> [图标展示]

[撤销重做]
    └──requires──> [可视化编辑]

[品牌定制]
    └──requires──> [配置持久化]

[图标自动提取]
    └──enhances──> [图标展示]
    └──requires──> [平台特定 API]

[搜索功能]
    └──requires──> [图标展示]
    └──enhances──> [多页浏览]

[应用状态指示]
    └──requires──> [点击启动程序]
    └──conflicts──> [轻量级设计]
```

### Dependency Notes

- **[点击启动程序] requires [图标展示]:** 用户需要看到图标才能点击，这是基础依赖
- **[可视化编辑] requires [权限控制]:** 编辑功能必须受保护，防止普通员工随意修改
- **[撤销重做] requires [可视化编辑]:** 只有编辑模式才需要撤销重做功能
- **[应用状态指示] conflicts with [轻量级设计]:** 进程监控会增加资源占用和复杂度

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] **点击图标启动程序** — 核心价值，没有这个就不是启动器
- [ ] **图标网格展示** — 视觉化界面的基础
- [ ] **应用名称显示** — 基本可用性需求
- [ ] **多页浏览** — 企业应用数量通常超过 8 个
- [ ] **配置持久化** — 配置必须保存
- [ ] **权限控制** — 企业环境刚需，防止员工误改
- [ ] **错误处理** — 启动失败时必须有提示

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] **搜索功能** — 应用数量超过 20 个时变得重要
- [ ] **分类/分组** — 用户反馈应用太多难以查找时添加
- [ ] **图标自动提取** — 提升配置体验，但非核心
- [ ] **可视化编辑模式** — 核心功能验证后添加
- [ ] **撤销重做** — 配合可视化编辑使用

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **品牌定制** — 需要标准化企业定制流程
- [ ] **批量导入导出** — 管理员高级需求
- [ ] **应用状态指示** — 增加复杂度，验证核心后再考虑
- [ ] **使用统计** — 涉及隐私，需谨慎处理
- [ ] **智能排序** — 需要足够用户数据训练

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| 点击图标启动程序 | HIGH | LOW | P1 |
| 图标网格展示 | HIGH | LOW | P1 |
| 应用名称显示 | HIGH | LOW | P1 |
| 多页浏览 | HIGH | MEDIUM | P1 |
| 配置持久化 | HIGH | MEDIUM | P1 |
| 权限控制 | HIGH | MEDIUM | P1 |
| 错误处理 | MEDIUM | LOW | P1 |
| 搜索功能 | MEDIUM | MEDIUM | P2 |
| 分类/分组 | MEDIUM | MEDIUM | P2 |
| 可视化编辑模式 | HIGH | HIGH | P2 |
| 图标自动提取 | MEDIUM | MEDIUM | P2 |
| 撤销重做 | MEDIUM | MEDIUM | P2 |
| 品牌定制 | MEDIUM | MEDIUM | P3 |
| 批量导入导出 | LOW | MEDIUM | P3 |
| 应用状态指示 | LOW | HIGH | P3 |
| 使用统计 | LOW | MEDIUM | P3 |
| 智能排序 | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Microsoft Start Menu | Rainmeter | Custom Enterprise Launchers | Our Approach |
|---------|---------------------|-----------|----------------------------|--------------|
| 图标展示 | 固定网格，不可定制 | 高度可定制但复杂 | 简单网格，有限定制 | 简洁网格 + 可视化编辑 |
| 多页支持 | 不支持分页 | 支持多桌面 | 部分支持 | 原生多页设计 |
| 权限控制 | 系统级权限 | 无权限控制 | 简单密码保护 | 密码保护 + 编辑模式分离 |
| 品牌定制 | 系统主题 | 完全定制 | 有限定制 | 企业 Logo+ 主题色快速配置 |
| 配置方式 | 系统设置 | 配置文件 | GUI 配置 | 可视化拖拽 + 属性编辑 |
| 跨平台 | Windows only | Windows only | 通常单平台 | Electron 跨 Windows/Linux |

## Sources

- Microsoft Windows Start Menu 功能分析
- Rainmeter 桌面定制工具功能研究
- 企业应用门户产品调研 (如 Workfront, Smartsheet)
- 开源启动器项目分析 (uTools, Wox, Flow Launcher)
- Electron 桌面应用最佳实践

---
*Feature research for: Electron 企业应用启动器*
*Researched: 2026-03-01*
