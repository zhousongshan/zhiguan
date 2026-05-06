import type { BasicPageParams, BasicFetchResult } from '@/api/model/baseModel';

/**
 * @description 财务数据列表项
 */
export interface FinancialDataItem {
  /** 主键/企业ID */
  id: string;
  /** 企业名称 */
  enterpriseName: string;
  /** 货币资金(万元) */
  monetaryFunds?: number;
  /** 货币资金环比年初(%) */
  monetaryFundsYoy?: number;
  /** 应收帐款(万元) */
  accountsReceivable?: number;
  /** 应收帐款环比年初(%) */
  accountsReceivableYoy?: number;
  /** 预付账款(万元) */
  prepaidAccounts?: number;
  /** 预付账款环比年初(%) */
  prepaidAccountsYoy?: number;
  /** 其他应收款(万元) */
  otherReceivables?: number;
  /** 其他应收款环比年初(%) */
  otherReceivablesYoy?: number;
  /** 总负债(万元) */
  totalLiabilities?: number;
  /** 净资产/所有者权益(万元) */
  netAssets?: number;
  /** 总资产(万元) */
  totalAssets?: number;
  /** 营业收入(万元) */
  operatingRevenue?: number;
  /** 管理费用(万元) */
  administrativeExpenses?: number;
  /** 净利润(万元) */
  netProfit?: number;
  /** 是否收藏 */
  isFavorite?: boolean;
}

/**
 * @description 获取财务数据列表参数
 */
export interface GetFinancialDataListParams extends BasicPageParams {
  /** 企业名称/关键词 */
  enterpriseName?: string;
  /** 行业 */
  industry?: string;
  /** 公告类型 */
  noticeType?: string;
  /** 创建开始时间 */
  createStartTime?: string;
  /** 创建结束时间 */
  createEndTime?: string;

}

/**
 * @description 获取财务数据列表响应
 */
export interface GetFinancialDataListResult extends BasicFetchResult<FinancialDataItem> {}

/**
 * @description 设置收藏状态参数
 */
export interface SetFavoriteParams {
  /** 财务数据/企业ID */
  id: string;
  /** 是否收藏 */
  isFavorite: boolean;
}

/**
 * @description 获取财务数据详情参数
 */
export interface GetFinancialDataDetailParams {
  /** 财务数据/企业ID */
  id: string;
}

/**
 * @description 资产负债表行项（按报告期一行，无分页）
 */
export interface BalanceSheetItem {
  /** 行项ID */
  id: string;
  /** 报告期 */
  reportPeriod?: string;
  /** 总资产(元) */
  totalAssets?: number;
  /** 总资产同比(%) */
  totalAssetsYoy?: number;
  /** 固定资产(元) */
  fixedAssets?: number;
  /** 货币资金(元) */
  monetaryFunds?: number;
  /** 货币资金同比(%) */
  monetaryFundsYoy?: number;
  /** 应收账款(元) */
  accountsReceivable?: number;
  /** 应收账款同比(%) */
  accountsReceivableYoy?: number;
  /** 存货(元) */
  inventory?: number;
  /** 存货同比(%) */
  inventoryYoy?: number;
  /** 总负债(元) */
  totalLiabilities?: number;
  /** 总负债同比(%) */
  totalLiabilitiesYoy?: number;
  /** 应付账款(元) */
  accountsPayable?: number;
  /** 应付账款同比(%) */
  accountsPayableYoy?: number;
  /** 预收账款(元) */
  advancesFromCustomers?: number;
  /** 预收账款同比(%) */
  advancesFromCustomersYoy?: number;
  /** 股东权益合计(元) */
  totalShareholdersEquity?: number;
  /** 股东权益合计同比(%) */
  totalShareholdersEquityYoy?: number;
  /** 资产负债率(%) */
  debtToAssetRatio?: number;
  /** 上报日期 */
  reportDate?: string;
}

/**
 * @description 获取资产负债表列表参数（无分页，仅按 id 查）
 */
export interface GetBalanceSheetListParams {
  /** 财务数据/企业ID */
  id: string;
}

/**
 * @description 获取资产负债表列表响应
 */
export interface GetBalanceSheetListResult extends BasicFetchResult<BalanceSheetItem> {}

/**
 * @description 利润表行项（按报告期一行，无分页）
 */
