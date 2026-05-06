/**
 * 三表趋势接口（/api/asset/.../trend-list、trend-detail）与前端表格/详情模型适配
 * 字段以 OpenAPI Enterprise*TrendVO、BalanceSheetItemVO 为准（asset-management v1.20260110）
 */
import type {
  BalanceSheetItem,
  BalanceSheetReportDetail,
  CashFlowStatementItem,
  FinancialReportListItem,
  GetBalanceSheetListResult,
  GetCashFlowStatementListResult,
  GetIncomeStatementListResult,
  IncomeStatementItem,
} from './model';

/** 资产负债趋势列表 VO（与 OpenAPI 一致） */
export interface EnterpriseBalanceTrendVO {
  id?: number;
  reportPeriod?: string;
  totalAssets?: number | null;
  totalAssetsYoy?: number | null;
  fixedAssets?: number | null;
  cashFunds?: number | null;
  cashFundsYoy?: number | null;
  accountsReceivable?: number | null;
  accountsReceivableYoy?: number | null;
  inventory?: number | null;
  inventoryYoy?: number | null;
  totalLiabilities?: number | null;
  totalLiabilitiesYoy?: number | null;
  accountsPayable?: number | null;
  accountsPayableYoy?: number | null;
  advanceReceipts?: number | null;
  advanceReceiptsYoy?: number | null;
  totalShareholdersEquity?: number | null;
  totalShareholdersEquityYoy?: number | null;
  assetLiabilityRatio?: number | null;
  reportDate?: string;
}

/** 利润表趋势列表 VO */
export interface EnterpriseProfitLossTrendVO {
  id?: number;
  reportPeriod?: string;
  operatingRevenue?: number | null;
  grossMargin?: number | null;
  netMargin?: number | null;
  nonRecurringNetProfit?: number | null;
  salesExpense?: number | null;
  managementExpense?: number | null;
  rdExpense?: number | null;
  financeExpense?: number | null;
  expenseRate?: number | null;
  parentNetProfit?: number | null;
  eps?: number | null;
}

/** 现金流量表趋势列表 VO */
export interface EnterpriseCashflowTrendVO {
  id?: number;
  reportPeriod?: string;
  operatingCashflowNet?: number | null;
  investingCashflowNet?: number | null;
  financingCashflowNet?: number | null;
  cashToNetProfitRatio?: number | null;
}

/** 三表明细行（sheet 接口，与 OpenAPI BalanceSheetItemVO 一致） */
export interface BalanceSheetLineItemVO {
  project?: string;
  endValue?: number | null;
  beginValue?: number | null;
  changeRate?: number | null;
}

function toIdString(id: number | string | undefined): string {
  if (id === undefined || id === null) return '';
  return String(id);
}

/** trend-list 解包：兼容 data 为数组或 { records }（已由 defHttp 再包一层时） */
export function unwrapTrendListArray(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>;
    if (Array.isArray(o.records)) return o.records;
    if (Array.isArray(o.items)) return o.items;
    if (Array.isArray(o.list)) return o.list;
  }
  return [];
}

export function adaptEnterpriseBalanceTrendVO(row: EnterpriseBalanceTrendVO): BalanceSheetItem {
  return {
    id: toIdString(row.id),
    reportPeriod: row.reportPeriod,
    reportDate: row.reportDate,
    totalAssets: row.totalAssets ?? undefined,
    totalAssetsYoy: row.totalAssetsYoy ?? undefined,
    fixedAssets: row.fixedAssets ?? undefined,
    monetaryFunds: row.cashFunds ?? undefined,
    monetaryFundsYoy: row.cashFundsYoy ?? undefined,
    accountsReceivable: row.accountsReceivable ?? undefined,
    accountsReceivableYoy: row.accountsReceivableYoy ?? undefined,
    inventory: row.inventory ?? undefined,
    inventoryYoy: row.inventoryYoy ?? undefined,
    totalLiabilities: row.totalLiabilities ?? undefined,
    totalLiabilitiesYoy: row.totalLiabilitiesYoy ?? undefined,
    accountsPayable: row.accountsPayable ?? undefined,
    accountsPayableYoy: row.accountsPayableYoy ?? undefined,
    advancesFromCustomers: row.advanceReceipts ?? undefined,
    advancesFromCustomersYoy: row.advanceReceiptsYoy ?? undefined,
    totalShareholdersEquity: row.totalShareholdersEquity ?? undefined,
    totalShareholdersEquityYoy: row.totalShareholdersEquityYoy ?? undefined,
    debtToAssetRatio: row.assetLiabilityRatio ?? undefined,
  };
}

export function adaptBalanceTrendListResponse(raw: unknown): GetBalanceSheetListResult {
  const rows = unwrapTrendListArray(raw) as EnterpriseBalanceTrendVO[];
  const items = rows.map((r) => adaptEnterpriseBalanceTrendVO(r));
  return { items, total: items.length };
}

export function adaptEnterpriseProfitLossTrendVO(row: EnterpriseProfitLossTrendVO): IncomeStatementItem {
  return {
    id: toIdString(row.id),
    reportPeriod: row.reportPeriod,
    operatingRevenue: row.operatingRevenue ?? undefined,
    grossProfitMargin: row.grossMargin ?? undefined,
    netProfitMargin: row.netMargin ?? undefined,
    deductedNetProfit: row.nonRecurringNetProfit ?? undefined,
    salesExpenses: row.salesExpense ?? undefined,
    administrativeExpenses: row.managementExpense ?? undefined,
    rdExpenses: row.rdExpense ?? undefined,
    financialExpenses: row.financeExpense ?? undefined,
    expenseRatio: row.expenseRate ?? undefined,
    netProfitAttributableToParent: row.parentNetProfit ?? undefined,
    earningsPerShare: row.eps ?? undefined,
  };
}

