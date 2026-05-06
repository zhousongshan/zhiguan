# 资管数字化系统 - 完整关键文件

此目录包含资管数字化系统的所有关键代码文件，供AI阅读和理解系统结构、界面布局、交互逻辑和数据模型。

---

## 📁 目录结构

```
complete-key-files-for-gpt/
├── package.json                          # 项目依赖和脚本配置
├── README.md                             # 本说明文档
├── docs/                                 # 项目文档目录
│   └── 这个项目的skill说明.md
├── mock/                                 # 模拟数据目录
│   ├── demo/
│   │   ├── enterprise-archive.ts         # 企业档案 mock 数据
│   │   ├── enterprise-rating.ts          # 企业评级 mock 数据
│   │   ├── business-monitor.ts           # 业务监控 mock 数据
│   │   └── asset-management-tasks.ts     # 资管任务 mock 数据
│   └── ...
└── src/
    ├── App.vue                           # 根组件
    ├── main.ts                           # 入口文件
    ├── api/                              # API接口定义
    │   ├── enterprise-archive/           # 企业档案API（含adapters适配器）
    │   │   ├── index.ts
    │   │   ├── model.ts
    │   │   └── adapters/
    │   ├── enterprise-rating/            # 企业评级API（含adapters适配器）
    │   │   ├── index.ts
    │   │   ├── model.ts
    │   │   └── adapters/
    │   ├── business-monitor/             # 业务监控API
    │   │   ├── index.ts
    │   │   └── model.ts
    │   ├── asset-management-tasks/       # 资管任务API
    │   │   ├── index.ts
    │   │   └── model.ts
    │   └── ...
    ├── components/                       # 组件库
    │   ├── AiAssistant/                  # AI助手组件（侧边栏）
    │   │   ├── AiAssistantButton.vue
    │   │   ├── AiAssistantPanel.vue
    │   │   ├── AiAssistantSidebar.vue
    │   │   └── index.ts
    │   ├── Table/                        # 表格组件
    │   │   ├── BasicTable.vue
    │   │   ├── hooks/
    │   │   └── types/
    │   ├── Form/                         # 表单组件
    │   │   ├── BasicForm.vue
    │   │   ├── hooks/
    │   │   └── types/
    │   ├── Modal/                        # 弹窗组件
    │   │   ├── BasicModal.vue
    │   │   ├── hooks/
    │   │   └── ...
    │   ├── Menu/                         # 菜单组件
    │   │   ├── BasicMenu.vue
    │   │   └── ...
    │   ├── Application/                  # 应用相关组件
    │   │   ├── AppLogo.vue
    │   │   ├── AppProvider.vue
    │   │   └── ...
    │   ├── Basic/                        # 基础组件
    │   │   ├── BasicEchart.vue
    │   │   └── ...
    │   └── ...
    ├── router/                           # 路由配置
    │   ├── index.ts
    │   ├── routes/
    │   │   ├── index.ts
    │   │   └── modules/
    │   │       ├── investmentEnterpriseArchive.ts      # 企业档案路由
    │   │       ├── enterpriseOperationalMonitor.ts    # 业务监控路由
    │   │       ├── assetManagementTasks.ts            # 资管任务路由
    │   │       └── ...
    │   ├── guard/                        # 路由守卫
    │   ├── menus/                        # 菜单配置
    │   └── helper/
    └── views/                            # 页面组件
        ├── asset-management-tasks/       # 资管任务模块（最高优先级）
        │   ├── index.vue                 # 工作台首页
        │   ├── detail.vue                # 任务详情页
        │   ├── data.ts
        │   ├── hooks/                    # 任务相关hooks
        │   │   ├── useTaskModalAssignees.ts
        │   │   ├── useTaskModalDeadline.ts
        │   │   ├── useTaskModalLifecycle.ts
        │   │   ├── useTaskModalRepeatCycle.ts
        │   │   ├── useTaskModalState.ts
        │   │   ├── useTaskModalSubtasks.ts
        │   │   ├── useTaskModalUploads.ts
        │   │   └── index.ts
        │   └── components/               # 任务相关子组件
        │       ├── TaskModal.vue         # 任务弹窗
        │       ├── SubtaskDraftForm.vue  # 子任务表单
        │       ├── AssetTaskFinancialReportPlaceholder.vue
        │       └── AssetTaskRatingDetailTabs.vue
        ├── enterprise-archive/           # 企业档案模块（最高优先级）
        │   ├── list.vue                  # 企业列表页
        │   ├── detail.vue                # 企业详情页
        │   ├── new.vue                   # 新建企业页
        │   ├── meeting-detail.vue        # 会议详情页
        │   ├── financial-report.vue      # 财务报表页
        │   ├── data.ts
        │   └── components/               # 档案相关子组件
        │       ├── EnterpriseArchiveNewForm.vue
        │       ├── CompanySelector.vue
        │       ├── UserSelector.vue
        │       ├── TableSelectModal.vue
        │       ├── ShareholderTab.vue   # 股东信息Tab
        │       ├── OperatingTab.vue     # 管理信息Tab
        │       ├── MeetingTab.vue       # 会议Tab
        │       ├── MilestoneTab.vue     # 里程碑Tab
        │       ├── SpecialClauseTab.vue # 特殊条款Tab
        │       ├── DocumentTab.vue      # 文档Tab
        │       └── EditableTable.vue
        ├── enterprise-rating/            # 企业评级模块（最高优先级）
        │   ├── index.vue
        │   ├── list.vue                  # 评级列表页
        │   ├── detail.vue                # 评级详情页
        │   ├── new.vue                   # 申报/新建页
        │   ├── history.vue               # 历史记录页
        │   ├── data.ts
        │   └── components/
        │       ├── ListDashboard.vue     # 列表仪表板
        │       └── list-dashboard-charts/
        │           ├── FullEnterpriseRoseChart.vue
        │           ├── SubsidiaryCompositionDonutChart.vue
        │           ├── SubsidiaryDistributionBarChart.vue
        │           ├── SecondaryManagementBarChart.vue
        │           ├── TertiaryBelowBarChart.vue
        │           ├── EquityDistributionBarChart.vue
        │           └── EquityCompositionDonutChart.vue
        └── business-monitor/             # 业务监控模块（最高优先级）
            ├── index.vue                 # 监控首页
            ├── list.vue                  # 列表页
            ├── detail.vue                # 详情页
            ├── history.vue               # 历史页
            ├── data.ts
            ├── mockScreenData.ts
            ├── groupScreenUi.ts
            ├── investmentTableForm.ts
            ├── investmentToolbarOptions.ts
            ├── historyOperationTableColumns.ts
            ├── historyOperationTableMock.ts
            ├── chartScreenOptions.ts
            ├── useInvertedFoldableValueMatrix.ts
            ├── invertedFoldableIndicatorPeriods.ts
            ├── invertedFoldableIndicatorTypes.ts
            ├── invertedFoldableIndicatorMock.ts
            ├── invertedFoldableBalanceSheetMock.ts
            ├── invertedFoldableProfitStatementMock.ts
            ├── invertedFoldableCashFlowMock.ts
            ├── invertedFoldableTableScroll.ts
            ├── invertedFoldableSpinShell.less
            └── components/
                ├── screen/
                │   ├── ScreenPageHeader.vue
                │   ├── ScreenKpiCards.vue
                │   ├── ScreenInvestmentSection.vue
                │   ├── ScreenOperationsAssetRow.vue
                │   ├── ScreenCompareScatterBlock.vue
                │   ├── ScreenDirectSubsBar.vue
                │   └── ScreenRankingDual.vue
                ├── BusinessOperationPanel.vue
                ├── CapabilityPanel.vue
                ├── HistoryOperationChart.vue
                ├── InvertedFoldableBalanceSheetTable.vue
                ├── InvertedFoldableCashFlowTable.vue
                ├── InvertedFoldableIndicatorTable.vue
                ├── InvertedFoldableProfitStatementTable.vue
                ├── InvertedFoldableTransposedTable.vue
                └── InvertedFoldableTableLoading.vue
```

