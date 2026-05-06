/**
 * 评分评级相关类型定义
 *
 * TODO: [真实数据集成] 以下类型定义基于 mock 数据结构设计，
 *   对接真实 API 后需根据实际接口响应结构调整字段名称和类型
 */

import { BasicPageParams, BasicFetchResult } from '@/api/model/baseModel';
import type {
  ShareholdingType,
  ManagementLevel,
  EnterpriseStatus,
} from '@/api/enterprise-archive/model';

// 重导出以便使用
export type { ShareholdingType, ManagementLevel, EnterpriseStatus };

/**
 * 评级级别
 */
export type RatingLevel = '优秀级' | '安全级' | '发展级' | '关注级' | '风险级' | '响应级';

/**
 * 评分评级列表项
 */
export interface EnterpriseRatingItem {
  /** 唯一标识 */
  id: string;
  /** 企业名称 */
  name: string;
  /** 最新评级 */
  businessRating: RatingLevel | string;
  /** 基础分 */
  egGrade: number;
  /** 附加分（可正可负） */
  additionalScore: number;
  /** 持股比例（%） */
  shareholdingRatio: number;
  /** 持股类型（后端 eiShareholdingType 可能为中文或历史英文编码） */
  shareholdingType: ShareholdingType | string;
  /** 企业层级（管理层级） */
  managementLevel: ManagementLevel;
  /** 状态 */
  eiForms: EnterpriseStatus;
  /** 营收同比（%） */
  revenueYoY: number;
  /** 净利润同比（%） */
  netProfitYoY: number;
  /** 资产负债率（%） */
  debtRatio: number;
  /** 风险提示 */
  riskWarning: string;
  /** 是否收藏 */
  isFavorite: boolean;
  /** 子节点（树形结构） */
  children?: EnterpriseRatingItem[];

  // ---------- 列表树接口 getListTreePage 等实际返回字段（与上列 canonical 字段并存） ----------
  /** 企业主键，路由 history/detail 的 id */
  enterpriseId?: string;
  /** 是否已收藏（列表收藏列） */
  collected?: number;
  eiName?: string;
  egBaseScore?: number;
  egAdditionalScore?: number;
  eiStockRight?: number | string;
  eiCompanyType?: string;
  eiCompanyLevel?: string;
  egRevenueGrowthRate?: number;
  egNetProfitGrowthRate?: number;
  egAssetLiabilityRatio?: number;
  eiRiskMatters?: string;
  
}

/**
 * 评分评级列表查询参数
 */
export interface EnterpriseRatingListParams extends BasicPageParams {
  /** 模糊查询关键词（搜索企业名称） */
  keyword?: string;
  /** 企业类型（持股类型）筛选，与后端一致传中文：全资、控股、参股 */
  shareholdingType?: string;
  /** 企业层级筛选 */
  managementLevel?: ManagementLevel;
  /** 最新评级筛选 */
  latestRating?: string;
}

/**
 * 评分评级列表响应
 */
export type EnterpriseRatingListResult = BasicFetchResult<EnterpriseRatingItem>;

/**
 * 评分评级列表页看板查询参数
 */
export interface EnterpriseRatingListDashboardParams {
  /** 统计周期，与 periodOptions 中 value 对应 */
  period?: string;
}

/** 列表页看板顶部统计卡片（与 UI 稿「项目管理评价图表2」一致） */
export interface EnterpriseRatingListDashboardStatCard {
  label: string;
  value: number;
  /** 默认「家」 */
  unit?: string;
}

/** 单系列柱状图：类目 + 数量 */
export interface EnterpriseRatingListDashboardBarSeries {
  categories: string[];
  values: number[];
}

/** 饼图 / 玫瑰图 / 环形图单项 */
export interface EnterpriseRatingListDashboardPieSlice {
  name: string;
  value: number;
}

/** 二级管理 / 三级及以下：仅柱图分布 */
export interface EnterpriseRatingListDashboardTierBlock {
  /** 标题中「共 N 家」 */
  totalCount: number;
  distribution: EnterpriseRatingListDashboardBarSeries;
}