export function adaptProfitLossTrendListResponse(raw: unknown): GetIncomeStatementListResult {
  const rows = unwrapTrendListArray(raw) as EnterpriseProfitLossTrendVO[];
  const items = rows.map((r) => adaptEnterpriseProfitLossTrendVO(r));
  return { items, total: items.length };
}

export function adaptEnterpriseCashflowTrendVO(row: EnterpriseCashflowTrendVO): CashFlowStatementItem {
  return {
    id: toIdString(row.id),
    reportPeriod: row.reportPeriod,
    netCashFlowFromOperatingActivities: row.operatingCashflowNet ?? undefined,
    netCashFlowFromInvestingActivities: row.investingCashflowNet ?? undefined,
    netCashFlowFromFinancingActivities: row.financingCashflowNet ?? undefined,
    netCashToProfitRatio: row.cashToNetProfitRatio ?? undefined,
  };
}

export function adaptCashflowTrendListResponse(raw: unknown): GetCashFlowStatementListResult {
  const rows = unwrapTrendListArray(raw) as EnterpriseCashflowTrendVO[];
  const items = rows.map((r) => adaptEnterpriseCashflowTrendVO(r));
  return { items, total: items.length };
}

/** sheet 行 → 资产负债表校验态「期末 / 年初」行 */
export function adaptBalanceSheetLinesToFinancialReportList(
  lines: BalanceSheetLineItemVO[],
): FinancialReportListItem[] {
  return lines.map((line, index) => ({
    rowIndex: index + 1,
    itemName: line.project ?? '',
    periodEndAmount: Number(line.endValue ?? 0),
    beginningAmount: Number(line.beginValue ?? 0),
  }));
}

/** sheet 行 → 利润表校验态（本期=endValue，本年累计=beginValue；OpenAPI 与 VO 字段语义） */
export function adaptProfitLossSheetLinesToValidationRows(lines: BalanceSheetLineItemVO[]) {
  return lines.map((line, index) => ({
    rowIndex: index + 1,
    itemName: line.project ?? '',
    currentPeriod: Number(line.endValue ?? 0),
    yearToDate: Number(line.beginValue ?? 0),
    previousPeriod: 0,
  }));
}

/** 现金流趋势 VO → 校验态四行（无 sheet 接口时的占位展示） */
export function adaptCashflowTrendVOToValidationRows(vo: EnterpriseCashflowTrendVO) {
  const pairs: { label: string; monthly: number; annually: number }[] = [
    {
      label: '经营活动现金流量净额',
      monthly: Number(vo.operatingCashflowNet ?? 0),
      annually: Number(vo.operatingCashflowNet ?? 0),
    },
    {
      label: '投资活动现金流量净额',
      monthly: Number(vo.investingCashflowNet ?? 0),
      annually: Number(vo.investingCashflowNet ?? 0),
    },
    {
      label: '筹资活动现金流量净额',
      monthly: Number(vo.financingCashflowNet ?? 0),
      annually: Number(vo.financingCashflowNet ?? 0),
    },
    {
      label: '净现比(经营现金流/净利润)',
      monthly: Number(vo.cashToNetProfitRatio ?? 0),
      annually: Number(vo.cashToNetProfitRatio ?? 0),
    },
  ];
  return pairs.map((p, index) => ({
    rowIndex: index + 1,
    itemName: p.label,
    monthly: p.monthly,
    annually: p.annually,
  }));
}

const emptyReportMeta = (): Pick<
  BalanceSheetReportDetail,
  'editCount' | 'lastEditTime' | 'lastEditPerson' | 'lastEditSummary' | 'lastEditVersion' | 'filePath'
> => ({
  editCount: 0,
  lastEditTime: '',
  lastEditPerson: '',
  lastEditSummary: '',
  lastEditVersion: '',
  filePath: '',
});

export function adaptBalanceTrendDetailWithSheet(
  trend: EnterpriseBalanceTrendVO | null | undefined,
  sheetLines: BalanceSheetLineItemVO[],
): BalanceSheetReportDetail | null {
  if (!trend) return null;
  return {
    ...emptyReportMeta(),
    financialReportList: adaptBalanceSheetLinesToFinancialReportList(sheetLines),
  };
}

export function adaptProfitLossTrendDetailWithSheet(
  trend: EnterpriseProfitLossTrendVO | null | undefined,
  sheetLines: BalanceSheetLineItemVO[],
): BalanceSheetReportDetail | null {
  if (!trend) return null;
  return {
    ...emptyReportMeta(),
    financialReportList: adaptProfitLossSheetLinesToValidationRows(sheetLines) as unknown as FinancialReportListItem[],
  };
}

export function adaptCashflowTrendDetailToReportDetail(
  trend: EnterpriseCashflowTrendVO | null | undefined,
): BalanceSheetReportDetail | null {
  if (!trend) return null;
  return {
    ...emptyReportMeta(),
    financialReportList: adaptCashflowTrendVOToValidationRows(trend) as unknown as FinancialReportListItem[],
  };
}

/** 从 yyyy-MM 解析 reportYear / reportMonth（供 sheet 查询） */
export function parseReportPeriodYm(reportPeriod: string | undefined): {
  reportYear: number;
  reportMonth: number;
} | null {
  if (!reportPeriod || !/^\d{4}-\d{1,2}$/.test(reportPeriod.trim())) return null;
  const [ys, ms] = reportPeriod.trim().split('-');
  const reportYear = Number(ys);
  const reportMonth = Number(ms);
  if (!reportYear || !reportMonth) return null;
  return { reportYear, reportMonth };
}