export interface IncomeStatementItem {
  /** 行项ID */
  id: string;
  /** 报告期 */
  reportPeriod?: string;
  /** 营业收入(元) */
  operatingRevenue?: number;
  /** 毛利率(%) */
  grossProfitMargin?: number;
  /** 净利率(%) */
  netProfitMargin?: number;
  /** 扣非净利润(元) */
  deductedNetProfit?: number;
  /** 销售费用(元) */
  salesExpenses?: number;
  /** 管理费用(元) */
  administrativeExpenses?: number;
  /** 研发费用(元) */
  rdExpenses?: number;
  /** 财务费用(元) */
  financialExpenses?: number;
  /** 费用率(%) */
  expenseRatio?: number;
  /** 归母净利润(元) */
  netProfitAttributableToParent?: number;
  /** 每股收益(元) */
  earningsPerShare?: number;
}

/**
 * @description 获取利润表列表参数（无分页，仅按 id 查）
 */
export interface GetIncomeStatementListParams {
  /** 财务数据/企业ID */
  id: string;
}

/**
 * @description 获取利润表列表响应
 */
export interface GetIncomeStatementListResult extends BasicFetchResult<IncomeStatementItem> {}

/**
 * @description 现金流量表行项（按报告期一行，无分页）
 */
export interface CashFlowStatementItem {
  /** 行项ID */
  id: string;
  /** 报告期 */
  reportPeriod?: string;
  /** 经营活动现金流量净额(元) */
  netCashFlowFromOperatingActivities?: number;
  /** 投资活动现金流量净额(元) */
  netCashFlowFromInvestingActivities?: number;
  /** 筹资活动现金流量净额(元) */
  netCashFlowFromFinancingActivities?: number;
  /** 净现比(经营现金流/净利润) */
  netCashToProfitRatio?: number;
}

/**
 * @description 获取现金流量表列表参数（无分页，仅按 id 查）
 */
export interface GetCashFlowStatementListParams {
  /** 财务数据/企业ID */
  id: string;
}

/**
 * @description 获取现金流量表列表响应
 */
export interface GetCashFlowStatementListResult extends BasicFetchResult<CashFlowStatementItem> {}

/**
 * @description 财务报表列表行（资产负债表报告详情中的表格行）
 */
export interface FinancialReportListItem {
  /** 行次 */
  rowIndex: number;
  /** 项目名 */
  itemName: string;
  /** 期末金额 */
  periodEndAmount: number;
  /** 年初金额 */
  beginningAmount: number;
}

/**
 * @description 资产负债表某个报告的详情
 */
export interface BalanceSheetReportDetail {
  /** 编辑次数 */
  editCount: number;
  /** 最后一次编辑的时间 */
  lastEditTime: string;
  /** 最后一次编辑的人员 */
  lastEditPerson: string;
  /** 最后一次编辑的简介 */
  lastEditSummary: string;
  /** 最后一次编辑的版本号（字母+数字，7位字符串） */
  lastEditVersion: string;
  /** 文件路径 */
  filePath: string;
  /** 财务报表列表 */
  financialReportList: FinancialReportListItem[];
}

/**
 * @description 获取资产负债表报告详情参数
 */
export interface GetBalanceSheetReportDetailParams {
  /** 资产负债表报告行 id（如某报告期的行 id） */
  reportId: string;
  /** 企业主键（与财务数据库详情 id 一致），用于拉取 sheet 明细行 */
  enterpriseId?: string;
}

/**
 * @description 编辑历史记录（修改历史列表项）
 */
export interface EditHistoryRecord {
  /** 版本号（7位字母数字） */
  version: string;
  /** 修改简介 */
  summary: string;
  /** 编辑人员 */
  editor: string;
  /** 编辑时间，如 2025-12-24 11:23 */
  editTime: string;
  /** 修改位置统计，如 "59/59" */
  modificationStats: string;
}

/**
 * @description 获取编辑历史参数
 */
export interface GetEditHistoryParams {
  /** 报告 id（资产负债表报告行 id） */
  reportId: string;
}

/**
 * @description 获取编辑历史响应（平铺列表，前端按日期分组）
 */
export interface GetEditHistoryResult {
  items: EditHistoryRecord[];
}

/**
 * @description 修改财务报表列表参数
 */
