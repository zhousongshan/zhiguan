/**
 * 财务数据库首页 GET /api/asset/enterprise-financial-statement/home-list
 * 响应 IPageFinancialDatabaseHomeVO → 前端 FinancialDataItem / BasicFetchResult
 * 字段以 OpenAPI FinancialDatabaseHomeVO 为准
 */
import type { FinancialDataItem, GetFinancialDataListResult } from './model';

/** 与 OpenAPI FinancialDatabaseHomeVO 对齐 */
export interface FinancialDatabaseHomeVO {
  enterpriseId?: number;
  enterpriseName?: string;
  monetaryFund?: number | null;
  monetaryFundComparedToBeginningYear?: number | null;
  accountsReceivable?: number | null;
  accountsReceivableComparedToBeginningYear?: number | null;
  prepayments?: number | null;
  prepaymentsComparedToBeginningYear?: number | null;
  otherReceivables?: number | null;
  otherReceivablesComparedToBeginningYear?: number | null;
  totalLiabilities?: number | null;
  netAssets?: number | null;
  totalAssets?: number | null;
  operatingRevenue?: number | null;
  administrativeExpense?: number | null;
  netProfit?: number | null;
}

export function adaptFinancialDatabaseHomeVO(row: FinancialDatabaseHomeVO): FinancialDataItem {
  const id = row.enterpriseId != null ? String(row.enterpriseId) : '';
  return {
    id,
    enterpriseName: row.enterpriseName ?? '',
    monetaryFunds: row.monetaryFund ?? undefined,
    monetaryFundsYoy: row.monetaryFundComparedToBeginningYear ?? undefined,
    accountsReceivable: row.accountsReceivable ?? undefined,
    accountsReceivableYoy: row.accountsReceivableComparedToBeginningYear ?? undefined,
    prepaidAccounts: row.prepayments ?? undefined,
    prepaidAccountsYoy: row.prepaymentsComparedToBeginningYear ?? undefined,
    otherReceivables: row.otherReceivables ?? undefined,
    otherReceivablesYoy: row.otherReceivablesComparedToBeginningYear ?? undefined,
    totalLiabilities: row.totalLiabilities ?? undefined,
    netAssets: row.netAssets ?? undefined,
    totalAssets: row.totalAssets ?? undefined,
    operatingRevenue: row.operatingRevenue ?? undefined,
    administrativeExpenses: row.administrativeExpense ?? undefined,
    netProfit: row.netProfit ?? undefined,
    isFavorite: false,
  };
}

/**
 * 解包 defHttp 已处理过的 { items, total }（来自 records）或原始 IPage
 */
export function adaptFinancialDatabaseHomeListResponse(raw: unknown): GetFinancialDataListResult {
  let rows: FinancialDatabaseHomeVO[] = [];
  let total = 0;
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>;
    if (Array.isArray(o.items)) {
      rows = o.items as FinancialDatabaseHomeVO[];
      total = Number(o.total ?? rows.length);
    } else if (Array.isArray(o.records)) {
      rows = o.records as FinancialDatabaseHomeVO[];
      total = Number(o.total ?? rows.length);
    }
  } else if (Array.isArray(raw)) {
    rows = raw as FinancialDatabaseHomeVO[];
    total = rows.length;
  }
  const items = rows.map((r) => adaptFinancialDatabaseHomeVO(r));
  return { items, total: total || items.length };
}
