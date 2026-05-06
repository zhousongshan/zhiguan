/**
 * 经营监测相关类型定义
 *
 * TODO: [真实数据集成] 以下类型定义基于 mock 数据结构设计，
 *   对接真实 API 后需根据实际接口响应结构调整字段名称和类型
 */

import { BasicFetchResult } from '@/api/model/baseModel';
import type { ValueMatrix } from '@/views/business-monitor/invertedFoldableIndicatorTypes';

/** 历史经营页 — 经营基本面表格行（与 mock / 接口字段对齐） */
export interface HistoryOperationTableRow {
  /** 展示用 YYYYMM */
  month: string;
  /** 营业收入（万元） */
  revenueWan: number;
  /** 营业收入同比，百分点，如 26.06 表示 +26.06% */
  revenueYoyPct: number;
  /** 净利润（万元） */
  netProfitWan: number;
  netProfitYoyPct: number;
  /** 扣非净利润（万元） */
  nrNetProfitWan: number;
  nrNetProfitYoyPct: number;
  /** ROE % */
  roePct: number | null;
  /** 毛利率 % */
  grossMarginPct: number | null;
  /** 净利润率 % */
  netProfitMarginPct: number | null;
  /** 营业利润率 % */
  operatingProfitMarginPct: number | null;
  /** 现金流净额（亿） */
  netCashFlowYi: number | null;
  /** 资产负债率 % */
  assetLiabilityPct: number | null;
  /** 有息负债比 % */
  interestBearingDebtPct: number | null;
  /** 长短期负债比，无数据为 null */
  longShortDebtRatio: number | null;
}

/**
 * 评级级别
 */
export type RatingLevel = '优秀级' | '安全级' | '发展级' | '关注级' | '风险级' | '响应级';

/** 集团首屏 — 营收/利润排名行 */
export interface MonitorRankingRow {
  id: string;
  rank: number;
  name: string;
  changeRank: number;
  changeDirection: 'up' | 'down';
  amount: number;
}

/** 集团首屏 — 仅文案/时间范围（颜色、数量类展示由前端常量或与运营区接口组合） */
export interface GroupScreenMeta {
  /** 已改由前端固定展示，接口可不再返回 */
  breadcrumbParent?: string;
  /** 已改由前端固定展示，接口可不再返回 */
  breadcrumbCurrent?: string;
  groupName: string;
  periodLabel: string;
  dateRangeLabel: string;
  compareMonthLabel: string;
}

/** 集团首屏 — KPI 卡片单项 */
export interface ScreenKpiItem {
  key: string;
  title: string;
  variant: 'primary' | 'default';
  value: string;
  unit: string;
  prefix: string;
  yoyLabel?: string;
  yoyUp?: boolean;
  yoyDown?: boolean;
  yoyPercent?: string;
  footnote?: string;
}

export interface GroupScreenKpis {
  kpis: ScreenKpiItem[];
}

/** 资产环形图 — 接口只下发业务字段；色值与 SVG segment 几何由前端固定 */
export interface GroupScreenAssetDonutPayload {
  legend: { label: string; count: number }[];
  footnote: string;
}

/** 集团首屏 — 经营情况多折线图（系列 name 须与前端折线系列名一致） */
export interface GroupScreenMainLineChart {
  xAxis: string[];
  series: { name: string; data: number[] }[];
}

/** 集团首屏 — 全体体系玫瑰图（极坐标柱） */
export interface GroupScreenRoseChart {
  categories: string[];
  /** 与 categories 同序 */
  items: { value: number; color: string; name?: string }[];
}

/** 集团首屏 — 各版块主要指标对比（分组柱） */
export interface GroupScreenBarCompareChart {
  categories: string[];
  yMax?: number;
  series: { name: string; data: number[]; color: string }[];
}

/** 集团首屏 — 关键下属企业散点 */
export interface GroupScreenScatterChart {
  series: { name: string; color: string; data: [number, number][] }[];
}

/** 经营情况折线图 / 玫瑰图 — 查询：月份范围（YYYY-MM） */
export interface GroupScreenMonthRangeQuery {
  startMonth?: string;
  endMonth?: string;
}

/** 版块对比柱图 / 散点 / 运营区版块对比文案 — 查询：对比月（YYYY-MM） */
export interface GroupScreenCompareMonthQuery {
  compareMonth?: string;
}