export interface UpdateFinancialReportListParams {
  /** 报告 id（资产负债表报告行 id） */
  reportId: string;
  /** 财务报表列表 */
  financialReportList: FinancialReportListItem[];
}

// ========== 财务报表概览（年份维度） ==========

/** 报表提交状态：submitted 全部已交 | partial_submitted 部分已交 | unsubmitted 未交 */
export type ReportSubmitStatus = 'submitted' | 'partial_submitted' | 'unsubmitted';

/** 审计报告/年报 */
export interface AuditReportInfo {
  /** 已交的企业数 */
  count: number;
  /** 已交的企业列表 */
  submittedCompanies: { id: string; enterpriseName: string }[];
  /** 状态 */
  status: ReportSubmitStatus;
}

/** 未提供报表 */
export interface UnsubmittedReportInfo {
  /** 未提供报表企业数 */
  count: number;
  /** 未交的企业列表 */
  unsubmittedCompanies: { id: string; enterpriseName: string }[];
  /** 状态 */
  status: ReportSubmitStatus;
}

/** 月度报表项 */
export interface MonthlyReportItem {
  /** 月份 1-12 */
  month: number;
  /** 月份展示，如 "1月" */
  monthDisplay: string;
  /** 已提交当月财报的企业数（分子） */
  submittedCount: number;
  /** 企业总数（分母） */
  totalCount: number;
  /** 已交的企业列表 */
  submittedCompanies: { id: string; enterpriseName: string }[];
  /** 未交的企业列表 */
  unsubmittedCompanies: { id: string; enterpriseName: string }[];
  /** 状态 */
  status: ReportSubmitStatus;
}

/** 某年份的财务报表概览 */
export interface FinancialReportOverviewByYear {
  /** 年份 */
  year: number;
  /** 审计报告/年报 */
  auditReport: AuditReportInfo;
  /** 未提供报表 */
  unsubmittedReport: UnsubmittedReportInfo;
  /** 月度报表列表（按月份倒序，如 12、11、10...） */
  reportList: MonthlyReportItem[];
}

/** 获取财务报表概览参数（与列表筛选一致时，统计范围为筛选后的企业） */
export interface GetFinancialReportOverviewParams {
  /** 可选，不传则返回所有年份 */
  years?: number[];
  /** 企业名称/关键词 */
  enterpriseName?: string;
  /** 行业 */
  industry?: string;
  /** 公告类型 */
  noticeType?: string;
  /** 创建开始时间 */
  createStartTime?: string;
  /** 创建结束时间 */
  createEndTime?: string;
}

/** 获取财务报表概览响应 */
export type GetFinancialReportOverviewResult = FinancialReportOverviewByYear[];

// ========== 财报上传 / 异步识别 / 轮询 ==========

/**
 * 异步上传财报响应（与接口 `data` 字段一致）
 * 经 defHttp 解包后为任务 ID 字符串，用于轮询 `getTaskProgressApi`
 */
export type UploadFinancialStatementResult = string;

/**
 * 财报统计异步任务状态（GET .../financial-statements/statistics/tasks/{taskId} 的 data.status）
 */
export type FinancialStatementStatisticsTaskStatus = 'RUNNING' | 'SUCCESS' | (string & {});

/**
 * 财报统计任务解析结果单条（与后端 result[] 元素对齐；三表等嵌套为宽松类型，避免重复数千行字段）
 */
export interface FinancialStatementStatisticsResultItem {
  company_name?: string;
  report_year?: number;
  report_month?: number;
  profit_loss?: Record<string, number | null>;
  asset_liability?: Record<string, number | null>;
  cash_flow?: Record<string, number | null>;
  capability_indicators?: Record<string, unknown>;
}

/**
 * 财报统计异步任务轮询响应（与接口 data 一致，defHttp 解包后即为该对象）
 */
export interface FinancialStatementStatisticsTaskData {
  taskId: string;
  status: FinancialStatementStatisticsTaskStatus;
  result: FinancialStatementStatisticsResultItem[] | null;
  errorMessage: string | null;
}

// ========== 三表查询 (真实API字段，与res.json对齐) ==========

/**
 * 资产负债表数据（与后端 /api/asset/enterprise-balance 对齐）
 * 字段名以 eb_ 开头，_b 后缀表示年初余额
 * TODO: reveivable 为后端 typo，保持一致
 */
