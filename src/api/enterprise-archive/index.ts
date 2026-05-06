/**
 * 企业档案库API接口
 */
import type { AxiosResponse } from 'axios';
import { defHttp } from '@/utils/http/axios';
import { downloadByData } from '@/utils/file/download';
import type {
  EnterpriseListParams,
  EnterpriseListPageResult,
  RatingLevelOption,
  OperatingStatusOption,
  CollectionOperateRequest,
  EnterpriseNatureOption,
  EnterpriseCreateParams,
  EnterpriseProfileVO,
  EnterpriseDetail,
  ShareholderInfo,
  ShareholderChangeRecord,
  OperatingInfo,
  OperatingTrend,
  CommonIndicator,
  HistoricalRating,
  FinancialReport,
  MeetingItem,
  MeetingDetail,
  EnterpriseMeetingVO,
  EnterpriseMeetingItemVO,
  DocumentCategory,
  DocumentItem,
  QuarterOption,
  YearOption,
  ParentCompanyOption,
  CompanySystemOption,
  GroupMainBusinessOption,
  EnterpriseCreateBaseInfo,
  PersonOption,
  OrganizationNode,
} from './model';
import { adaptEnterpriseCreateToProfileDto } from './adapters/adaptEnterpriseCreateToProfileDto';
import { adaptEnterpriseCreateToAggregateDraftSubmitDto } from './adapters/adaptEnterpriseCreateToAggregateDraftSubmit';
import {
  adaptEnterpriseListToProfileQuery,
  adaptEnterpriseListToProfileExportQuery,
} from './adapters/adaptEnterpriseListToProfileQuery';
import {
  adaptEnterpriseProfileVoToListItem,
  type EnterpriseProfileVoTreeNode,
} from './adapters/adaptEnterpriseProfileVoToListItem';
import { adaptEnterpriseProfileVoToDetail } from './adapters/adaptEnterpriseProfileVoToDetail';
import { adaptEnterpriseInfoChangeHistoryHttpResult } from './adapters/adaptEnterpriseShareholderChangeVoToRecord';
import {
  adaptGetOptionsPageResult,
  adaptGetOptionsQuery,
  type IPageEnterpriseCodeNameVO,
  type ParentCompanyPageResult,
} from './adapters/adaptGetOptionsToParentCompany';
import { adaptEnterpriseProfileShareholderInfoListHttpResult } from './adapters/adaptEnterpriseProfileShareholderInfoVoToShareholderInfo';
import { getEnterpriseProfileByIdApi } from '@/api/asset/enterprise-profile';
import {
  adaptMeetingDetailFromEnterpriseVos,
  adaptMeetingListToEnterpriseMeetingQuery,
  adaptEnterpriseMeetingVoToMeetingItem,
  type MeetingListFrontendParams,
} from './adapters/adaptEnterpriseMeeting';

