/**
 * 企业档案 API（与 OpenAPI `enterprise-profile` 资源路径对齐）
 */
import { defHttp } from '@/utils/http/axios';
import type { EnterpriseProfileVO } from '@/api/enterprise-archive/model';
import type { EnterpriseOption } from './model';

enum Api {
  /** 获取企业列表选项（下拉选择用） */
  GetOptions = '/basic-api/asset/enterprise-profile/options',
  /** 获取行业列表选项 */
  GetIndustries = '/api/asset/enterprise-profile/industries',
  /** OpenAPI: GET /asset/enterprise-profile/{id}（企业档案主表详情） */
  ProfileBase = '/api/asset/enterprise-profile',
}

/**
 * @description 获取企业列表选项（用于上传财报时关联企业）
 * TODO: 此接口需要真实对接，当前暂用 Mock
 */
export function getEnterpriseOptionsApi() {
  return defHttp.get<EnterpriseOption[]>({
    url: Api.GetOptions,
  });
}

/**
 * @description 获取行业列表（用于筛选项下拉）
 */
export function getEnterpriseIndustriesApi() {
  return defHttp.get<string[]>({
    url: Api.GetIndustries,
  });
}

/**
 * @description 企业档案主表详情（OpenAPI `getDetail_18` 等，路径 `/asset/enterprise-profile/{id}`）
 */
export function getEnterpriseProfileByIdApi(id: string) {
  return defHttp.get<EnterpriseProfileVO>({
    url: `${Api.ProfileBase}/${encodeURIComponent(id)}`,
  });
}