export interface EnterpriseBalanceData {
  id?: number;
  /** 企业代码 */
  eiCode?: string;
  /** 报告年份 */
  reportYear?: number;
  /** 报告月份(1-12) */
  reportMonth?: number;

  // 期末余额
  eb_cash?: number | null;
  eb_bill_receivable?: number | null;
  eb_debt_receivable?: number | null;
  eb_prepay?: number | null;
  eb_other_recv?: number | null;
  eb_other_cur_ast?: number | null;
  eb_cur_ast_tot?: number | null;
  eb_fix_ast?: number | null;
  eb_construct?: number | null;
  eb_intang?: number | null;
  eb_lt_defer?: number | null;
  eb_def_tax_ast?: number | null;
  eb_noncur_ast_tot?: number | null;
  eb_ast_tot?: number | null;
  eb_emp_pay?: number | null;
  eb_tax_pay?: number | null;
  eb_other_pay?: number | null;
  eb_other_cur_liab?: number | null;
  eb_cur_liab_tot?: number | null;
  eb_def_income?: number | null;
  eb_noncur_liab_tot?: number | null;
  eb_liab_tot?: number | null;
  eb_share_cap?: number | { source: string; parsedValue: number } | null;
  eb_cap_reserve?: number | null;
  eb_surplus?: number | null;
  eb_ret_earn?: number | null;
  eb_parent_eq_tot?: number | null;
  eb_eq_tot?: number | null;
  eb_liab_eq_tot?: number | null;

  // 年初余额 (_b 后缀)
  eb_cash_b?: number | null;
  eb_bill_receivable_b?: number | null;
  /* TODO: reveivable 为后端 typo，保持一致 */
  eb_debt_reveivable_b?: number | null;
  eb_prepay_b?: number | null;
  eb_other_recv_b?: number | null;
  eb_other_cur_ast_b?: number | null;
  eb_cur_ast_tot_b?: number | null;
  eb_fix_ast_b?: number | null;
  eb_construct_b?: number | null;
  eb_intang_b?: number | null;
  eb_lt_defer_b?: number | null;
  eb_def_tax_ast_b?: number | null;
  eb_other_noncur_ast_b?: number | null;
  eb_noncur_ast_tot_b?: number | null;
  eb_ast_tot_b?: number | null;
  eb_emp_pay_b?: number | null;
  eb_tax_pay_b?: number | null;
  eb_other_pay_b?: number | null;
  eb_other_cur_liab_b?: number | null;
  eb_cur_liab_tot_b?: number | null;
  eb_def_income_b?: number | null;
  eb_def_tax_liab_b?: number | null;
  eb_noncur_liab_tot_b?: number | null;
  eb_liab_tot_b?: number | null;
  eb_share_cap_b?: number | { source: string; parsedValue: number } | null;
  eb_cap_reserve_b?: number | null;
  eb_surplus_b?: number | null;
  eb_ret_earn_b?: number | null;
  eb_parent_eq_tot_b?: number | null;
  eb_eq_tot_b?: number | null;
  eb_liab_eq_tot_b?: number | null;

  // 可选字段（可能为 null）
  eb_fv_fa?: number | null;
  eb_deriv_fa?: number | null;
  eb_recv?: number | null;
  eb_inv?: number | null;
  eb_hfs_ast?: number | null;
  eb_noncur_due1y?: number | null;
  eb_avail_sale_fa?: number | null;
  eb_htm?: number | null;
  eb_lt_recv?: number | null;
  eb_lt_eq_inv?: number | null;
  eb_inv_prop?: number | null;
  eb_bio_ast?: number | null;
  eb_oil_ast?: number | null;
  eb_dev_cost?: number | null;
  eb_gw?: number | null;
  eb_other_noncur_ast?: number | null;
  eb_st_borr?: number | null;
  eb_fv_liab?: number | null;
  eb_deriv_liab?: number | null;
  eb_pay?: number | null;
  eb_adv_rev?: number | null;
  eb_hfs_liab?: number | null;
  eb_noncur_liab_due1y?: number | null;
  eb_lt_borr?: number | null;
  eb_bond_pay?: number | null;
  eb_incl_pref_stock?: number | null;
  eb_perp_bond?: number | null;
  eb_lt_pay?: number | null;
  eb_est_liab?: number | null;
  eb_def_tax_liab?: number | null;
  eb_other_noncur_liab?: number | null;
  eb_other_eq?: number | null;
  eb_incl_pref_stock2?: number | null;
  eb_perp_bond2?: number | null;
  eb_less_treas_stock?: number | null;
  eb_oci?: number | null;
  eb_min_eq?: number | null;

