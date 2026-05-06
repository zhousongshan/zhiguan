/**
 * 经营监测API接口
 */
import { defHttp } from '@/utils/http/axios';
import type {
  BusinessMonitorListParams,
  BusinessMonitorListResult,
  ToggleBusinessMonitorFavoriteParams,
  IndustryOption,
  BusinessMonitorDetail,
  MonthOption,
  BalanceSheetItem,
  ProfitStatementItem,
  CapabilityTabData,
  BusinessOperationData,
  AssetStructureData,
  ProfitTrendData,
  GroupScreenMeta,
  GroupScreenKpis,
  GroupScreenOperations,
  GroupScreenRankings,
  GroupScreenMainLineChart,
  GroupScreenRoseChart,
  GroupScreenBarCompareChart,
  GroupScreenScatterChart,
  GroupScreenMonthRangeQuery,
  GroupScreenCompareMonthQuery,
  GroupScreenMonthRangeChartBundle,
  GroupScreenCompareMonthBundle,
  BusinessMonitorHistoryOperationChart,
  BusinessMonitorHistoryOperationTableParams,
  BusinessMonitorHistoryOperationTablePageResult,
  BusinessMonitorHistoryInvertedFoldableParams,
  BusinessMonitorHistoryInvertedFoldableResult,
} from './model';

/* TODO: [真实数据集成] 以下 URL 均为 mock 地址（/basic-api/ 前缀），
   对接真实后端时需替换为实际 API 地址，并同步删除 mock/demo/business-monitor.ts */
enum Api {
  GetBusinessMonitorList = '/api/business-monitor/getList',
  ToggleFavorite = '/api/business-monitor/toggleFavorite',
  GetIndustryOptions = '/api/business-monitor/getIndustryOptions',
  GetBusinessMonitorDetail = '/api/business-monitor/getDetail',
  GetMonthOptions = '/api/business-monitor/getMonthOptions',
  GetBalanceSheet = '/api/business-monitor/getBalanceSheet',
  GetProfitStatement = '/api/business-monitor/getProfitStatement',
  GetCapabilityData = '/api/business-monitor/getCapabilityData',
  GetBusinessOperation = '/api/business-monitor/getBusinessOperation',
  GetAssetStructure = '/api/business-monitor/getAssetStructure',
  GetProfitTrend = '/api/business-monitor/getProfitTrend',
  GetGroupScreenMeta = '/api/business-monitor/getGroupScreenMeta',
  GetGroupScreenKpis = '/api/business-monitor/getGroupScreenKpis',
  GetGroupScreenOperations = '/api/business-monitor/getGroupScreenOperations',
  GetGroupScreenRankings = '/api/business-monitor/getGroupScreenRankings',
  GetGroupScreenMainLineChart = '/api/business-monitor/getGroupScreenMainLineChart',
  GetGroupScreenRoseChart = '/api/business-monitor/getGroupScreenRoseChart',
  GetGroupScreenBarCompare = '/api/business-monitor/getGroupScreenBarCompare',
  GetGroupScreenScatterChart = '/api/business-monitor/getGroupScreenScatterChart',
  /** 聚合：月份范围 → 折线 + 玫瑰（筛选变更时只打 1 次） */
  GetGroupScreenMonthRangeChartBundle = '/api/business-monitor/getGroupScreenMonthRangeChartBundle',
  /** 聚合：对比月 → 版块对比文案 + 柱图 + 散点（筛选变更时只打 1 次） */
  GetGroupScreenCompareMonthBundle = '/api/business-monitor/getGroupScreenCompareMonthBundle',
  GetHistoryOperationChart = '/api/business-monitor/getHistoryOperationChart',
  GetHistoryOperationTable = '/api/business-monitor/getHistoryOperationTable',
  /** 历史经营详情 — 倒置折叠：主要指标（与详情页 getBalanceSheet 等路径区分） */
  GetHistoryInvertedFoldableMain = '/api/business-monitor/getHistoryInvertedFoldableMain',
  GetHistoryInvertedFoldableBalanceSheet = '/api/business-monitor/getHistoryInvertedFoldableBalanceSheet',
  GetHistoryInvertedFoldableProfit = '/api/business-monitor/getHistoryInvertedFoldableProfit',
  GetHistoryInvertedFoldableCashFlow = '/api/business-monitor/getHistoryInvertedFoldableCashFlow',
}