/** 子企业 / 参股：柱图 + 构成环形图 */
export interface EnterpriseRatingListDashboardShareholdingCharts {
  totalCount: number;
  distribution: EnterpriseRatingListDashboardBarSeries;
  /** 构成图数值为占比（%），与 UI 稿一致 */
  composition: EnterpriseRatingListDashboardPieSlice[];
}

/**
 * 评分评级列表页看板数据
 */
export interface EnterpriseRatingListDashboard {
  title: string;
  statCards: EnterpriseRatingListDashboardStatCard[];
  secondaryManagement: EnterpriseRatingListDashboardTierBlock;
  tertiaryAndBelow: EnterpriseRatingListDashboardTierBlock;
  fullEnterprise: {
    totalCount: number;
    rose: EnterpriseRatingListDashboardPieSlice[];
  };
  subsidiary: EnterpriseRatingListDashboardShareholdingCharts;
  equityParticipation: EnterpriseRatingListDashboardShareholdingCharts;
  periodOptions: QuarterOption[];
  defaultPeriod: string;
}

/**
 * 切换收藏参数
 */
export interface ToggleRatingFavoriteParams {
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
 * 季度选项
 */
export interface QuarterOption {
  label: string;
  value: string;
  /** 与该季度选项对应的评级报告 id，用于详情路由 */
  reportId?: string;
}

/**
 * 历史评级记录项（列表接口中第 0 条同时承载顶栏：企业名、最新评级摘要等）
 */
export interface EnterpriseRatingHistoryItem {
  /** 唯一标识 */
  id: string;
  /** 评级期间（如 2025Q3） */
  quarter: string;
  /** 评级级别 */
  ratingLevel: RatingLevel | string;
  /** 基础分 */
  baseScore: number;
  /** 附加分 */
  additionalScore: number;
  /** 总分 */
  totalScore: number;
  /** 营收同比（%） */
  revenueYoY: number | null;
  /** 净利润同比（%） */
  netProfitYoY: number | null;
  /** 资产负债率（%） */
  debtRatio: number | null;
  /** 经营简况（AI） */
  operationSummary: string;
  /** 风险提示（AI） */
  riskWarning: string;
  /** 以下字段仅列表第 0 条使用：顶栏展示 */
  enterpriseId?: string;
  name?: string;
  latestQuarter?: string;
  latestRating?: RatingLevel | string;
  latestSummary?: string;
  egDateStart?: string;
  egDateEnd?: string;
  egGrade?: number;
  egAdditionalScore?: number;
  egScore?: number;
  egBaseScore?: number;