  // 年初可选字段
  eb_fv_fa_b?: number | null;
  eb_deriv_fa_b?: number | null;
  eb_recv_b?: number | null;
  eb_inv_b?: number | null;
  eb_hfs_ast_b?: number | null;
  eb_noncur_due1y_b?: number | null;
  eb_avail_sale_fa_b?: number | null;
  eb_htm_b?: number | null;
  eb_lt_recv_b?: number | null;
  eb_lt_eq_inv_b?: number | null;
  eb_inv_prop_b?: number | null;
  eb_bio_ast_b?: number | null;
  eb_oil_ast_b?: number | null;
  eb_dev_cost_b?: number | null;
  eb_gw_b?: number | null;
  eb_st_borr_b?: number | null;
  eb_fv_liab_b?: number | null;
  eb_deriv_liab_b?: number | null;
  eb_pay_b?: number | null;
  eb_adv_rev_b?: number | null;
  eb_hfs_liab_b?: number | null;
  eb_noncur_liab_due1y_b?: number | null;
  eb_lt_borr_b?: number | null;
  eb_bond_pay_b?: number | null;
  eb_incl_pref_stock_b?: number | null;
  eb_perp_bond_b?: number | null;
  eb_lt_pay_b?: number | null;
  eb_est_liab_b?: number | null;
  eb_other_noncur_liab_b?: number | null;
  eb_other_eq_b?: number | null;
  eb_incl_pref_stock2_b?: number | null;
  eb_perp_bond2_b?: number | null;
  eb_less_treas_stock_b?: number | null;
  eb_oci_b?: number | null;
  eb_min_eq_b?: number | null;
  eb_other_noncash_exp?: number | null;

  [key: string]: unknown;
}

/**
 * 利润表数据（与后端 /api/asset/enterprise-profit-loss 对齐）
 * 字段名以 epl_ 开头，后缀: _cur=本期, _ytd=本年累计, _prev=上期
 */
export interface EnterpriseProfitLossData {
  id?: number;
  eiCode?: string;
  reportYear?: number;
  reportMonth?: number;

  // 本期
  epl_rev_tot_cur?: number | null;
  epl_cost_tot_cur?: number | null;
  epl_op_cost_cur?: number | null;
  epl_tax_add_cur?: number | null;
  epl_sales_exp_cur?: number | null;
  epl_admin_exp_cur?: number | null;
  epl_rd_exp_cur?: number | null;
  epl_fin_exp_cur?: number | null;
  epl_int_ic_cur?: number | null;
  epl_incl_int_exp_cur?: number | null;
  epl_inv_income_cur?: number | null;
  epl_assoc_inv_income_cur?: number | null;
  epl_fv_gain_cur?: number | null;
  epl_ast_impair_cur?: number | { source: string; parsedValue: number } | null;
  epl_ast_disposal_cur?: number | null;
  epl_other_inc_cur?: number | null;
  epl_op_enterprise_profit_loss_cur?: number | null;
  epl_nonop_inc_cur?: number | null;
  epl_nonop_exp_cur?: number | null;
  epl_enterprise_profit_loss_tot_cur?: number | null;
  epl_tax_exp_cur?: number | null;
  epl_net_enterprise_profit_loss_cur?: number | null;
  epl_parent_net_cur?: number | null;
  epl_min_enterprise_profit_loss_cur?: number | { source: string; parsedValue: number } | null;
  epl_oci_cur?: number | null;
  epl_oci_noreclass_cur?: number | null;
  epl_benefit_plan_cur?: number | null;
  epl_oci_equity_cur?: number | null;
  epl_placeholder1_cur?: number | null;
  epl_oci_reclass_cur?: number | null;
  epl_oci_equity_reclass_cur?: number | null;
  epl_avail_sale_fv_cur?: number | null;
  epl_htm_reclass_cur?: number | null;
  epl_cash_hedge_cur?: number | null;
  epl_fx_translate_cur?: number | null;
  epl_placeholder2_cur?: number | null;
  epl_total_oci_cur?: number | null;
  epl_eps_basic_cur?: number | null;
  epl_eps_diluted_cur?: number | null;