---

## 📋 优先级说明

### 🔥 最高优先级（核心业务模块）

#### 1. 资管任务 - `src/views/asset-management-tasks/`
- **工作台首页** (`index.vue`)：任务列表、今日事项、收藏/历史、工作待办
  - 任务卡片（带进度条背景）
  - 今日事项日历选择
  - 收藏/历史标签页切换
  - 工作待办多标签页（待处理/进行中/已完成/抄送我/预警）
- **任务详情页** (`detail.vue`)
- **任务弹窗** (`components/TaskModal.vue`)
- **子任务表单** (`components/SubtaskDraftForm.vue`)
- **附件上传**、**执行按钮** 等功能
- **相关Hooks** (`hooks/`)：处理任务分配、截止时间、生命周期、重复周期、状态、子任务、上传

#### 2. 企业档案 - `src/views/enterprise-archive/`
- **企业列表页** (`list.vue`)：树形表格展示、复选、筛选、排序、搜索、收藏、导出
- **企业详情页** (`detail.vue`)
- **新建企业页** (`new.vue`)
- **财务报表页** (`financial-report.vue`)
- **会议详情页** (`meeting-detail.vue`)
- **多标签页内容**：
  - 股东信息 (`ShareholderTab.vue`)
  - 管理信息 (`OperatingTab.vue`)
  - 会议记录 (`MeetingTab.vue`)
  - 里程碑 (`MilestoneTab.vue`)
  - 特殊条款 (`SpecialClauseTab.vue`)
  - 文档管理 (`DocumentTab.vue`)