/**
 * @description: 获取经营监测列表（集团首屏投资企业表，分页）
 */
export const getBusinessMonitorListApi = (params: BusinessMonitorListParams) => {
  return defHttp.get<BusinessMonitorListResult>({ url: Api.GetBusinessMonitorList, params });
};

/** 集团首屏 — 面包屑与运营区标量 */
export const getGroupScreenMetaApi = () => {
  return defHttp.get<GroupScreenMeta>({ url: Api.GetGroupScreenMeta });
};

/** 集团首屏 — KPI 卡片 */
export const getGroupScreenKpisApi = () => {
  return defHttp.get<GroupScreenKpis>({ url: Api.GetGroupScreenKpis });
};

/** 集团首屏 — 资产环形图、玫瑰标签、版块对比文案、直属企业条（不含 ECharts 数据）；可带 compareMonth */
export const getGroupScreenOperationsApi = (params?: GroupScreenCompareMonthQuery) => {
  return defHttp.get<GroupScreenOperations>({ url: Api.GetGroupScreenOperations, params });
};

/** 集团首屏 — 经营情况多折线图（独立请求）；可带 startMonth、endMonth */
export const getGroupScreenMainLineChartApi = (params?: GroupScreenMonthRangeQuery) => {
  return defHttp.get<GroupScreenMainLineChart>({ url: Api.GetGroupScreenMainLineChart, params });
};

/** 集团首屏 — 全体体系玫瑰图（独立请求）；可带 startMonth、endMonth */
export const getGroupScreenRoseChartApi = (params?: GroupScreenMonthRangeQuery) => {
  return defHttp.get<GroupScreenRoseChart>({ url: Api.GetGroupScreenRoseChart, params });
};

/** 集团首屏 — 各版块主要指标对比柱图（独立请求）；可带 compareMonth */
export const getGroupScreenBarCompareApi = (params?: GroupScreenCompareMonthQuery) => {
  return defHttp.get<GroupScreenBarCompareChart>({ url: Api.GetGroupScreenBarCompare, params });
};

/** 集团首屏 — 关键下属企业散点图（独立请求）；可带 compareMonth */
export const getGroupScreenScatterChartApi = (params?: GroupScreenCompareMonthQuery) => {
  return defHttp.get<GroupScreenScatterChart>({ url: Api.GetGroupScreenScatterChart, params });
};

/** 集团首屏 — 经营情况折线 + 玫瑰图（聚合，一次请求；与月份范围筛选联动） */
export const getGroupScreenMonthRangeChartBundleApi = (params?: GroupScreenMonthRangeQuery) => {
  return defHttp.get<GroupScreenMonthRangeChartBundle>({
    url: Api.GetGroupScreenMonthRangeChartBundle,
    params,
  });
};

/** 集团首屏 — 版块对比文案 + 柱图 + 散点（聚合，一次请求；与对比月筛选联动） */
export const getGroupScreenCompareMonthBundleApi = (params?: GroupScreenCompareMonthQuery) => {
  return defHttp.get<GroupScreenCompareMonthBundle>({
    url: Api.GetGroupScreenCompareMonthBundle,
    params,
  });
};

/** 集团首屏 — 下属企业营收/利润排名（月/季） */
export const getGroupScreenRankingsApi = () => {
  return defHttp.get<GroupScreenRankings>({ url: Api.GetGroupScreenRankings });
};

/**
 * @description: 切换收藏状态
 */
export const toggleBusinessMonitorFavoriteApi = (params: ToggleBusinessMonitorFavoriteParams) => {
  return defHttp.post<boolean>({ url: Api.ToggleFavorite, params });
};

/**
 * @description: 获取行业选项
 */
export const getIndustryOptionsApi = () => {
  return defHttp.get<IndustryOption[]>({ url: Api.GetIndustryOptions });
};

/**
 * @description: 获取经营监测详情
 */
export const getBusinessMonitorDetailApi = (params: { id: string; month?: string }) => {
  return defHttp.get<BusinessMonitorDetail>({ url: Api.GetBusinessMonitorDetail, params });
};