  // 本年累计
  epl_rev_tot_ytd?: number | null;
  epl_cost_tot_ytd?: number | null;
  epl_op_cost_ytd?: number | null;
  epl_tax_add_ytd?: number | null;
  epl_sales_exp_ytd?: number | null;
  epl_admin_exp_ytd?: number | null;
  epl_rd_exp_ytd?: number | null;
  epl_fin_exp_ytd?: number | null;
  epl_int_ic_ytd?: number | null;
  epl_incl_int_exp_ytd?: number | null;
  epl_inv_income_ytd?: number | null;
  epl_incl_assoc_inv_ytd?: number | null;
  epl_fv_gain_ytd?: number | null;
  epl_ast_impair_ytd?: number | null;
  epl_ast_disposal_ytd?: number | null;
  epl_other_inc_ytd?: number | null;
  epl_op_enterprise_profit_loss_ytd?: number | null;
  epl_nonop_inc_ytd?: number | null;
  epl_nonop_exp_ytd?: number | null;
  epl_enterprise_profit_loss_tot_ytd?: number | null;
  epl_tax_exp_ytd?: number | null;
  epl_net_enterprise_profit_loss_ytd?: number | null;
  epl_parent_net_ytd?: number | null;
  epl_min_enterprise_profit_loss_ytd?: number | { source: string; parsedValue: number } | null;
  epl_oci_ytd?: number | null;
  epl_oci_noreclass_ytd?: number | null;
  epl_benefit_plan_ytd?: number | null;
  epl_oci_equity_ytd?: number | null;
  epl_placeholder1_ytd?: number | null;
  epl_oci_reclass_ytd?: number | null;
  epl_oci_equity_reclass_ytd?: number | null;
  epl_avail_sale_fv_ytd?: number | null;
  epl_htm_reclass_ytd?: number | null;
  epl_cash_hedge_ytd?: number | null;
  epl_fx_translate_ytd?: number | null;
  epl_placeholder2_ytd?: number | null;
  epl_total_oci_ytd?: number | null;
  epl_eps_basic_ytd?: number | null;
  epl_eps_diluted_ytd?: number | null;

  // 上期
  epl_rev_tot_prev?: number | null;
  epl_rev_prev?: number | null;
  epl_cost_tot_prev?: number | null;
  epl_op_cost_prev?: number | null;
  epl_tax_add_prev?: number | null;
  epl_sales_exp_prev?: number | null;
  epl_admin_exp_prev?: number | null;
  epl_rd_exp_prev?: number | null;
  epl_fin_exp_prev?: number | null;
  epl_int_ic_prev?: number | null;
  epl_incl_int_exp_prev?: number | null;
  epl_inv_income_prev?: number | null;
  epl_assoc_inv_income_prev?: number | null;
  epl_fv_gain_prev?: number | null;
  epl_ast_impair_prev?: number | null;
  epl_ast_disposal_prev?: number | null;
  epl_other_inc_prev?: number | null;
  epl_op_enterprise_profit_loss_prev?: number | null;
  epl_nonop_inc_prev?: number | null;
  epl_nonop_exp_prev?: number | null;
  epl_enterprise_profit_loss_tot_prev?: number | null;
  epl_tax_exp_prev?: number | { source: string; parsedValue: number } | null;
  epl_net_enterprise_profit_loss_prev?: number | null;
  epl_parent_net_prev?: number | null;
  epl_min_enterprise_profit_loss_prev?: number | { source: string; parsedValue: number } | null;
  epl_total_oci_prev?: number | null;
  epl_oci_prev?: number | null;
  epl_oci_noreclass_prev?: number | null;
  epl_benefit_plan_prev?: number | null;
  epl_oci_equity_prev?: number | null;
  epl_placeholder1_prev?: number | null;
  epl_oci_reclass_prev?: number | null;
  epl_oci_equity_reclass_prev?: number | null;
  epl_avail_sale_fv_prev?: number | null;
  epl_htm_reclass_prev?: number | null;
  epl_cash_hedge_prev?: number | null;
  epl_fx_translate_prev?: number | null;
  epl_placeholder2_prev?: number | null;
  epl_eps_basic_prev?: number | null;
  epl_eps_diluted_prev?: number | null;
  epl_depr_amort?: number | null;
  epl_less_op_cost_ytd?: number | null;