enum Api {
  /** OpenAPI: GET /asset/enterprise-profile/getListTreePage（企业档案列表树形分页） */
  GetEnterpriseList = '/api/asset/enterprise-profile/getListTreePage',
  /** OpenAPI: POST /asset/user-collection/addCollection */
  AddUserCollection = '/api/asset/user-collection/addCollection',
  /** OpenAPI: DELETE /asset/user-collection/removeCollection */
  RemoveUserCollection = '/api/asset/user-collection/removeCollection',
  GetRatingLevelOptions = '/api/enterprise-archive/getRatingLevelOptions',
  GetOperatingStatusOptions = '/api/enterprise-archive/getOperatingStatusOptions',
  GetEnterpriseNatureOptions = '/api/enterprise-archive/getEnterpriseNatureOptions',
  /** OpenAPI: POST /asset/enterprise-profile，企业档案主表创建（create_17） */
  CreateEnterprise = '/api/asset/enterprise-profile',
  /** OpenAPI: POST /asset/enterprise-profile/aggregate · 企业档案聚合创建（主表+股东+变更+董监高） */
  CreateEnterpriseAggregate = '/api/asset/enterprise-profile/aggregate',
  SaveEnterpriseDraft = '/api/enterprise-archive/saveDraft',
  /** OpenAPI: GET /asset/enterprise-profile-shareholder-info/getList（股东信息列表 · getList_18） */
  GetShareholderList = '/api/asset/enterprise-profile-shareholder-info/getList',
  /** OpenAPI: GET /asset/enterprise-info-change · getListPage_27（企业信息变更记录列表分页） */
  GetEnterpriseInfoChangeHistory = '/api/asset/enterprise-info-change',
  GetOperatingInfo = '/api/enterprise-archive/getOperatingInfo',
  GetOperatingTrend = '/api/enterprise-archive/getOperatingTrend',
  GetCommonIndicators = '/api/enterprise-archive/getCommonIndicators',
  GetHistoricalRatings = '/api/enterprise-archive/getHistoricalRatings',
  GetFinancialReports = '/api/enterprise-archive/getFinancialReports',
  /** OpenAPI: GET /asset/enterprise-meeting/getList — 三会事项主表列表 */
  GetMeetingList = '/api/asset/enterprise-meeting/getList',
  /** OpenAPI: GET /asset/enterprise-meeting-item/getList — 审议事项子表列表 */
  GetMeetingItemList = '/api/asset/enterprise-meeting-item/getList',
  GetDocumentCategoryList = '/api/asset/enterprise-document-category/getList',
  GetDocumentList = '/api/asset/enterprise-document/getList',
  GetQuarterOptions = '/api/enterprise-archive/getQuarterOptions',
  /** OpenAPI: GET /asset/enterprise-meeting/year-options — 三会事项年份选项列表 */
  GetYearOptions = '/api/asset/enterprise-meeting/year-options',
  GenerateAIContent = '/api/enterprise-archive/generateAIContent',
  // 新建企业档案相关
  GetCreateBaseInfo = '/api/enterprise-archive/getCreateBaseInfo',
  SearchParentCompany = '/api/asset/enterprise-profile/options',
  GetCompanySystemOptions = '/api/enterprise-archive/getCompanySystemOptions',
  GetGroupMainBusinessOptions = '/api/enterprise-archive/getGroupMainBusinessOptions',
  GetRecentContacts = '/api/enterprise-archive/getRecentContacts',
  GetOrganizationTree = '/api/enterprise-archive/getOrganizationTree',
  GetDepartmentMembers = '/api/enterprise-archive/getDepartmentMembers',
  /** OpenAPI: GET（条件导出）/ POST（按 id 列表导出） /asset/enterprise-profile/export */
  ExportEnterpriseProfile = '/api/asset/enterprise-profile/export',
}

/** 安全提取列表数据：兼容数组和分页对象 */
function extractList(res: any): any[] {
  if (Array.isArray(res)) return res;
  return res?.items || res?.records || [];
}

/**
 * @description: 获取企业档案列表（树形分页）；请求/响应经适配器与 OpenAPI 对齐，返回 items+total 供 BasicTable
 */
export const getEnterpriseListApi = async (
  params: EnterpriseListParams,
): Promise<EnterpriseListPageResult> => {
  const query = adaptEnterpriseListToProfileQuery(params);
  const res = await defHttp.get<{ items: EnterpriseProfileVoTreeNode[]; total: number }>({
    url: Api.GetEnterpriseList,
    params: query,
  });
  return {
    items: res.items.map((row) => adaptEnterpriseProfileVoToListItem(row)),
    total: res.total,
  };
};

