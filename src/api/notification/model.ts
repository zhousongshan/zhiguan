/** 通知紧急程度 */
export enum NotificationUrgency {
  /** 普通 */
  NORMAL = 'normal',
  /** 加急 */
  URGENT = 'urgent',
  /** 特急 */
  VERY_URGENT = 'very_urgent',
}

/** 通知 Toast 展示样式（完成类用成功绿勾） */
export enum NotificationToastStyle {
  DEFAULT = 'default',
  SUCCESS = 'success',
}

/** 通知分类 */
export enum NotificationCategory {
  /** 资管任务 */
  ASSET_TASK = 'asset_task',
  /** 经营监测 */
  BUSINESS_MONITOR = 'business_monitor',
  /** 其他 */
  OTHER = 'other',
}

/** 通知项数据结构 */
export interface NotificationItem {
  /** 唯一标识 */
  id: string;
  /** 标题 */
  title: string;
  /** 分类 */
  category: NotificationCategory;
  /** 分类显示文本 */
  categoryText: string;
  /** 紧急程度 */
  urgency: NotificationUrgency;
  /** Toast 样式，缺省为默认（蓝/红图标） */
  toastStyle?: NotificationToastStyle;
  /** 截止时间（仅加急/特急有） */
  deadline?: string;
  /** 创建时间 */
  createdAt: string;
  /** 是否已读 */
  read?: boolean;
  /** 描述信息 */
  description?: string;
}

/** 获取通知列表返回值 */
export interface NotificationListResult {
  items: NotificationItem[];
  total: number;
}