  /** 接口字段：评级周期 */
  quarterCycle?: string;
  egQuarterCycle?: string;
  eiName?: string;
  businessRating?: RatingLevel | string;
  businessRatings?: RatingLevel | string;
  egCoreBusinessProblems?: string[];
  /** 详情聚合 gradeDetail 扩展字段 */
  egBusinessHighlights?: string[];
  egBusinessAnalysisResult?: string;
}

/**
 * 列表收藏 / 取消收藏（与 user-collection 接口字段一致）
 */
export interface EnterpriseRatingCollectionParams {
  assetId: string;
  collectionType: string;
}

/**
 * 历史评级查询参数
 */
export interface EnterpriseRatingHistoryParams extends BasicPageParams {
  /** 企业ID */
  id: string;
}

/**
 * 历史评级响应：list[0] 为顶栏数据，分页时每页均为 [首条, ...本页历史行]；total 为除首条外的历史条数
 */
export interface EnterpriseRatingHistoryResult {
  list: EnterpriseRatingHistoryItem[];
  total: number;
}

// ===========================
// 详情页相关类型
// ===========================

/**
 * 项目情况 - 基础信息
 */
export interface ProjectInfo {
  /** 成立时间 */
  establishDate: string;
  /** 公司简介 */
  companyIntro: string;
  /** 所属行业 */
  industry: string;
  /** 公司类型 */
  companyType: string;
  /** 企业年度事项进展 */
  annualProgress: string;
  /** 经营情况 */
  operatingCondition: string;
  /** 特别说明 */
  specialNote: string;
  /** 涉诉情况 */
  litigationInfo: string;
}

/**
 * 集团股东权益项（体系内对填报企业的出资情况）
 */
export interface ShareholderEquityItem {
  /** 集团体系内的投资主体 */
  investor: string;
  /** 出资时间 */
  time: string;
  /** 实缴出资金额（万元） */
  paidAmount: number | null;
  /** 截止目前持股比例（%） */
  shareholdingRatio: number | null;
  /** 备注 */
  remark: string;
}

/**
 * 回购条款
 */
export interface RepurchaseClause {
  /** 回购义务人 */
  obligor: string;
  /** 回购触发条件 */
  triggerCondition: string;
  /** 对赌回购时间 */
  repurchaseTime: string;
  /** 回购金额 */
  repurchaseAmount: number | null;
  /** 回购利率 */
  repurchaseRate: number | null;
  /** 违约金约定 */
  penaltyAgreement: string;
  /** 备注 */
  remark: string;
}

/**
 * 其他关键条款项
 */
export interface OtherKeyClause {
  /** 条款标题 */
  title: string;
  /** 触发条件 */
  triggerCondition: string;
  /** 执行节点 */
  executionNode: string;
  /** 涉及权力义务 */
  rightsObligations: string;
  /** 执行情况 */
  executionStatus: string;
}

/**
 * 前十大股东项
 */
export interface TopShareholderItem {
  /** 股东 */
  shareholder: string;
  /** 认缴金额（万元） */
  subscribedAmount: number | null;
  /** 实缴金额（万元） */
  paidAmount: number | null;
  /** 持股比例 */
  shareholdingRatio: number | null;
  /** 备注 */
  remark: string;
}

/**
 * 借款项（对内/对外借出方、借入方通用）
 */
export interface LoanItem {
  /** 借出方/借入方名称 */
  partyName: string;
  /** 借款金额 */
  amount: number | null;
  /** 借款开始时间 */
  startDate: string;
  /** 借款到期时间 */
  endDate: string;
  /** 借款利率 */
  rate: number | null;
  /** 是否逾期 */
  isOverdue: string;
  /** 是否同股比借款（仅对外借款担保使用） */
  isSameRatio?: string;
  /** 备注 */
  remark: string;
}

/**
 * 担保项（对内/对外担保方、被担保方通用）
 */
export interface GuaranteeItem {
  /** 担保方/被担保方名称 */
  partyName: string;
  /** 担保金额 */
  amount: number | null;
  /** 担保开始时间 */
  startDate: string;
  /** 担保到期时间 */
  endDate: string;
  /** 担保费率 */
  rate: number | null;
  /** 主债权是否逾期 */
  isOverdue: string;
  /** 是否同股比担保（仅对外借款担保使用） */
  isSameRatio?: string;
  /** 备注 */
  remark: string;
}

/** 评分细则条目 */
export interface ScoringCriteriaItem {
  /** 指标名称 */
  name: string;
  /** 得分 */
  score: number;
}

/** 经营阶段指标评分细则 */
export interface OperatingStageCriteria {
  /** 阶段类型（初创期/发展期/成熟期/经营末期） */
  type: string;
  items: ScoringCriteriaItem[];
}

/** 现金流指标评分细则 */
export interface CashFlowCriteria {
  /** 类型（有现金流/无现金流） */
  type: string;
  items: ScoringCriteriaItem[];
}

/** 评分细则 */
export interface ScoringCriteria {
  /** 基础指标评分细则 */
  basicIndicators: ScoringCriteriaItem[];
  /** 经营阶段指标评分细则 */
  operatingStage: OperatingStageCriteria;
  /** 现金流指标评分细则 */
  cashFlow: CashFlowCriteria;
  /** 预算指标评分细则 */
  budget: ScoringCriteriaItem[];
}

/** 细分指标分 */
export interface SubScores {
  /** 基础指标分 */
  basicIndicatorsScore: number;
  /** 经营阶段指标分 */
  operatingStageScore: number;
  /** 现金流指标分 */
  cashFlowScore: number;
  /** 预算指标分 */
  budgetScore: number;
}

/**
 * 分级情况
 */
export interface GradingInfo {
  /** 企业性质 */
  enterpriseNature: string;
  /** 基础分 */
  baseScore: number;
  /** 附加分（可为负数） */
  additionalScore: number;
  /** 总评分 */
  totalScore: number;
  /** 等级 */
  grade: string;
  /** 聚合详情页顶栏等使用的评级文案（与 tag 映射一致） */
  businessRating?: string;
  /** 细分指标分 */
  subScores: SubScores;
  /** 评分细则 */
  scoringCriteria: ScoringCriteria;
}

/**
 * 工作计划项
 */
export interface WorkPlanItem {
  /** 计划标题 */
  label: string;
  /** 计划内容 */
  content: string;
}

/**
 * 评分评级详情
 */
export interface EnterpriseRatingDetail {
  /** 企业ID */
  id: string;
  /** 当前详情对应的评级期间（如 2025Q3），与路由报告、下拉同步 */
  ratingQuarter?: string;
  /** 企业全称 */
  name: string;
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
  /** 项目情况 */
  projectInfo: ProjectInfo;
  /** 集团股东权益 */
  shareholderEquity: ShareholderEquityItem[];
  /** 集团股东权益合计 */
  shareholderEquityTotal: {
    paidAmountTotal: number;
    shareholdingRatioTotal: number;
  };
  /** 特殊权利 - 回购条款 */
  repurchaseClauses: RepurchaseClause[];
  /** 特殊权利 - 其他关键条款 */
  otherKeyClauses: OtherKeyClause[];
  /** 前十大股东 */
  topShareholders: TopShareholderItem[];
  /** 对内借款担保 */
  internalLoanGuarantee: {
    lenders: LoanItem[];
    borrowers: LoanItem[];
    guarantors: GuaranteeItem[];
    guaranteedParties: GuaranteeItem[];
  };
  /** 对外借款担保 */
  externalLoanGuarantee: {
    lenders: LoanItem[];
    borrowers: LoanItem[];
    guarantors: GuaranteeItem[];
    guaranteedParties: GuaranteeItem[];
  };
  /** 风险事项 */
  riskMatters: string;
  /** 分级情况 */
  gradingInfo: GradingInfo;
  /** 工作计划（接口可能为 string[]） */
  workPlan?: WorkPlanItem[] | string[];