/** 一次请求返回：经营情况折线 + 玫瑰图（同一月份范围筛选） */
export interface GroupScreenMonthRangeChartBundle {
  mainLine: GroupScreenMainLineChart;
  rose: GroupScreenRoseChart;
}

/** 一次请求返回：对比月下的版块对比文案 + 柱图 + 散点（同一对比月筛选） */
export interface GroupScreenCompareMonthBundle {
  sectionCompare: GroupScreenOperations['sectionCompare'];
  barCompare: GroupScreenBarCompareChart;
  scatterChart: GroupScreenScatterChart;
}

export interface GroupScreenOperations {
  /** 本年度新增家数等，与资产区同屏展示 */
  assetNewCount: number;
  assetExitCount: number;
  donutCenterCount: number;
  assetDonut: GroupScreenAssetDonutPayload;
  /** 玫瑰图行业名称，顺序与前端调色板一一对应；条数固定为 6 */
  roseLabels: string[];
  sectionCompare: {
    monthAsset: string;
    monthAssetMom: string;
    monthAssetMomUp?: boolean;
    monthAssetMomDown?: boolean;
    dayProfit: string;
    dayProfitMom: string;
    dayProfitMomUp?: boolean;
    dayProfitMomDown?: boolean;
  };
  directSubs: {
    full: { count: number; label: string };
    control: { count: number; label: string };
    partial: { count: number; label: string };
  };
}

export interface GroupScreenRankings {
  revenueRanking: MonitorRankingRow[];
  revenueRankingQuarter: MonitorRankingRow[];
  profitRanking: MonitorRankingRow[];
  profitRankingQuarter: MonitorRankingRow[];
}

/** 投资企业经营概况 — 监控等级 */
export type InvestmentMonitorLevel = 'normal' | 'focus';

/**
 * 经营监测列表项（集团首屏投资企业表 / getList）
 */
export interface BusinessMonitorListItem {
  id: string;
  name: string;
  /** 下属投资企业（树形表格）；无下级时不传或空数组 */
  children?: BusinessMonitorListItem[];
  /**
   * 全体系最新评级（列表「最新评级」列；与筛选 managementLevel 一致）
   * 若接口未返回则列表可回退展示 monitorLevel 文案
   */
  systemLevel?: string;
  monitorLevel: InvestmentMonitorLevel;
  shareRatio: string;
  industry: string;
  paidIn: string;
  regCapital: string;
  status: string;
  totalAssets: string;
  debtRatio: string;
  revenue: string;
  netProfit: string;
  isFavorite: boolean;
}

/**
 * 经营监测列表查询参数（与 BasicTable 约定：current、size）
 */
export interface BusinessMonitorListParams {
  current?: number;
  size?: number;
  keyword?: string;
  /** 所属行业（与筛选表单 field: industry 一致） */
  industry?: string;
  /** 企业管理层级（与列表项 systemLevel /「最新评级」语义一致） */
  managementLevel?: string;
  /** 企业类别：全资 | 控股 | 参股 */
  enterpriseCategory?: string;
}

/**
 * 经营监测列表响应
 */
export type BusinessMonitorListResult = BasicFetchResult<BusinessMonitorListItem>;

/** 历史经营页 — 经营基本面表格分页查询（与 BasicTable：current、size） */
export interface BusinessMonitorHistoryOperationTableParams {
  id: string;
  current?: number;
  size?: number;
}

/** 历史经营页 — 经营基本面表格分页（axios 已将 records 转为 items） */
export type BusinessMonitorHistoryOperationTablePageResult =
  BasicFetchResult<HistoryOperationTableRow>;

/**
 * 切换收藏参数
 */
export interface ToggleBusinessMonitorFavoriteParams {
  id: string;
  isFavorite: boolean;
}

/**
 * 行业选项
 */
export interface IndustryOption {
  label: string;
  value: string;
}

/**
 * 月度选项
 */
export interface MonthOption {
  label: string;
  value: string;
}

/**
 * 经营监测详情
 */
export interface BusinessMonitorDetail {
  /** 企业ID */
  id: string;
  /** 企业全称 */
  name: string;
  /** 企业简称 */
  shortName: string;
  /** 评级分值 */
  ratingScore: number;
  /** 评级级别 */
  ratingLevel: RatingLevel | string;
  /** 评级描述 */
  ratingDescription: string;
  /** 核心经营问题 */
  coreIssues: string[];
  /** 经营亮点 */
  highlights: string[];
  /** 持股比例 */
  shareholdingRatio: number;
  /** 所属行业 */
  industry: string;
  /** 成立时间 */
  establishDate: string;
  /** 注册资金（万元） */
  registeredCapital: number;
  /** 企业状态 */
  status: string;
  /** 员工人数 */
  employeeCount: number;
  /** 主营业务 */
  mainBusiness: string;
  /** 企业资质列表 */
  qualifications: string[];
}

