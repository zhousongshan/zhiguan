/**
 * 资管数据库 - 财务数据库 API
 */
import { defHttp } from '@/utils/http/axios';

import type {
  FinancialDataItem,
  GetFinancialDataListParams,
  GetFinancialDataDetailParams,
  GetBalanceSheetListParams,
  GetIncomeStatementListParams,
  GetCashFlowStatementListParams,
  GetBalanceSheetReportDetailParams,
  BalanceSheetReportDetail,
  GetEditHistoryParams,
  GetEditHistoryResult,
  SetFavoriteParams,
  UpdateFinancialReportListParams,
  GetFinancialReportOverviewParams,
  GetFinancialReportOverviewResult,
  UploadFinancialStatementResult,
  FinancialStatementStatisticsTaskData,
  EnterpriseBalanceData,
  EnterpriseProfitLossData,
  EnterpriseCashflowData,
  ValidateFinancialDataParams,
  ValidateFinancialDataResult,
  ConfirmFinancialStatementParams,
} from './model';
import {
  adaptBalanceTrendDetailWithSheet,
  adaptBalanceTrendListResponse,
  adaptCashflowTrendDetailToReportDetail,
  adaptCashflowTrendListResponse,
  adaptProfitLossTrendDetailWithSheet,
  adaptProfitLossTrendListResponse,
  parseReportPeriodYm,
  type BalanceSheetLineItemVO,
  type EnterpriseBalanceTrendVO,
  type EnterpriseCashflowTrendVO,
  type EnterpriseProfitLossTrendVO,
} from './trendAdapter';
import { adaptFinancialDatabaseHomeListResponse } from './financialDatabaseHomeAdapter';

enum Api {
  /** 财务数据库首页分页列表（OpenAPI：/asset/enterprise-financial-statement/home-list） */
  GetEnterpriseFinancialStatementHomeList = '/api/asset/enterprise-financial-statement/home-list',
  GetEnterpriseFinancialStatementFiles = '/api/asset/enterprise-financial-statement/files',
  SetFavorite = '/basic-api/asset-management-database/financial-database/setFavorite',
  GetFinancialDataDetail = '/basic-api/asset-management-database/financial-database/getDetail',
  /** 三表趋势列表 / 详情 / 按年月拉取 sheet（OpenAPI：/asset/enterprise-*） */
  GetEnterpriseBalanceTrendList = '/api/asset/enterprise-balance/trend-list',
  GetEnterpriseBalanceTrendDetail = '/api/asset/enterprise-balance/trend-detail',
  GetEnterpriseBalanceSheet = '/api/asset/enterprise-balance/sheet',
  GetEnterpriseProfitLossTrendList = '/api/asset/enterprise-profit-loss/trend-list',
  GetEnterpriseProfitLossTrendDetail = '/api/asset/enterprise-profit-loss/trend-detail',
  GetEnterpriseProfitLossSheet = '/api/asset/enterprise-profit-loss/sheet',
  GetEnterpriseCashflowTrendList = '/api/asset/enterprise-cashflow/trend-list',
  GetEnterpriseCashflowTrendDetail = '/api/asset/enterprise-cashflow/trend-detail',
  GetEditHistory = '/basic-api/asset-management-database/financial-database/getEditHistory',
  UpdateFinancialReportList = '/basic-api/asset-management-database/financial-database/updateFinancialReportList',
  GetFinancialReportOverview = '/basic-api/asset-management-database/financial-database/getFinancialReportOverview',

  // 财报上传/异步识别/轮询
  // UploadExcelAsync = '/basic-api/financial-statements/statistics/async',
  // UploadOcrAsync = '/basic-api/financial-statements/ocr/async',
  // GetTaskProgress = '/basic-api/financial-statements/statistics/tasks',
  ConfirmFinancialStatement = '/basic-api/financial-statements/statistics/confirm',


  UploadExcelAsync = '/api/financial-statements/statistics/async',
  UploadOcrAsync = '/api/financial-statements/ocr/async',
  GetTaskProgress = '/api/financial-statements/statistics/tasks',
  // ConfirmFinancialStatement = '/api/financial-statements/statistics/confirm',


  // 三表查询
  GetEnterpriseBalance = '/basic-api/asset/enterprise-balance',
  GetEnterpriseProfitLoss = '/basic-api/asset/enterprise-profit-loss',
  GetEnterpriseCashflow = '/basic-api/asset/enterprise-cashflow',

