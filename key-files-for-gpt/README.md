# 资管系统关键文件

此目录包含资管数字化系统的关键代码文件，供AI阅读和理解系统结构与逻辑。

## 📁 目录结构

```
key-files-for-gpt/
├── package.json                          # 项目依赖和脚本配置
├── README.md                             # 本说明文件
├── docs/
│   └── 这个项目的skill说明.md           # 项目技能说明文档
└── src/
    ├── App.vue                           # 根组件
    ├── main.ts                           # 入口文件
    ├── api/
    │   ├── index.ts                      # 企业档案API
    │   ├── model.ts                      # 企业档案数据模型
    │   ├── index.ts                      # 资管任务API
    │   └── model.ts                      # 资管任务数据模型
    ├── router/
    │   ├── index.ts                      # 路由入口
    │   └── routes/modules/
    │       ├── investmentEnterpriseArchive.ts    # 企业档案路由
    │       ├── assetManagementTasks.ts           # 资管任务路由
    │       └── enterpriseOperationalMonitor.ts   # 业务监控路由
    └── views/
        ├── enterprise-archive/
        │   ├── list.vue                   # 企业档案列表页
        │   └── data.ts                    # 列表页配置（表格列、搜索表单）
        └── asset-management-tasks/
            ├── index.vue                  # 资管任务主页
            └── data.ts                    # 任务页配置
```

## 📋 核心业务模块

### 1. 企业档案 (`src/views/enterprise-archive/`)
- **list.vue**: 企业档案列表主页面
  - 树形表格展示企业信息
  - 支持搜索、筛选、排序、多选
  - 收藏、导出功能
- **data.ts**: 表格列配置、搜索表单配置

### 2. 资管任务 (`src/views/asset-management-tasks/`)
- **index.vue**: 资管任务主页面
  - 任务列表（进度条背景、滚动加载）
  - 今日事项（周视图）
  - 收藏/历史
  - 工作待办（多标签页）
- **data.ts**: 任务页数据配置

## 🧩 关键组件

系统基于 **Ant Design Vue** 封装了以下核心组件：
- `BasicTable`: 表格组件（支持搜索、分页、树形、排序）
- `BasicForm`: 表单组件（Schema配置）
- `BasicModal`: 弹窗组件

## 🔧 技术栈

- **框架**: Vue 3 + TypeScript
- **UI**: Ant Design Vue 4.x
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **构建工具**: Vite
- **包管理**: pnpm + Turborepo

## 📌 如何使用

将整个 `key-files-for-gpt` 目录上传给AI，它就能理解：
1. 项目整体结构和依赖
2. 核心页面的界面布局
3. 主要交互逻辑
4. API接口和数据模型