/**
 * 资产负债表项
 */
export interface BalanceSheetItem {
  /** 项目名称 */
  project: string;
  /** 期末值 */
  endValue: number | string;
  /** 年初值 */
  beginValue: number | string;
  /** 变动率 */
  changeRate: number;
}

/**
 * 利润表项
 */
export interface ProfitStatementItem {
  /** 项目名称 */
  project: string;
  /** 当期值 */
  currentValue: number | string;
  /** 本年累计 */
  yearTotal: number | string;
  /** 占营收比例 */
  revenueRatio: string;
}

/**
 * 能力指标
 */
export interface CapabilityIndicator {
  /** 指标名称 */
  name: string;
  /** 公式 */
  formula: string;
  /** 代入数值 */
  substitution: string;
  /** 数值 */
  value: string;
  /** 进度百分比（0-100） */
  progress: number;
}

/**
 * Alert 信息
 */
export interface AlertInfo {
  /** 类型 */
  type: 'error' | 'warning' | 'info' | 'success';
  /** 标题 */
  title: string;
  /** 内容 */
  content: string;
}

/**
 * 折线图系列
 */
export interface ChartSeries {
  /** 系列名称 */
  name: string;
  /** 系列唯一标识，用于与标签匹配 */
  key?: string;
  /** 系列数据 */
  data: number[];
  /** 颜色 */
  color?: string;
}

/**
 * 能力分析标签页数据
 */
export interface CapabilityTabData {
  /** 标签页名称 */
  tabName: string;
  /** 能力指标列表 */
  indicators: CapabilityIndicator[];
  /** 折线图标题 */
  chartTitle: string;
  /** 折线图横坐标（月份） */
  chartXAxis: string[];
  /** 折线图数据系列 */
  chartSeries: ChartSeries[];
  /** Alert 信息 */
  alert: AlertInfo;
}

/**
 * 企业经营情况概览指标
 */
export interface OverviewIndicator {
  /** 指标名称 */
  label: string;
  /** 指标值 */
  value: string;
}

/**
 * 胶囊标签项
 */
export interface CapsuleTag {
  /** 标签文本 */
  label: string;
  /** 标签值（对应数据系列 key） */
  value: string;
}

/**
 * 企业经营情况数据
 */
export interface BusinessOperationData {
  /** 关键指标概览 */
  indicators: OverviewIndicator[];
  /** 胶囊标签组 */
  capsuleTags: CapsuleTag[];
  /** 默认选中的标签 */
  defaultSelectedTags: string[];
  /** 趋势图横坐标 */
  chartXAxis: string[];
  /** 趋势图数据系列 */
  chartSeries: ChartSeries[];
}

/**
 * 资产负债结构分析数据（双环形图）
 */
export interface AssetStructureData {
  /** 资产结构 */
  assetItems: { name: string; value: number }[];
  /** 负债结构 */
  liabilityItems: { name: string; value: number }[];
}

/**
 * 利润趋势数据（柱状图）
 */
export interface ProfitTrendData {
  /** 横坐标 */
  xAxis: string[];
  /** 数据系列 */
  series: ChartSeries[];
}

/**
 * 历史经营情况 — 营业收入+净利润组合图（mock 与后续后端对齐）
 */
export interface BusinessMonitorHistoryOperationChart {
  companyName: string;
  /** YYYYMM */
  months: string[];
  /** 营业收入，万元 */
  revenue: number[];
  /** 净利润，万元 */
  netProfit: number[];
}

/** 历史经营详情 — 倒置折叠表查询（主要指标 / 三表共用 query：id） */
export interface BusinessMonitorHistoryInvertedFoldableParams {
  id: string;
}

/**
 * 历史经营详情 — 倒置折叠表：接口仅返回数值矩阵（科目行定义在前端 IndicatorDef[]）。
 * valueMatrix 的键：各明细行的 `key`，以及各分组的 `groupMatrixKey`（分组合计行，英文 snake_case）。
 */
export interface BusinessMonitorHistoryInvertedFoldableResult {
  valueMatrix: ValueMatrix;
}