async function saveEnterpriseProfileExportBlob(res: AxiosResponse<Blob>): Promise<void> {
  const blob = res.data;
  const ctRaw = res.headers['content-type'] || res.headers['Content-Type'] || '';
  const ct = String(ctRaw).toLowerCase();

  if (ct.includes('application/json')) {
    const text = await blob.text();
    let msg = '导出失败';
    try {
      const j = JSON.parse(text) as { msg?: string; message?: string };
      if (j.msg) {
        msg = j.msg;
      } else if (j.message) {
        msg = j.message;
      }
    } catch {
      /* 使用默认文案 */
    }
    throw new Error(msg);
  }

  const disposition =
    res.headers['content-disposition'] || res.headers['Content-Disposition'] || '';
  let filename = `企业档案导出_${new Date().toISOString().slice(0, 10)}.xlsx`;
  if (disposition) {
    const star = /filename\*=UTF-8''([^;\n]+)/i.exec(disposition);
    const quoted = /filename="([^"]+)"/i.exec(disposition);
    const raw = star?.[1] || quoted?.[1];
    if (raw) {
      try {
        filename = decodeURIComponent(raw.replace(/"/g, ''));
      } catch {
        filename = raw.replace(/"/g, '');
      }
    }
  }

  downloadByData(blob, filename, ct || 'application/octet-stream');
}

/**
 * @description: 按当前列表筛选条件导出主表（GET `/asset/enterprise-profile/export`）
 */
export const exportEnterpriseProfileByFilterApi = async (
  tableSearchParams: Record<string, unknown>,
): Promise<void> => {
  const query = adaptEnterpriseListToProfileExportQuery(tableSearchParams);
  const res = await defHttp.get<Blob>(
    {
      url: Api.ExportEnterpriseProfile,
      params: query,
      responseType: 'blob',
    },
    { isReturnNativeResponse: true },
  );
  await saveEnterpriseProfileExportBlob(res as unknown as AxiosResponse<Blob>);
};

/**
 * @description: 按勾选主键导出主表（POST `/asset/enterprise-profile/export`，body 为 int64 数组）
 */
export const exportEnterpriseProfileByIdsApi = async (ids: number[]): Promise<void> => {
  const res = await defHttp.post<Blob>(
    {
      url: Api.ExportEnterpriseProfile,
      params: ids,
      responseType: 'blob',
    },
    { isReturnNativeResponse: true },
  );
  await saveEnterpriseProfileExportBlob(res as unknown as AxiosResponse<Blob>);
};

/**
 * @description: 添加收藏（企业档案等场景传 collectionType，如 ENTERPRISE_PROFILE）
 */
export const addUserCollectionApi = (params: CollectionOperateRequest) => {
  return defHttp.post<unknown>({ url: Api.AddUserCollection, params });
};

/**
 * @description: 移除收藏
 */
export const removeUserCollectionApi = (params: CollectionOperateRequest) => {
  return defHttp.delete<unknown>({ url: Api.RemoveUserCollection, params });
};

/**
 * @description: 获取评分评价层级选项（从指标体系库动态获取）
 */
export const getRatingLevelOptionsApi = () => {
  return defHttp.get<RatingLevelOption[]>({ url: Api.GetRatingLevelOptions });
};

/**
 * @description: 获取企业经营状态选项（从指标体系库动态获取）
 */
export const getOperatingStatusOptionsApi = () => {
  return defHttp.get<OperatingStatusOption[]>({ url: Api.GetOperatingStatusOptions });
};

/**
 * @description: 获取企业性质选项
 */
export const getEnterpriseNatureOptionsApi = () => {
  return defHttp.get<EnterpriseNatureOption[]>({ url: Api.GetEnterpriseNatureOptions });
};

/**
 * @description: 创建企业档案（请求体经适配器转为 EnterpriseProfileDTO，响应为 EnterpriseProfileVO）
 * 若 companySystem / groupMainBusiness 等未出现在请求体，先查 Tab2 是否把编码与名称写入
 * `detailBusinessInfo` / `detailManagementInfo`（见 setCompanySystem、setGroupMainBusiness），而非仅适配器。
 * `eiCompanyProfile` ← `companyIntroduction` 全文；`eiFormerName` ← `formerName`（独立字段）。
 * `eiIndustryCategory` ← `detailBusinessInfo.industries`（「、」拼接）；`eiMainBusiness` ← `detailBusinessInfo.mainBusiness`。
 * 主表成功后由调用方执行 `createEnterpriseSubResourcesAfterProfileCreate`：股东信息、企业信息变更（`/asset/enterprise-info-change/batch`）、委派董监高。
 */
export const createEnterpriseApi = (params: EnterpriseCreateParams) => {
  const payload = adaptEnterpriseCreateToProfileDto(params);
  return defHttp.post<EnterpriseProfileVO>({ url: Api.CreateEnterprise, params: payload });
};

/**
 * @description: 聚合创建企业档案（一次请求：`EnterpriseAggregateDraftSubmitDTO` → `EnterpriseProfileVO`）
 */
export const createEnterpriseAggregateApi = (params: EnterpriseCreateParams) => {
  const payload = adaptEnterpriseCreateToAggregateDraftSubmitDto(params);
  return defHttp.post<EnterpriseProfileVO>({ url: Api.CreateEnterpriseAggregate, params: payload });
};

/**
 * @description: 保存企业档案草稿（与创建共用主表 DTO 适配）
 */
export const saveEnterpriseDraftApi = (params: EnterpriseCreateParams) => {
  const payload = adaptEnterpriseCreateToProfileDto(params);
  return defHttp.post<{ id: string }>({ url: Api.SaveEnterpriseDraft, params: payload });
};

// ============== 详情页接口 ==============

/**
 * @description: 获取企业详情（`getEnterpriseProfileByIdApi` → `EnterpriseProfileVO` → `EnterpriseDetail`）
 */
export const getEnterpriseDetailApi = async (params: { id: string }): Promise<EnterpriseDetail> => {
  const vo = await getEnterpriseProfileByIdApi(params.id);
  return adaptEnterpriseProfileVoToDetail(vo);
};

/**
 * @description: 获取股东列表（OpenAPI：`enterpriseId` int64 query → `EnterpriseProfileShareholderInfoVO[]` → `ShareholderInfo`）
 */
export const getShareholderListApi = async (params: {
  enterpriseId: string;
}): Promise<ShareholderInfo[]> => {
  const enterpriseIdStr = params.enterpriseId?.trim() ?? '';
  const enterpriseIdNum = Number.parseInt(enterpriseIdStr, 10);
  if (!enterpriseIdStr || !Number.isFinite(enterpriseIdNum)) {
    return [];
  }

  const res = await defHttp.get<unknown>({
    url: Api.GetShareholderList,
    params: { enterpriseId: enterpriseIdNum },
  });

  return adaptEnterpriseProfileShareholderInfoListHttpResult(res);
};

/**
 * @description: 企业信息变更历史分页（OpenAPI getListPage_27：`enterpriseId` + `current` + `size` → `IPageEnterpriseShareholderChangeVO`）
 */
export const getEnterpriseInfoChangeHistoryApi = async (params: {
  enterpriseId: string;
  page?: number;
  pageSize?: number;
}): Promise<{ list: ShareholderChangeRecord[]; total: number }> => {
  const enterpriseIdStr = params.enterpriseId?.trim() ?? '';
  const enterpriseIdNum = Number.parseInt(enterpriseIdStr, 10);
  if (!enterpriseIdStr || !Number.isFinite(enterpriseIdNum)) {
    return { list: [], total: 0 };
  }
  const query: Record<string, number> = {
    enterpriseId: enterpriseIdNum,
  };
  if (params.page != null) {
    query.current = params.page;
  }
  if (params.pageSize != null) {
    query.size = params.pageSize;
  }

  const res = await defHttp.get<unknown>({
    url: Api.GetEnterpriseInfoChangeHistory,
    params: query,
  });

  return adaptEnterpriseInfoChangeHistoryHttpResult(res);
};

/**
 * @description: 获取季度选项
 */
export const getQuarterOptionsApi = () => {
  return defHttp.get<QuarterOption[]>({ url: Api.GetQuarterOptions });
};

/**
 * @description: 获取年限选项（OpenAPI：query `enterpriseId` 必填）
 */
export const getYearOptionsApi = (params: { enterpriseId: number | string }) => {
  return defHttp.get<YearOption[]>({
    url: Api.GetYearOptions,
    params: { enterpriseId: params.enterpriseId },
  });
};

/**
 * @description: 获取当期经营信息
 */
export const getOperatingInfoApi = (params: { enterpriseId: string; quarter: string }) => {
  return defHttp.get<OperatingInfo>({ url: Api.GetOperatingInfo, params });
};

/**
 * @description: 获取经营趋势数据
 */
export const getOperatingTrendApi = (params: { enterpriseId: string }) => {
  return defHttp.get<OperatingTrend>({ url: Api.GetOperatingTrend, params });
};

/**
 * @description: 获取常用指标数据
 */
export const getCommonIndicatorsApi = (params: { enterpriseId: string; type: string }) => {
  return defHttp.get<CommonIndicator>({ url: Api.GetCommonIndicators, params });
};

/**
 * @description: 获取历史评级
 */
export const getHistoricalRatingsApi = (params: { enterpriseId: string }) => {
  return defHttp.get<HistoricalRating[]>({ url: Api.GetHistoricalRatings, params });
};

/**
 * @description: 获取财务报表列表
 */
export const getFinancialReportsApi = (params: { enterpriseId: string }) => {
  return defHttp.get<FinancialReport[]>({ url: Api.GetFinancialReports, params });
};

/**
 * @description: 获取三会事项列表（主表 getList + 查询/响应适配）
 */
export const getMeetingListApi = async (
  params: MeetingListFrontendParams,
): Promise<MeetingItem[]> => {
  const query = adaptMeetingListToEnterpriseMeetingQuery(params);
  const res = await defHttp.get<EnterpriseMeetingVO[]>({
    url: Api.GetMeetingList,
    params: query,
  });
  const rows = extractList(res) as EnterpriseMeetingVO[];
  return rows.filter((vo) => vo.disabled !== '1' && String(vo.disabled) !== '1').map(adaptEnterpriseMeetingVoToMeetingItem);
};

/**
 * @description: 获取三会事项详情（主表按 id 查询 + 子表按 parentId 查询后合并）
 */
export const getMeetingDetailApi = async (params: {
  meetingId: string;
}): Promise<MeetingDetail> => {
  const idNum = Number(params.meetingId);
  const [mainRes, itemRes] = await Promise.all([
    defHttp.get<EnterpriseMeetingVO[]>({
      url: Api.GetMeetingList,
      params: { id: idNum, current: 1, size: 1 },
    }),
    defHttp.get<EnterpriseMeetingItemVO[]>({
      url: Api.GetMeetingItemList,
      params: { parentId: idNum, current: 1, size: 500 },
    }),
  ]);
  const mainRows = extractList(mainRes) as EnterpriseMeetingVO[];
  const itemRows = extractList(itemRes) as EnterpriseMeetingItemVO[];
  const main = mainRows[0];
  return adaptMeetingDetailFromEnterpriseVos(main, itemRows, params.meetingId);
};

/**
 * @description: 获取文档分类
 */
export const getDocumentCategoriesApi = (params: { eiCode?: string }) => {
  const eiCode = params.eiCode;
  return defHttp
    .get({ url: Api.GetDocumentCategoryList, params: eiCode && { eiCode } })
    .then((res: any): DocumentCategory[] => {
      const list = extractList(res);
      // 将扁平列表构建为树形结构
      const map = new Map<string, DocumentCategory>();
      const roots: DocumentCategory[] = [];
      list.forEach((item: any) => {
        const cat: DocumentCategory = {
          id: String(item.id || ''),
          name: item.edcName || '',
          children: [],
        };
        map.set(cat.id, cat);
      });
      list.forEach((item: any) => {
        const id = String(item.id || '');
        const parentId = item.edcParentId ? String(item.edcParentId) : '';
        const cat = map.get(id);
        if (!cat) return;
        if (parentId && map.has(parentId)) {
          map.get(parentId)!.children!.push(cat);
        } else {
          roots.push(cat);
        }
      });
      return roots;
    });
};

/**
 * @description: 获取文档列表
 */
export const getDocumentListApi = (params: {
  enterpriseId: string;
  categoryId?: string;
  keyword?: string;
  uploadDateStart?: string;
  uploadDateEnd?: string;
  modifyDateStart?: string;
  modifyDateEnd?: string;
}) => {
  const backendParams: Record<string, any> = { enterpriseId: params.enterpriseId };
  if (params.categoryId && params.categoryId !== 'all') {
    backendParams.edCategoryId = Number(params.categoryId);
  }
  if (params.keyword) backendParams.keyword = params.keyword;

  return defHttp
    .get({ url: Api.GetDocumentList, params: backendParams })
    .then((res: any): DocumentItem[] => {
      const list = extractList(res);
      return list.map(
        (item: any): DocumentItem => ({
          id: String(item.id || ''),
          name: item.edName || '',
          fileType: item.edType || '',
          size: item.edSize || 0,
          modifyTime: item.edUpdateTime || item.edUploadTime || '',
          url: item.edUrl || '',
          categoryId: item.edCategoryId ? String(item.edCategoryId) : '',
        }),
      );
    });
};

/**
 * @description: AI生成内容
 */
export const generateAIContentApi = (params: { enterpriseId: string; type: string }) => {
  /* TODO: 实现真正的AI生成接口 */
  return defHttp.post<{ content: string }>({ url: Api.GenerateAIContent, params });
};

// ============== 新建企业档案相关接口 ==============

/**
 * @description: 获取新建页面基本信息（填报人/部门/日期/单位）
 */
export const getCreateBaseInfoApi = () => {
  return defHttp.get<EnterpriseCreateBaseInfo>({ url: Api.GetCreateBaseInfo });
};

/**
 * @description: 搜索上级公司（单页查询）
 */
export const searchParentCompanyPageApi = async (params?: {
  keyword?: string;
  current?: number;
  size?: number;
}): Promise<ParentCompanyPageResult> => {
  const query = adaptGetOptionsQuery({
    keyword: params?.keyword,
    current: params?.current ?? 1,
    size: params?.size ?? 20,
  });
  const page = await defHttp.get<IPageEnterpriseCodeNameVO>({
    url: Api.SearchParentCompany,
    params: query,
  });
  return adaptGetOptionsPageResult(page);
};

/**
 * @description: 搜索上级公司（兼容旧调用：自动聚合多页后返回列表）
 * 建议不要使用
 */
export const searchParentCompanyApi = async (params?: {
  keyword?: string;
  current?: number;
  size?: number;
}): Promise<ParentCompanyOption[]> => {
  const pageSize = params?.size ?? 100;
  let current = params?.current ?? 1;
  let total = 0;
  const allList: ParentCompanyOption[] = [];

  while (true) {
    const page = await searchParentCompanyPageApi({
      keyword: params?.keyword,
      current,
      size: pageSize,
    });
    allList.push(...page.list);
    total = page.total;
    if (!page.list.length) break;
    if (total > 0 && allList.length >= total) break;
    if (page.list.length < pageSize) break;
    current += 1;
  }

  return allList;
};

/**
 * @description: 获取公司体系选项
 */
export const getCompanySystemOptionsApi = (params?: { keyword?: string }) => {
  return defHttp.get<CompanySystemOption[]>({ url: Api.GetCompanySystemOptions, params });
};

/**
 * @description: 获取集团主业选项
 */
export const getGroupMainBusinessOptionsApi = (params?: { keyword?: string }) => {
  return defHttp.get<GroupMainBusinessOption[]>({ url: Api.GetGroupMainBusinessOptions, params });
};

/**
 * @description: 获取最近联系人
 */
export const getRecentContactsApi = () => {
  return defHttp.get<PersonOption[]>({ url: Api.GetRecentContacts });
};

/**
 * @description: 获取组织架构树
 */
export const getOrganizationTreeApi = () => {
  return defHttp.get<OrganizationNode[]>({ url: Api.GetOrganizationTree });
};

/**
 * @description: 获取部门下人员列表
 */
export const getDepartmentMembersApi = (params: { departmentId: string }) => {
  return defHttp.get<PersonOption[]>({ url: Api.GetDepartmentMembers, params });
};

export {
  batchCreateEnterpriseProfileShareholderInfoApi,
  batchCreateEnterpriseInfoChangeApi,
  batchCreateEnterpriseProfileDelegateDirectorApi,
  createEnterpriseSubResourcesAfterProfileCreate,
} from './enterpriseArchiveSubResourcesCreate';