#### 3. 企业评级 - `src/views/enterprise-rating/`
- **评级列表页** (`list.vue`)
- **评级详情页** (`detail.vue`)
- **申报/新建页** (`new.vue`)
- **历史记录页** (`history.vue`)
- **评分结果**、**附加分**、**工作计划**
- **仪表板图表**：
  - 玫瑰图、圆环图、柱状图、散点图等
  - 股权分布、子公司构成、管理层级等

#### 4. 业务监控 - `src/views/business-monitor/`
- **监控首页** (`index.vue`)：大屏展示、KPI卡片、图表
- **列表页** (`list.vue`)
- **详情页** (`detail.vue`)
- **历史经营情况** (`history.vue`)
- **财务指标图表**：
  - 资产负债表
  - 利润表
  - 现金流量表
  - 指标对比
  - 历史操作记录图表

---

### ⬆️ 高优先级（基础组件和API）

#### 5. 公共组件 - `src/components/`
- **表格组件** (`Table/`)：BasicTable（支持搜索、分页、树形、排序、筛选）
- **表单组件** (`Form/`)：BasicForm（Schema配置、多种控件）
- **弹窗组件** (`Modal/`)：BasicModal（支持拖拽、全屏）
- **AI助手组件** (`AiAssistant/`)：
  - AiAssistantSidebar（侧边栏）
  - AiAssistantButton（入口按钮）
  - AiAssistantPanel（面板）
- **菜单组件** (`Menu/`)：BasicMenu（左侧导航）
- **应用组件** (`Application/`)：
  - AppLogo、AppProvider、AppSearch、AppLocalePicker、AppDarkModeToggle
- **图表组件** (`Basic/BasicEchart.vue`)
- **抽屉组件** (`Drawer/BasicDrawer.vue`)
- **其他组件**：Excel导入导出、PDF预览、Markdown编辑器等

#### 6. API接口 - `src/api/`
- **企业档案API** (`enterprise-archive/`)：包含 adapters 适配器
- **企业评级API** (`enterprise-rating/`)：包含 adapters 适配器
- **业务监控API** (`business-monitor/`)
- **资管任务API** (`asset-management-tasks/`)

---

### 🟡 中优先级（Mock数据和路由）

#### 7. Mock数据 - `mock/demo/`
- `enterprise-archive.ts`：企业档案模拟数据
- `enterprise-rating.ts`：企业评级模拟数据
- `business-monitor.ts`：业务监控模拟数据
- `asset-management-tasks.ts`：资管任务模拟数据

#### 8. 路由配置 - `src/router/`
- `routes/index.ts`：路由入口
- `routes/modules/`：各模块路由配置
- `guard/`：路由守卫（权限、状态、参数菜单）
- `menus/`：菜单配置
- `helper/`：路由和菜单辅助函数

---

### 📦 其他关键文件
- `package.json`：项目依赖、脚本命令
- `src/App.vue`：根组件
- `src/main.ts`：入口文件
- `docs/`：项目文档

---

## 🎯 如何使用

将整个 `complete-key-files-for-gpt` 目录上传给AI，AI就能理解：
1. ✅ 系统整体架构和技术栈
2. ✅ 4个核心业务模块的完整界面布局
3. ✅ 所有交互逻辑和用户操作流程
4. ✅ API接口定义和数据模型
5. ✅ 公共组件库和复用机制
6. ✅ Mock数据和页面展示逻辑
7. ✅ 路由配置和菜单结构
8. ✅ AI助手的实现方式

---

## 🛠 技术栈

- **框架**：Vue 3 + TypeScript
- **UI组件库**：Ant Design Vue 4.x
- **状态管理**：Pinia
- **路由**：Vue Router 4
- **构建工具**：Vite
- **包管理**：pnpm + Turborepo
- **图表**：ECharts
- **编辑器**：Tinymce、Vditor
- **其他**：Day.js、Axios等

---

## 📌 注意事项

- 项目没有单独的 `src/layout/` 目录，布局相关功能在 `src/components/Menu/` 和 `src/components/Application/` 中实现
- AI助手组件在 `src/components/AiAssistant/` 中，通过侧边栏展示
- 所有业务模块的API都有对应的 `model.ts` 定义数据结构
- 部分模块有 `adapters/` 目录，用于前后端数据适配
