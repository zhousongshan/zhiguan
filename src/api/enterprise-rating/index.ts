/**
 * 评分评级API接口
 */
import { defHttp } from '@/utils/http/axios';
import type { BasicFetchResult } from '@/api/model/baseModel';
import type {
  EnterpriseRatingListParams,
  EnterpriseRatingListResult,
  EnterpriseRatingListDashboardParams,
  EnterpriseRatingListDashboard,
  ToggleRatingFavoriteParams,
  IndustryOption,
  EnterpriseRatingDetail,
  QuarterOption,
  EnterpriseRatingHistoryParams,
  EnterpriseRatingHistoryResult,
  EnterpriseRatingAggregateApiResult,
  EnterpriseRatingScoringDetailApiResult,
  EnterpriseRatingScoringDetailParams,
  EnterpriseRatingCollectionParams,
} from './model';
import type { EnterpriseGradeTreeVORaw } from './adapters/listTreePage';
import { mapEnterpriseRatingListItems, toBackendQueryParams } from './adapters/listTreePage';

/** 评分评级申报创建（本地 mock：/basic-api/enterprise-rating/createApplication）。项目情况仅放在 ratingDetail.projectInfo，勿与顶层重复传参。 */
export interface CreateEnterpriseRatingApplicationParams {
  projectName: string;
  ratingDetail?: Partial<EnterpriseRatingDetail>;
}

export interface CreateEnterpriseRatingApplicationResult {
  id: string;
}

/** 列表树分页已对接真实后端；其余路径仍为 mock/待对接 */
enum Api {
  GetEnterpriseRatingList = '/api/asset/enterprise-grade/getListTreePage',
  ToggleFavorite = '/api/enterprise-rating/toggleFavorite',
  GetIndustryOptions = '/api/enterprise-rating/getIndustryOptions',
  GetEnterpriseRatingDetail = '/api/asset/enterprise-grade/aggregate',
  GetQuarterOptions = '/api/enterprise-rating/getQuarterOptions',
  GetListDashboard = '/api/enterprise-rating/listDashboard',
  GetHistory = '/api/asset/enterprise-grade/getList',
  GetAggregate = '/api/asset/enterprise-grade/aggregate',
  GetScoreingDetail = '/api/asset/enterprise-grade/scoring-rating/scoring-detail',
  GetCollectCompany="/api/asset/user-collection/addCollection",
  GetCancelCollectCompany="/api/asset/user-collection/removeCollection",
  CreateApplication = '/basic-api/enterprise-rating/createApplication',
}

/**
 * @description: 获取评分评级列表（树形分页，响应经适配为 EnterpriseRatingItem）
 * 请求 Query 由 {@link toBackendQueryParams} 生成，其中含字段映射如：shareholdingType → eiShareholdingType、managementLevel → eiCompanyLevel、keyword → eiName、latestRating → egGrade。
 */
export const getEnterpriseRatingListApi = async (
  params: EnterpriseRatingListParams,
): Promise<EnterpriseRatingListResult> => {
  const res = await defHttp.get<BasicFetchResult<EnterpriseGradeTreeVORaw>>({
    url: Api.GetEnterpriseRatingList,
    // params: toBackendQueryParams(params),
    params:params,
  });
  return {
    items: res.items,
    total: res.total,
  };
};

/**
 * @description: 切换收藏状态
 */
export const toggleRatingFavoriteApi = (params: ToggleRatingFavoriteParams) => {
  return defHttp.post<boolean>({ url: Api.ToggleFavorite, params });
};

/**
 * @description: 获取行业选项
 */
export const getRatingIndustryOptionsApi = () => {
  return defHttp.get<IndustryOption[]>({ url: Api.GetIndustryOptions });
};

/**
 * @description: 获取评分评级详情
 */
export const getEnterpriseRatingDetailApi = (params: {
  id: string;
  /** 评级报告 id，与路由 enterprise-rating/:id/history/:period 中 period 一致（本模块 period 为报告 id，非月份） */
  reportId?: string;
  quarter?: string;
  quarterCycle?: string;
  /** 可选：mock 用于覆盖详情中的公司全称 */
  name?: string;
}) => {
  return defHttp.get<EnterpriseRatingAggregateApiResult>({
    url: Api.GetEnterpriseRatingDetail + '/' + params.id,
    params,
  });
};

/**
 * @description: 获取季度选项
 */
export const getQuarterOptionsApi = (params: { id: string }) => {
  return defHttp.get<QuarterOption[]>({ url: Api.GetQuarterOptions, params });
};

/**
 * @description: 获取评分评级列表页顶部看板数据
 */
export const getEnterpriseRatingListDashboardApi = (
  params?: EnterpriseRatingListDashboardParams,
) => {
  return defHttp.get<EnterpriseRatingListDashboard>({ url: Api.GetListDashboard, params });
};

/**
 * @description: 获取评分评级历史记录
 */
export const getEnterpriseRatingHistoryApi = (params: EnterpriseRatingHistoryParams) => {
  return defHttp.get<EnterpriseRatingHistoryResult>({ url: Api.GetHistory, params });
};

/**
 * @description: 创建评分评级申报（项目档案卡）
 */
export const createEnterpriseRatingApplicationApi = (
  params: CreateEnterpriseRatingApplicationParams,
) => {
  return defHttp.post<CreateEnterpriseRatingApplicationResult>({
    url: Api.CreateApplication,
    params,
  });
};

/**
 * @description: 申报评分评级
 */
export const enterpriseRatingAggregateApi = (params: EnterpriseRatingHistoryParams) => {
  return defHttp.post<EnterpriseRatingHistoryResult>({ url: Api.GetAggregate, params });
};

/**
 * @description: 获取评分评级明细快照
 */
export const getScoreingDetailApi = (params: EnterpriseRatingScoringDetailParams) => {
  return defHttp.get<EnterpriseRatingScoringDetailApiResult>({ url: Api.GetScoreingDetail, params });
};
/**
 * @description: 收藏企业
 */
export const collectCompanyApi = (params: EnterpriseRatingCollectionParams) => {
  return defHttp.post<EnterpriseRatingHistoryResult>({ url: Api.GetCollectCompany, params });
};
/**
 * @description: 取消收藏企业
 */
export const cancelCollectCompanyApi = (params: EnterpriseRatingCollectionParams) => {
  return defHttp.delete<EnterpriseRatingHistoryResult>({ url: Api.GetCancelCollectCompany, params });
};