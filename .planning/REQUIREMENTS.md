# Requirements: 企业应用启动器 (ShineCanShortcut)

**Defined:** 2026-03-01
**Core Value:** 让员工从一个简洁界面快速访问所有工作所需应用，解决企业应用分散、难以查找的问题。

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### 应用启动 (LAUNCH)

- [x] **LAUNCH-01**: 用户点击图标可启动本地可执行程序 (.exe/.app)
- [x] **LAUNCH-02**: 用户点击图标可打开网页链接 (http/https)
- [x] **LAUNCH-03**: 用户点击图标可运行系统快捷方式 (.lnk/.desktop)
- [x] **LAUNCH-04**: 目标程序不存在时显示友好错误提示

### 图标展示 (DISPLAY)

- [x] **DISP-01**: 应用以图标 + 名称形式展示
- [ ] **DISP-02**: 每页展示不超过 8 个图标
- [ ] **DISP-03**: 支持多页展示和翻页浏览
- [x] **DISP-04**: 页面顶部显示固定大标题
- [x] **DISP-05**: 页面底部显示版权信息
- [ ] **DISP-06**: 图标可从程序文件自动提取
- [ ] **DISP-07**: 支持手动上传自定义图标

### 配置管理 (CONFIG)

- [x] **CONF-01**: 配置数据存储在本地
- [x] **CONF-02**: 修改配置需要密码验证
- [x] **CONF-03**: 配置数据原子写入防止损坏
- [ ] **CONF-04**: 支持编辑模式切换（查看/编辑）

### 可视化编辑 (EDIT)

- [ ] **EDIT-01**: 编辑模式下可拖拽调整图标位置
- [ ] **EDIT-02**: 可添加新应用图标
- [ ] **EDIT-03**: 可删除已有应用图标
- [ ] **EDIT-04**: 可修改应用名称、目标路径、图标
- [ ] **EDIT-05**: 可添加新页面
- [ ] **EDIT-06**: 可删除空页面
- [ ] **EDIT-07**: 编辑操作支持撤销/重做

### 跨平台支持 (PLATFORM)

- [x] **PLAT-01**: 支持 Windows 10/11 操作系统
- [ ] **PLAT-02**: 支持 Linux 操作系统 (Ubuntu/Debian)
- [x] **PLAT-03**: 支持 1280x720 到 1920x1080 分辨率

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### 搜索与分类 (SEARCH)

- **SRCH-01**: 支持搜索应用（中文/拼音/英文）
- **SRCH-02**: 支持按分类/分组筛选应用
- **SRCH-03**: 支持自定义分类标签

### 高级功能 (ADVANCED)

- **ADV-01**: 品牌定制（企业 Logo、主题色）
- **ADV-02**: 批量导入应用列表（JSON/CSV）
- **ADV-03**: 配置包导出导入
- **ADV-04**: 应用启动频率统计
- **ADV-05**: 智能排序（按使用频率）

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| macOS 支持 | 首期聚焦 Windows 和 Linux，降低复杂度 |
| 云端同步配置 | 增加架构复杂度，首期本地存储即可 |
| 用户权限分级 | 首期仅配置密码保护，足够满足企业需求 |
| 应用状态指示 | 需要进程监控，增加资源占用和复杂度 |
| 自动更新检测 | 需要维护应用版本数据库，跨平台复杂 |
| 应用内购买/付费 | 偏离核心功能，商业化不是首期目标 |
| 社交分享功能 | 企业环境不适合，配置导出导入即可满足 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| LAUNCH-01 | Phase 1 | Complete |
| LAUNCH-02 | Phase 1 | Complete |
| LAUNCH-03 | Phase 1 | Complete |
| LAUNCH-04 | Phase 1 | Complete |
| DISP-01 | Phase 1 | Complete |
| DISP-02 | Phase 4 | Pending |
| DISP-03 | Phase 4 | Pending |
| DISP-04 | Phase 1 | Complete |
| DISP-05 | Phase 1 | Complete |
| DISP-06 | Phase 4 | Pending |
| DISP-07 | Phase 4 | Pending |
| CONF-01 | Phase 2 | Pending |
| CONF-02 | Phase 2 | Pending |
| CONF-03 | Phase 2 | Pending |
| CONF-04 | Phase 2 | Pending |
| EDIT-01 | Phase 3 | Pending |
| EDIT-02 | Phase 3 | Pending |
| EDIT-03 | Phase 3 | Pending |
| EDIT-04 | Phase 3 | Pending |
| EDIT-05 | Phase 3 | Pending |
| EDIT-06 | Phase 3 | Pending |
| EDIT-07 | Phase 3 | Pending |
| PLAT-01 | Phase 1 | Complete |
| PLAT-02 | Phase 4 | Pending |
| PLAT-03 | Phase 1 | Complete |

**Coverage:**
- v1 requirements: 23 total
- Mapped to phases: 23
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-01*
*Last updated: 2026-03-01 after initial definition*