/**
 * @description: 获取月度选项
 */
export const getMonthOptionsApi = (params: { id: string }) => {
  return defHttp.get<MonthOption[]>({ url: Api.GetMonthOptions, params });
};

/**
 * @description: 获取资产负债表数据
 */
export const getBalanceSheetApi = (params: { id: string; month?: string }) => {
  return defHttp.get<BalanceSheetItem[]>({ url: Api.GetBalanceSheet, params });
};

/**
 * @description: 获取利润表数据
 */
export const getProfitStatementApi = (params: { id: string; month?: string }) => {
  return defHttp.get<ProfitStatementItem[]>({ url: Api.GetProfitStatement, params });
};

/**
 * @description: 获取能力分析数据
 */
export const getCapabilityDataApi = (params: {
  id: string;
  tab: 'profitability' | 'solvency' | 'operation' | 'development';
  month?: string;
}) => {
  return defHttp.get<CapabilityTabData>({ url: Api.GetCapabilityData, params });
};

/**
 * @description: 获取企业经营情况数据
 */
export const getBusinessOperationApi = (params: {
  id: string;
  granularity?: 'month' | 'quarter' | 'year';
  month?: string;
}) => {
  return defHttp.get<BusinessOperationData>({ url: Api.GetBusinessOperation, params });
};

/**
 * @description: 获取资产负债结构分析数据
 */
export const getAssetStructureApi = (params: { id: string; month?: string }) => {
  return defHttp.get<AssetStructureData>({ url: Api.GetAssetStructure, params });
};

/**
 * @description: 获取利润趋势数据
 */
export const getProfitTrendApi = (params: {
  id: string;
  granularity?: 'month' | 'quarter' | 'year';
  month?: string;
}) => {
  return defHttp.get<ProfitTrendData>({ url: Api.GetProfitTrend, params });
};

/**
 * @description: 历史经营情况 — 营业收入与净利润走势（万元）
 */
export const getBusinessMonitorHistoryOperationChartApi = (params: { id: string }) => {
  return defHttp.get<BusinessMonitorHistoryOperationChart>({
    url: Api.GetHistoryOperationChart,
    params,
  });
};

/**
 * @description: 历史经营页 — 经营基本面表格（服务端分页）
 */
export const getHistoryOperationTableApi = (params: BusinessMonitorHistoryOperationTableParams) => {
  return defHttp.get<BusinessMonitorHistoryOperationTablePageResult>({
    url: Api.GetHistoryOperationTable,
    params,
  });
};

/** 历史经营详情 — 倒置折叠主要指标表数值矩阵 */
export const getHistoryInvertedFoldableMainApi = (
  params: BusinessMonitorHistoryInvertedFoldableParams,
) => {
  return defHttp.get<BusinessMonitorHistoryInvertedFoldableResult>({
    url: Api.GetHistoryInvertedFoldableMain,
    params,
  });
};

/** 历史经营详情 — 倒置折叠资产负债表数值矩阵 */
export const getHistoryInvertedFoldableBalanceSheetApi = (
  params: BusinessMonitorHistoryInvertedFoldableParams,
) => {
  return defHttp.get<BusinessMonitorHistoryInvertedFoldableResult>({
    url: Api.GetHistoryInvertedFoldableBalanceSheet,
    params,
  });
};

/** 历史经营详情 — 倒置折叠利润表数值矩阵 */
export const getHistoryInvertedFoldableProfitApi = (
  params: BusinessMonitorHistoryInvertedFoldableParams,
) => {
  return defHttp.get<BusinessMonitorHistoryInvertedFoldableResult>({
    url: Api.GetHistoryInvertedFoldableProfit,
    params,
  });
};

/** 历史经营详情 — 倒置折叠现金流量表数值矩阵 */
export const getHistoryInvertedFoldableCashFlowApi = (
  params: BusinessMonitorHistoryInvertedFoldableParams,
) => {
  return defHttp.get<BusinessMonitorHistoryInvertedFoldableResult>({
    url: Api.GetHistoryInvertedFoldableCashFlow,
    params,
  });
};
