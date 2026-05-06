import type { EnterpriseRatingDetail } from '../enterprise-rating/model';

import { BasicPageParams, BasicFetchResult } from '../model/baseModel';

/** 任务状态 */
export enum TaskStatus {
  /** 进行中 */
  PROCESSING = 'PROCESSING',
  /** 已完成 */
  COMPLETED = 'COMPLETED',
  /** 预警 */
  WARNING = 'WARNING',
  /** 超期限 */
  EXPIRED = 'EXPIRED',
}

/** 重要紧急程度 */
export enum ImportanceLevel {
  /** 一般 */
  NORMAL = '一般',
  /** 紧急 */
  URGENT = '紧急',
  /** 特急 */
  VERY_URGENT = '特急',
}

/** 是否督办 */
export enum IsSupervised {
  /** 是 */
  YES = '是',
  /** 否 */
  NO = '否',
}

/** 定期任务重复周期 */
export enum TaskRepeatCycle {
  /** 不重复 */
  NONE = 'NONE',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
  CUSTOM = 'CUSTOM',
}

/** 自定义重复频率单位（与 repeatCycle=CUSTOM 配合） */
export enum TaskRepeatUnit {
  DAY = 'DAY',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}

/** 资管任务业务类型 */
export enum TaskCategory {
  /** 企业档案 */
  ENTERPRISE_ARCHIVE = 'ENTERPRISE_ARCHIVE',
  /** 评分评级 */
  RATING = 'RATING',
  /** 财报上传 */
  FINANCIAL_REPORT_UPLOAD = 'FINANCIAL_REPORT_UPLOAD',
}

/**
 * @description: 获取任务状态统计响应
 */
export interface GetTaskStatusCountResult {
  [TaskStatus.PROCESSING]: number;
  [TaskStatus.COMPLETED]: number;
  [TaskStatus.WARNING]: number;
  [TaskStatus.EXPIRED]: number;
}

/**
 * @description: 附件
 */
export interface Attachment {
  /** id */
  id?: number;
  /** 文件名称 */
  name: string;
  /** 文件对象 */
  file?: File;
  /** 文件URL */
  url?: string;
  /** 创建时间 */
  createTime: string;
  /** 创建人 */
  uploader: string;
}

/**
 * @description: 子任务
 */
export interface Subtask {
  /** id（部分接口在嵌套列表里用 subtaskId 表示同一含义） */
  id?: number;
  /** 子任务 id（与 id 二选一，取决于接口序列化字段名） */
  subtaskId?: number;
  /** 部分后端 Java 风格字段 */
  subTaskId?: number;
  /** 部分后端 snake_case */
  subtask_id?: number;
  /** 任务名称 */
  name: string;
  /** 详情 */
  details: string;
  /** 权重分（百分比） */
  weight: number;
  /** 分派对象 */
  assignedTo: string;
  /** 重要紧急程度 */
  importanceLevel: ImportanceLevel;
  /** 是否督办 */
  isSupervised: IsSupervised;
  /** 时限 */
  timeLimit: [string, string];
  /** 定期重复周期 */
  repeatCycle?: TaskRepeatCycle;
  /** 自定义：每隔数值 */
  repeatInterval?: number;
  /** 自定义：单位 */
  repeatUnit?: TaskRepeatUnit;
  /** 任务状态 */
  status?: TaskStatus;
  /** 子任务附件（与主任务附件结构一致） */
  attachments?: Attachment[];
}

/**
 * @description: 任务
 */
export interface Task {
  /** id */
  id?: number;
  /** 任务名称 */
  name: string;
  /** 详情 */
  details: string;
  /** 分派对象 */
  assignedTo: string;
  /** 时限 */
  timeLimit: [string, string];
  /** 重要紧急程度 */
  importanceLevel: ImportanceLevel;
  /** 是否督办 */
  isSupervised: IsSupervised;
  /** 定期重复周期 */
  repeatCycle?: TaskRepeatCycle;
  /** 自定义：每隔数值 */
  repeatInterval?: number;
  /** 自定义：单位 */
  repeatUnit?: TaskRepeatUnit;
  /** 子任务 */
  subtasks: Subtask[];
  /** 附件 */
  attachments: Attachment[];
  /** 进度，0~100 */
  progress?: number;
  /** 任务状态 */
  status?: TaskStatus;
  /** 创建人 */
  createBy?: string;
  /** 创建时间 */
  createTime?: string;
  /** 备注 */
  remark?: string;
  /** 详情默认 */
  detailDefault?: string;
  /** 资管任务业务类型 */
  taskCategory?: TaskCategory;
  /** 与评分详情对齐的扩展展示数据（项目情况外各 Tab） */
  ratingDetail?: Partial<EnterpriseRatingDetail>;
}