  /** 评分明细页扩展：附加分、总分、各表得分等 */
  gamma?: number;
  full_total_score?: number;
  score_details?: Record<string, unknown>;
}

/**
 * 聚合详情 aggregate 接口返回（与 detail.vue fetchDetailData 解构字段对齐）
 */
export interface EnterpriseRatingEnterpriseProfileApi {
  eiApprovalDate?: string;
  eiCompanyProfile?: string;
  eiIndustry?: string;
  eiType?: string;
  eiAnnualProgress?: string;
  eiBusinessSituation?: string;
  eiSpecialInstructions?: string;
  eiLitigationSituation?: string;
  eiRiskMatters?: string;
  eiWorkPlanList?: string[] | WorkPlanItem[];
}

export interface EnterpriseRatingGroupShareholderEquityApiRow {
  groupInvestment?: string;
  time?: string;
  paidCapitalInTenThousand?: number | null;
  currentStockRatio?: number | null;
  delegateDirectors?: string;
}

export interface EnterpriseRatingRepurchaseClauseApiRow {
  eprcRepurchaseObligor?: string;
  eprcRepurchaseTriggerCondition?: string;
  eprcRepurchaseTime?: string;
  eprcRepurchaseAmount?: number | null;
  eprcRepurchaseRate?: number | null;
  eprcRepurchasePenalty?: string;
  eprcRepurchaseNote?: string;
}

export interface EnterpriseRatingKeyClauseApiRow {
  epkcTitle?: string;
  epkcTriggerCondition?: string;
  epkcExecutionNode?: string;
  epkcInvolveRightsAndObligations?: string;
  epkcExecutionSituation?: string;
}

export interface EnterpriseRatingTop10ShareholderApiRow {
  shareholderName?: string;
  capital?: number | null;
  paidCapital?: number | null;
  stockRight?: number | null;
  remark?: string;
}

export interface EnterpriseRatingCurrentGradeApi {
  egBaseScore?: number;
  egAdditionalScore?: number;
  businessRating?: RatingLevel | string;
}

export interface EnterpriseRatingGradingInfoApi {
  enterpriseNature?: string;
}

export interface EnterpriseRatingGroupShareholderEquityTotalApi {
  paidCapitalInTenThousandTotal?: number;
  currentStockRatioTotal?: number;
}

/** 借款/担保聚合接口行（epgr* 字段） */
export interface EnterpriseRatingLoanGuaranteeApiRow {
  epgrLender?: string;
  epgrBorrower?: string;
  epgrGuarantor?: string;
  epgrGuaranteee?: string;
  epgrLoanAmount?: number | null;
  epgrLoanStartTime?: string;
  epgrLoanEndTime?: string;
  epgrLoanRate?: number | null;
  epgrLoanOverdue?: string;
  epgrLoanSameRatio?: string | null;
  epgrNote?: string;
  epgrGuaranteeAmount?: number | null;
  epgrGuaranteeStartTime?: string;
  epgrGuaranteeEndTime?: string;
  epgrGuaranteeRate?: number | null;
  epgrMainDebtOverdue?: string;
  epgrGuaranteeSameRatio?: string | null;
}

export interface EnterpriseRatingLoanGuaranteeBlockApi {
  lenders?: EnterpriseRatingLoanGuaranteeApiRow[];
  borrowers: EnterpriseRatingLoanGuaranteeApiRow[];
  guarantors: EnterpriseRatingLoanGuaranteeApiRow[];
  guaranteedParties: EnterpriseRatingLoanGuaranteeApiRow[];
}

export interface EnterpriseRatingAggregateApiResult {
  gradeDetail?: Partial<EnterpriseRatingHistoryItem>;
  enterpriseProfile?: EnterpriseRatingEnterpriseProfileApi;
  groupShareholderEquityList?: EnterpriseRatingGroupShareholderEquityApiRow[];
  repurchaseClauseList?: EnterpriseRatingRepurchaseClauseApiRow[];
  keyClauseList?: EnterpriseRatingKeyClauseApiRow[];
  top10ShareholderList?: EnterpriseRatingTop10ShareholderApiRow[];
  currentGrade?: EnterpriseRatingCurrentGradeApi;
  internalLoanGuarantee?: Partial<EnterpriseRatingLoanGuaranteeBlockApi>;
  externalLoanGuarantee?: Partial<EnterpriseRatingLoanGuaranteeBlockApi>;
  gradingInfo?: EnterpriseRatingGradingInfoApi;
  groupShareholderEquityTotal?: EnterpriseRatingGroupShareholderEquityTotalApi;
  quarterCycleOptions?: string[];
  ratingQuarter?: string;
  /** 各季度评级记录，用于匹配当前选中季度的评分明细 id */
  gradeHistory?: Partial<EnterpriseRatingHistoryItem>[];
}

/** 评分细则条目（接口） */
export interface EnterpriseRatingScoreIndicatorApiRow {
  name?: string;
  formula?: string;
  value_display?: string;
  score?: number;
}

export interface EnterpriseRatingScoreDetailsApi {
  basic_indicators: EnterpriseRatingScoreIndicatorApiRow[];
  stage_indicators: EnterpriseRatingScoreIndicatorApiRow[];
  cashflow_indicators: EnterpriseRatingScoreIndicatorApiRow[];
  budget_indicators: EnterpriseRatingScoreIndicatorApiRow[];
  additional_scores?: unknown[];
}

export interface EnterpriseRatingScoringDetailApiResult {
  score_details: EnterpriseRatingScoreDetailsApi;
  gamma?: number;
  full_total_score?: number;
}

export interface EnterpriseRatingScoringDetailParams {
  enterprise_grade_id: string;
}