  [key: string]: unknown;
}

/**
 * 现金流量表数据（与后端 /api/asset/enterprise-cashflow 对齐）
 * 字段后缀: _m=月度, _p=年度/累计
 */
export interface EnterpriseCashflowData {
  id?: number;
  eiCode?: string;
  reportYear?: number;
  reportMonth?: number;

  // 月度
  sales_service_m?: number | null;
  tax_refund_m?: number | null;
  operating_other_in_m?: number | null;
  operating_inflow_m?: number | null;
  purchase_service_m?: number | null;
  employee_paid_m?: number | null;
  tax_paid_m?: number | null;
  operating_other_out_m?: number | null;
  operating_outflow_m?: number | null;
  operating_net_m?: number | null;
  invest_received_m?: number | null;
  invest_income_received_m?: number | null;
  fixed_intangible_received_m?: number | null;
  invest_other_in_m?: number | null;
  invest_inflow_m?: number | null;
  fixed_intangible_paid_m?: number | null;
  invest_paid_m?: number | null;
  invest_other_out_m?: number | null;
  invest_outflow_m?: number | null;
  invest_net_m?: number | null;
  absorb_invest_m?: number | null;
  borrow_received_m?: number | null;
  finance_other_in_m?: number | null;
  finance_inflow_m?: number | null;
  repay_debt_m?: number | null;
  dividend_interest_paid_m?: number | null;
  finance_other_out_m?: number | null;
  finance_outflow_m?: number | null;
  finance_net_m?: number | null;
  exchange_effect_m?: number | null;
  cash_increase_m?: number | null;
  cash_beginning_m?: number | null;
  cash_ending_m?: number | null;

  // 年度/累计
  sales_service_p?: number | null;
  tax_refund_p?: number | null;
  operating_other_in_p?: number | null;
  operating_inflow_p?: number | null;
  purchase_service_p?: number | null;
  employee_paid_p?: number | null;
  tax_paid_p?: number | null;
  operating_other_out_p?: number | null;
  operating_outflow_p?: number | null;
  operating_net_p?: number | null;
  invest_received_p?: number | null;
  invest_income_received_p?: number | null;
  fixed_intangible_received_p?: number | null;
  invest_other_in_p?: number | null;
  invest_inflow_p?: number | null;
  fixed_intangible_paid_p?: number | null;
  invest_paid_p?: number | null;
  invest_other_out_p?: number | null;
  invest_outflow_p?: number | null;
  invest_net_p?: number | null;
  absorb_invest_p?: number | null;
  borrow_received_p?: number | null;
  finance_other_in_p?: number | null;
  finance_inflow_p?: number | null;
  repay_debt_p?: number | null;
  dividend_interest_paid_p?: number | null;
  finance_other_out_p?: number | null;
  finance_outflow_p?: number | null;
  finance_net_p?: number | null;
  exchange_effect_p?: number | null;
  cash_increase_p?: number | null;
  cash_beginning_p?: number | null;
  cash_ending_p?: number | null;

  [key: string]: unknown;
}

/** 财报识别结果（res.json 完整结构） */
export interface FinancialStatementResult {
  company_name?: string;
  report_year?: number;
  report_month?: number;
  asset_liability?: EnterpriseBalanceData;
  profit_loss?: EnterpriseProfitLossData;
  cash_flow?: EnterpriseCashflowData;
  capability_indicators?: Record<string, unknown>;
}

/** 数据校验请求参数 */
export interface ValidateFinancialDataParams {
  enterprise_id: string;
  reportYear: number;
  reportMonth: number;
  /** 校验的表类型：balance / profitLoss / cashflow */
  tableType: 'balance' | 'profitLoss' | 'cashflow';
}

/** 数据校验结果 */
export interface ValidateFinancialDataResult {
  /** 是否通过校验 */
  valid: boolean;
  /** 错误信息列表 */
  errors: { tableName: string; message: string }[];
}

/** 确认提交财报数据参数 */
export interface ConfirmFinancialStatementParams {
  enterprise_id: string;
  reportYear: number;
  reportMonth: number;
  asset_liability?: Record<string, unknown>;
  profit_loss?: Record<string, unknown>;
  cash_flow?: Record<string, unknown>;
}