/**
 * @description: 获取任务列表参数
 */
export interface GetTaskListParams extends BasicPageParams {
  /** 任务状态 */
  status?: TaskStatus;
}

/**
 * @description: 获取任务列表响应
 */
export interface GetTaskListResult extends BasicFetchResult<Task> {}

/**
 * @description: 创建任务参数
 */
export interface CreateTaskParams {
  /** 任务名称 */
  name: string;
  /** 详情 */
  details: string;
  /** 分派对象 */
  assignedTo: string;
  /** 时限 */
  timeLimit: [string, string];
  /** 重要紧急程度 */
  importanceLevel: ImportanceLevel;
  /** 是否督办 */
  isSupervised: IsSupervised;
  /** 定期重复周期 */
  repeatCycle?: TaskRepeatCycle;
  /** 自定义：每隔数值 */
  repeatInterval?: number;
  /** 自定义：单位 */
  repeatUnit?: TaskRepeatUnit;
  /** 子任务 */
  subtasks?: Subtask[];
  /** 附件 */
  attachments?: Attachment[];
  /** 进度，0~100 */
  progress?: number;
  /** 任务状态 */
  status?: TaskStatus;
  /** 备注 */
  remark?: string;
  /** 资管任务业务类型 */
  taskCategory?: TaskCategory;
}

/**
 * @description: 创建任务响应
 */
export interface CreateTaskResult {
  /** 任务id */
  id: number;
}

/**
 * @description: 编辑任务参数
 */
export interface UpdateTaskParams {
  /** 任务id */
  taskId: number;
  /** 任务名称 */
  name: string;
  /** 详情 */
  details: string;
  /** 分派对象 */
  assignedTo: string;
  /** 时限 */
  timeLimit: [string, string];
  /** 重要紧急程度 */
  importanceLevel: ImportanceLevel;
  /** 是否督办 */
  isSupervised: IsSupervised;
  /** 定期重复周期 */
  repeatCycle?: TaskRepeatCycle;
  /** 自定义：每隔数值 */
  repeatInterval?: number;
  /** 自定义：单位 */
  repeatUnit?: TaskRepeatUnit;
  /** 备注 */
  remark?: string;
  /** 资管任务业务类型 */
  taskCategory?: TaskCategory;
  /** 评分评级扩展详情（编辑态表单） */
  ratingDetail?: Partial<EnterpriseRatingDetail>;
}

/**
 * @description: 编辑任务响应
 */
export interface UpdateTaskResult {
  /** 是否成功 */
  success: boolean;
}

/**
 * @description: 获取任务详情参数
 */
export interface GetTaskDetailParams {
  /** 任务id */
  id: number;
}

/**
 * @description: 获取任务详情响应
 */
export interface GetTaskDetailResult extends Task {}

/**
 * @description: 创建子任务参数
 */
export interface CreateSubtaskParams {
  /** 任务id */
  taskId: number;
  /** 任务名称 */
  name: string;
  /** 详情 */
  details: string;
  /** 权重分（百分比） */
  weight: number;
  /** 分派对象 */
  assignedTo: string;
  /** 重要紧急程度 */
  importanceLevel: ImportanceLevel;
  /** 是否督办 */
  isSupervised: IsSupervised;
  /** 时限 */
  timeLimit: [string, string];
  /** 定期重复周期 */
  repeatCycle?: TaskRepeatCycle;
  /** 自定义：每隔数值 */
  repeatInterval?: number;
  /** 自定义：单位 */
  repeatUnit?: TaskRepeatUnit;
  /** 子任务附件（前端草稿，后端按需持久化） */
  attachments?: Attachment[];
}

/**
 * @description: 创建子任务响应
 */
export interface CreateSubtaskResult {
  /** 子任务id */
  id: number;
}

/**
 * @description: 删除子任务参数
 */
export interface DeleteSubtaskParams {
  /** 任务id */
  taskId: number;
  /** 子任务id */
  subtaskId: number;
}

/**
 * @description: 删除子任务响应
 */
export interface DeleteSubtaskResult {
  /** 是否成功 */
  success: boolean;
}

/**
 * @description: 更新子任务参数
 */