  /* TODO: 数据校验接口，待后端提供真实接口地址 */
  ValidateFinancialData = '/basic-api/asset-management-database/financial-database/validateFinancialData',
}

/**
 * @description 获取财务数据列表（分页，home-list + VO→FinancialDataItem）
 */
export function getFinancialDataListApi(params: GetFinancialDataListParams) {
  return defHttp
    .get<unknown>({
      url: Api.GetEnterpriseFinancialStatementHomeList,
      params: {
        enterpriseName: params.enterpriseName,
        industry: params.industry,
        startDate: params.createStartTime?.slice(0, 10),
        endDate: params.createEndTime?.slice(0, 10),
        current: params.current,
        size: params.size,
      },
    })
    .then((raw) => adaptFinancialDatabaseHomeListResponse(raw));
}

/**
 * @description 设置收藏/取消收藏
 */
export function setFavoriteApi(data: SetFavoriteParams) {
  return defHttp.post<boolean>({
    url: Api.SetFavorite,
    data,
  });
}

/**
 * @description 获取财务数据详情
 */
export function getFinancialDataDetailApi(params: GetFinancialDataDetailParams) {
  return defHttp.get<FinancialDataItem | null>({
    url: Api.GetFinancialDataDetail,
    params,
  });
}

/**
 * @description 获取财报预览文件地址
 */
export function getEnterpriseFinancialStatementFilesApi(params: {
  enterpriseId: number;
  reportYear: number;
  reportMonth: number;
}) {
  return defHttp.get<unknown>({
    url: Api.GetEnterpriseFinancialStatementFiles,
    params,
  });
}

/**
 * @description 根据企业 id 获取资产负债表趋势列表（适配为表格行）
 */
export function getBalanceSheetListApi(params: GetBalanceSheetListParams) {
  return defHttp
    .get<unknown>({
      url: Api.GetEnterpriseBalanceTrendList,
      params: { enterpriseId: Number(params.id) },
    })
    .then((raw) => adaptBalanceTrendListResponse(raw));
}

/**
 * @description 根据企业 id 获取利润表趋势列表
 */
export function getIncomeStatementListApi(params: GetIncomeStatementListParams) {
  return defHttp
    .get<unknown>({
      url: Api.GetEnterpriseProfitLossTrendList,
      params: { enterpriseId: Number(params.id) },
    })
    .then((raw) => adaptProfitLossTrendListResponse(raw));
}

/**
 * @description 根据企业 id 获取现金流量表趋势列表
 */
export function getCashFlowStatementListApi(params: GetCashFlowStatementListParams) {
  return defHttp
    .get<unknown>({
      url: Api.GetEnterpriseCashflowTrendList,
      params: { enterpriseId: Number(params.id) },
    })
    .then((raw) => adaptCashflowTrendListResponse(raw));
}

/**
 * @description 获取资产负债表某趋势行详情（trend-detail + sheet 合并为校验态结构）
 */
export async function getBalanceSheetReportDetailApi(
  params: GetBalanceSheetReportDetailParams,
): Promise<BalanceSheetReportDetail | null> {
  const trend = await defHttp.get<EnterpriseBalanceTrendVO>({
    url: `${Api.GetEnterpriseBalanceTrendDetail}/${params.reportId}`,
  });
  const enterpriseIdNum =
    params.enterpriseId != null && params.enterpriseId !== ''
      ? Number(params.enterpriseId)
      : NaN;
  const ym = parseReportPeriodYm(trend?.reportPeriod);
  let lines: BalanceSheetLineItemVO[] = [];
  if (!Number.isNaN(enterpriseIdNum) && ym) {
    lines =
      (await defHttp.get<BalanceSheetLineItemVO[]>({
        url: Api.GetEnterpriseBalanceSheet,
        params: {
          enterpriseId: enterpriseIdNum,
          reportYear: ym.reportYear,
          reportMonth: ym.reportMonth,
        },
      })) ?? [];
  }
  return adaptBalanceTrendDetailWithSheet(trend, lines);
}

/**
 * @description 获取利润表某趋势行详情（trend-detail + sheet）
 */
