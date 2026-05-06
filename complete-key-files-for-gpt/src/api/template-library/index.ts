/**
 * 模板库API接口
 */
import { defHttp } from '@/utils/http/axios';
import type {
  TemplateCategory,
  TemplateListParams,
  TemplateListResult,
  ToggleTemplateFavoriteParams,
} from './model';

enum Api {
  GetTemplateCategories = '/api/template-library/getCategories',
  GetTemplateList = '/api/template-library/getList',
  ToggleTemplateFavorite = '/api/template-library/toggleFavorite',
}

/**
 * @description: 获取模板分类列表
 */
export const getTemplateCategoriesApi = () => {
  return defHttp.get<TemplateCategory[]>({ url: Api.GetTemplateCategories });
};

/**
 * @description: 获取模板列表
 */
export const getTemplateListApi = (params: TemplateListParams) => {
  return defHttp.get<TemplateListResult>({ url: Api.GetTemplateList, params });
};

/**
 * @description: 切换模板收藏状态
 */
export const toggleTemplateFavoriteApi = (params: ToggleTemplateFavoriteParams) => {
  return defHttp.post<boolean>({ url: Api.ToggleTemplateFavorite, params });
};
