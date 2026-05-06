/**
 * 模板库相关类型定义
 */

/**
 * 模板分类
 */
export interface TemplateCategory {
  /** 分类ID */
  id: string;
  /** 分类名称 */
  name: string;
  /** 分类下模板数量 */
  count: number;
}

/**
 * 模板项
 */
export interface TemplateItem {
  /** 模板ID */
  id: string;
  /** 模板名称 */
  name: string;
  /** 模板分类ID */
  categoryId: string;
  /** 模板分类名称 */
  categoryName: string;
  /** 模板描述 */
  description: string;
  /** 模板缩略图URL */
  thumbnail: string;
  /** 是否收藏 */
  isFavorite: boolean;
  /** 对应的路由名称，用于跳转到新建页面 */
  routeName: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
}

/**
 * 模板列表查询参数
 */
export interface TemplateListParams {
  /** 分类ID */
  categoryId?: string;
  /** 搜索关键词 */
  keyword?: string;
  /** 筛选分类 */
  filterCategory?: string;
}

/**
 * 模板列表响应
 */
export interface TemplateListResult {
  /** 模板列表 */
  list: TemplateItem[];
  /** 总数 */
  total: number;
}

/**
 * 切换收藏参数
 */
export interface ToggleTemplateFavoriteParams {
  id: string;
  isFavorite: boolean;
}