export async function getIncomeStatementReportDetailApi(
  params: GetBalanceSheetReportDetailParams,
): Promise<BalanceSheetReportDetail | null> {
  const trend = await defHttp.get<EnterpriseProfitLossTrendVO>({
    url: `${Api.GetEnterpriseProfitLossTrendDetail}/${params.reportId}`,
  });
  const enterpriseIdNum =
    params.enterpriseId != null && params.enterpriseId !== ''
      ? Number(params.enterpriseId)
      : NaN;
  const ym = parseReportPeriodYm(trend?.reportPeriod);
  let lines: BalanceSheetLineItemVO[] = [];
  if (!Number.isNaN(enterpriseIdNum) && ym) {
    lines =
      (await defHttp.get<BalanceSheetLineItemVO[]>({
        url: Api.GetEnterpriseProfitLossSheet,
        params: {
          enterpriseId: enterpriseIdNum,
          reportYear: ym.reportYear,
          reportMonth: ym.reportMonth,
        },
      })) ?? [];
  }
  return adaptProfitLossTrendDetailWithSheet(trend, lines);
}

/**
 * @description 获取现金流量表某趋势行详情（仅 trend-detail；无 sheet 时用 VO 生成占位行）
 */
export async function getCashFlowStatementReportDetailApi(
  params: GetBalanceSheetReportDetailParams,
): Promise<BalanceSheetReportDetail | null> {
  const trend = await defHttp.get<EnterpriseCashflowTrendVO>({
    url: `${Api.GetEnterpriseCashflowTrendDetail}/${params.reportId}`,
  });
  return adaptCashflowTrendDetailToReportDetail(trend);
}

/**
 * @description 根据报告 id 获取编辑历史（按日期分组展示）
 */
export function getEditHistoryApi(params: GetEditHistoryParams) {
  return defHttp.get<GetEditHistoryResult>({
    url: Api.GetEditHistory,
    params,
  });
}

/**
 * @description 修改财务报表列表
 */
export function updateFinancialReportListApi(data: UpdateFinancialReportListParams) {
  return defHttp.post<BalanceSheetReportDetail>({
    url: Api.UpdateFinancialReportList,
    data,
  });
}

/**
 * @description 获取财务报表概览（按年份维度，含审计报告、未提供报表、月度报表）
 */
export function getFinancialReportOverviewApi(params?: GetFinancialReportOverviewParams) {
  return defHttp.get<GetFinancialReportOverviewResult>({
    url: Api.GetFinancialReportOverview,
    params,
  });
}

// ========== 财报上传 / 异步识别 / 轮询 ==========

/**
 * @description 异步上传财报 Excel（.xlsx / .xls）
 */
export function uploadExcelAsyncApi(data: FormData) {
  return defHttp.post<UploadFinancialStatementResult>({
    url: Api.UploadExcelAsync,
    data,
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

/**
 * @description 异步上传财报 OCR（.pdf / .jpg / .jpeg / .png）
 */
export function uploadOcrAsyncApi(data: FormData) {
  return defHttp.post<UploadFinancialStatementResult>({
    url: Api.UploadOcrAsync,
    data,
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

/**
 * @description 轮询识别任务进度
 */
export function getTaskProgressApi(taskId: string) {
  return defHttp.get<FinancialStatementStatisticsTaskData>({
    url: `${Api.GetTaskProgress}/${taskId}`,
  });
}

/**
 * @description 确认提交财报数据
 */
export function confirmFinancialStatementApi(data: ConfirmFinancialStatementParams) {
  return defHttp.post<boolean>({
    url: Api.ConfirmFinancialStatement,
    data,
  });
}

// ========== 三表查询 ==========

/**
 * @description 获取资产负债表数据
 */
export function getEnterpriseBalanceApi(params: {
  enterprise_id: string;
  reportYear?: number;
  reportMonth?: number;
}) {
  return defHttp.get<EnterpriseBalanceData>({
    url: Api.GetEnterpriseBalance,
    params,
  });
}

/**
 * @description 获取利润表数据
 */
export function getEnterpriseProfitLossApi(params: {
  enterprise_id: string;
  reportYear?: number;
  reportMonth?: number;
}) {
  return defHttp.get<EnterpriseProfitLossData>({
    url: Api.GetEnterpriseProfitLoss,
    params,
  });
}

/**
 * @description 获取现金流量表数据
 */
export function getEnterpriseCashflowApi(params: {
  enterprise_id: string;
  reportYear?: number;
  reportMonth?: number;
}) {
  return defHttp.get<EnterpriseCashflowData>({
    url: Api.GetEnterpriseCashflow,
    params,
  });
}

// ========== 数据校验 ==========

/**
 * @description 校验财务数据
 * TODO: 待后端提供真实接口地址和参数定义
 */
export function validateFinancialDataApi(data: ValidateFinancialDataParams) {
  return defHttp.post<ValidateFinancialDataResult>({
    url: Api.ValidateFinancialData,
    data,
  });
}