export interface UpdateSubtaskParams {
  /** 任务id */
  taskId: number;
  /** 子任务id */
  subtaskId: number;
  /** 任务名称 */
  name?: string;
  /** 详情 */
  details?: string;
  /** 权重分（百分比） */
  weight?: number;
  /** 分派对象 */
  assignedTo?: string;
  /** 重要紧急程度 */
  importanceLevel?: ImportanceLevel;
  /** 是否督办 */
  isSupervised?: IsSupervised;
  /** 时限 */
  timeLimit?: [string, string];
  /** 定期重复周期 */
  repeatCycle?: TaskRepeatCycle;
  /** 自定义：每隔数值 */
  repeatInterval?: number;
  /** 自定义：单位 */
  repeatUnit?: TaskRepeatUnit;
  /** 子任务状态 */
  status?: TaskStatus;
  /** 子任务附件（前端草稿，后端按需持久化） */
  attachments?: Attachment[];
}

/**
 * @description: 更新子任务响应
 */
export interface UpdateSubtaskResult {
  /** 是否成功 */
  success: boolean;
}

/**
 * @description: 上传任务附件参数
 */
export interface UploadTaskAttachmentParams {
  /** 任务id */
  taskId: number;
  /** 文件对象 */
  file: File;
  /** 文件名 */
  filename?: string;
}

/**
 * @description: 上传任务附件响应
 */
export interface UploadTaskAttachmentResult {
  /** 附件id */
  id: number;
  /** 文件名称 */
  name: string;
  /** 文件URL */
  url: string;
  /** 创建人 */
  uploader: string;
  /** 创建时间 */
  createTime: string;
}

/**
 * @description: 删除任务附件参数
 */
export interface DeleteTaskAttachmentParams {
  /** 任务id */
  taskId: number;
  /** 附件id */
  attachmentId: number;
}

/**
 * @description: 删除任务附件响应
 */
export interface DeleteTaskAttachmentResult {
  /** 是否成功 */
  success: boolean;
}

/**
 * @description: 获取今日事项列表参数
 */
export interface GetTodayEventsParams {
  /** 日期，格式：YYYY-MM-DD */
  date: string;
}

/**
 * @description: 今日事项事件
 */
export interface TodayEvent {
  /** id */
  id: number;
  /** 日期，格式：YYYY-MM-DD */
  time: string;
  /** 开始时间，格式：HH:mm */
  startTime: string;
  /** 标题 */
  title: string;
  /** 描述 */
  description: string;
}

/**
 * @description: 获取今日事项列表响应
 */
export interface GetTodayEventsResult extends BasicFetchResult<TodayEvent> {}

/** 公司状态 */
export enum CompanyStatus {
  /** 优秀 */
  EXCELLENT = '优秀',
  /** 风险 */
  RISK = '风险',
  /** 安全 */
  SAFE = '安全',
  /** 响应 */
  RESPONSE = '响应',
}

/**
 * @description: 获取收藏的公司列表参数
 */
export interface GetFavoriteCompanyListParams extends BasicPageParams {
  /** 公司状态 */
  status?: CompanyStatus;
}

/**
 * @description: 收藏的公司
 */
export interface FavoriteCompany {
  /** 公司id */
  id: number;
  /** 公司名称 */
  name: string;
  /** 公司状态 */
  status: CompanyStatus;
}

/**
 * @description: 获取收藏公司列表响应
 */
export interface GetFavoriteCompanyListResult extends BasicFetchResult<FavoriteCompany> {}

/** 工作状态 */
export enum WorkStatus {
  /** 待处理 */
  PENDING = 'pending',
  /** 进行中 */
  PROCESSING = 'processing',
  /** 已办结 */
  COMPLETED = 'completed',
  /** 抄送我 */
  COPIED = 'copied',
  /** 预警 */
  WARNING = 'warning',
}

/** 工作优先级 */
export enum WorkPriority {
  /** 特急 */
  URGENT = '特急',
  /** 紧急 */
  EMERGENCY = '紧急',
  /** 普通 */
  NORMAL = '普通',
}

/**
 * @description: 工作项
 */
export interface WorkItem {
  /** id */
  id: number;
  /** 标题 */
  title: string;
  /** 优先级 */
  priority: WorkPriority;
  /** 工作状态 */
  status: WorkStatus;
}

/**
 * @description: 获取工作列表参数
 */
export interface GetWorkListParams extends BasicPageParams {
  /** 工作状态 */
  status?: WorkStatus;
}

/**
 * @description: 获取工作列表响应
 */
export interface GetWorkListResult extends BasicFetchResult<WorkItem> {}

/**
 * @description: 获取工作状态统计响应
 */
export interface GetWorkStatusCountResult {
  [WorkStatus.PENDING]: number;
  [WorkStatus.PROCESSING]: number;
  [WorkStatus.COMPLETED]: number;
  [WorkStatus.COPIED]: number;
  [WorkStatus.WARNING]: number;
}
