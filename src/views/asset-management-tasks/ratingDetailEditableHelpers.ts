import type {
  EnterpriseRatingDetail,
  OtherKeyClause,
  RepurchaseClause,
  ShareholderEquityItem,
  TopShareholderItem,
  LoanItem,
  GuaranteeItem,
  WorkPlanItem,
} from '@/api/enterprise-rating/model';
import type { RatingTaskSituationFormModel } from '@/types/ratingDetailForm';

export function generateRatingRowId() {
  return `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** 接口可能返回数字或数字字符串；空串无法解析则为 null，供 AInputNumber 使用 */
export function parseOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const s = String(value).trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** API 行类型无索引签名，经 unknown 转为可写 Record，避免 TS 误判断言重叠 */
function asRow(row: unknown): Record<string, unknown> {
  return row as Record<string, unknown>;
}

function normalizeShareholderEquityRow(row: Record<string, unknown>) {
  row.paidAmount = parseOptionalNumber(row.paidAmount);
  row.shareholdingRatio = parseOptionalNumber(row.shareholdingRatio);
}

function normalizeRepurchaseRow(row: Record<string, unknown>) {
  row.repurchaseAmount = parseOptionalNumber(row.repurchaseAmount);
  row.repurchaseRate = parseOptionalNumber(row.repurchaseRate);
}

function normalizeTopShareholderRow(row: Record<string, unknown>) {
  row.subscribedAmount = parseOptionalNumber(row.subscribedAmount);
  row.paidAmount = parseOptionalNumber(row.paidAmount);
  row.shareholdingRatio = parseOptionalNumber(row.shareholdingRatio);
}

function normalizeLoanRow(row: Record<string, unknown>) {
  row.amount = parseOptionalNumber(row.amount);
  row.rate = parseOptionalNumber(row.rate);
}

function normalizeGuaranteeRow(row: Record<string, unknown>) {
  row.amount = parseOptionalNumber(row.amount);
  row.rate = parseOptionalNumber(row.rate);
}

function ensureIds(rows: unknown[] | undefined) {
  if (!rows?.length) return;
  for (const row of rows) {
    if (row && typeof row === 'object' && !(row as { id?: string }).id) {
      (row as unknown as { id: string }).id = generateRatingRowId();
    }
  }
}

/** 保证任务详情上存在 ratingDetail 并完成嵌套初始化 */
export function ensureTaskRatingDetail(detail: { ratingDetail?: Partial<EnterpriseRatingDetail> }) {
  if (!detail.ratingDetail) {
    detail.ratingDetail = {};
  }
  ensureRatingDetailDraft(detail.ratingDetail);
}

/** 为 EditableTable 补全行 id，并保证 ratingDetail 嵌套结构存在 */
export function ensureRatingDetailDraft(rd: Partial<EnterpriseRatingDetail>) {
  rd.shareholderEquity ??= [];
  for (const row of rd.shareholderEquity) {
    const r = asRow(row);
    if (r.executives != null && r.remark == null) {
      r.remark = r.executives as string;
    }
    delete r.executives;
    normalizeShareholderEquityRow(r);
  }
  rd.repurchaseClauses ??= [];
  for (const row of rd.repurchaseClauses) {
    normalizeRepurchaseRow(asRow(row));
  }
  rd.otherKeyClauses ??= [];
  rd.topShareholders ??= [];
  for (const row of rd.topShareholders) {
    normalizeTopShareholderRow(asRow(row));
  }
  rd.internalLoanGuarantee ??= {
    lenders: [],
    borrowers: [],
    guarantors: [],
    guaranteedParties: [],
  };
  rd.externalLoanGuarantee ??= {
    lenders: [],
    borrowers: [],
    guarantors: [],
    guaranteedParties: [],
  };
  rd.workPlan ??= [];
  if (rd.riskMatters === undefined) rd.riskMatters = '';

  ensureIds(rd.shareholderEquity);
  ensureIds(rd.repurchaseClauses);
  ensureIds(rd.otherKeyClauses);
  ensureIds(rd.topShareholders);
  ensureIds(rd.workPlan);

  const ig = rd.internalLoanGuarantee;
  for (const row of ig.lenders) normalizeLoanRow(asRow(row));
  for (const row of ig.borrowers) normalizeLoanRow(asRow(row));
  for (const row of ig.guarantors) normalizeGuaranteeRow(asRow(row));
  for (const row of ig.guaranteedParties) normalizeGuaranteeRow(asRow(row));
  ensureIds(ig.lenders);
  ensureIds(ig.borrowers);
  ensureIds(ig.guarantors);
  ensureIds(ig.guaranteedParties);

  const eg = rd.externalLoanGuarantee;
  for (const row of eg.lenders) normalizeLoanRow(asRow(row));
  for (const row of eg.borrowers) normalizeLoanRow(asRow(row));
  for (const row of eg.guarantors) normalizeGuaranteeRow(asRow(row));
  for (const row of eg.guaranteedParties) normalizeGuaranteeRow(asRow(row));
  ensureIds(eg.lenders);
  ensureIds(eg.borrowers);
  ensureIds(eg.guarantors);
  ensureIds(eg.guaranteedParties);
}

export function createEmptyShareholderEquityRow(): ShareholderEquityItem & { id: string } {
  return {
    id: generateRatingRowId(),
    investor: '',
    time: '',
    paidAmount: null,
    shareholdingRatio: null,
    remark: '',
  };
}

export function createEmptyRepurchaseRow(): RepurchaseClause & { id: string } {
  return {
    id: generateRatingRowId(),
    obligor: '',
    triggerCondition: '',
    repurchaseTime: '',
    repurchaseAmount: null,
    repurchaseRate: null,
    penaltyAgreement: '',
    remark: '',
  };
}

export function createEmptyOtherKeyClauseRow(): OtherKeyClause & { id: string } {
  return {
    id: generateRatingRowId(),
    title: '',
    triggerCondition: '',
    executionNode: '',
    rightsObligations: '',
    executionStatus: '',
  };
}

export function createEmptyTopShareholderRow(): TopShareholderItem & { id: string } {
  return {
    id: generateRatingRowId(),
    shareholder: '',
    subscribedAmount: null,
    paidAmount: null,
    shareholdingRatio: null,
    remark: '',
  };
}

export function createEmptyLoanRow(): LoanItem & { id: string } {
  return {
    id: generateRatingRowId(),
    partyName: '',
    amount: null,
    startDate: '',
    endDate: '',
    rate: null,
    isOverdue: '',
    remark: '',
  };
}

export function createEmptyExternalLoanRow(): LoanItem & { id: string } {
  return {
    ...createEmptyLoanRow(),
    isSameRatio: '',
  };
}

export function createEmptyGuaranteeRow(): GuaranteeItem & { id: string } {
  return {
    id: generateRatingRowId(),
    partyName: '',
    amount: null,
    startDate: '',
    endDate: '',
    rate: null,
    isOverdue: '',
    remark: '',
  };
}

export function createEmptyExternalGuaranteeRow(): GuaranteeItem & { id: string } {
  return {
    ...createEmptyGuaranteeRow(),
    isSameRatio: '',
  };
}

export function createEmptyWorkPlanRow(): WorkPlanItem & { id: string } {
  return {
    id: generateRatingRowId(),
    label: '',
    content: '',
  };
}

/** EditableTable 用列配置（title 须为纯文本） */
export const editableShareholderEquityColumns = [
  { title: '集团体系内的投资主体', dataIndex: 'investor', width: 200 },
  { title: '出资时间', dataIndex: 'time', width: 140 },
  { title: '实缴出资金额（万元）', dataIndex: 'paidAmount', width: 140 },
  { title: '截止目前持股比例（%）', dataIndex: 'shareholdingRatio', width: 150 },
  { title: '备注', dataIndex: 'remark', width: 200 },
];

export const editableRepurchaseColumns = [
  { title: '回购义务人', dataIndex: 'obligor', width: 140 },
  { title: '回购触发条件', dataIndex: 'triggerCondition', width: 160 },
  { title: '对赌回购时间', dataIndex: 'repurchaseTime', width: 110 },
  { title: '回购金额', dataIndex: 'repurchaseAmount', width: 90 },
  { title: '回购利率', dataIndex: 'repurchaseRate', width: 80 },
  { title: '违约金约定', dataIndex: 'penaltyAgreement', width: 160 },
  { title: '备注', dataIndex: 'remark', width: 200 },
];

export const editableOtherKeyClauseColumns = [
  { title: '关键条款', dataIndex: 'title', width: 140 },
  { title: '触发条件', dataIndex: 'triggerCondition', width: 160 },
  { title: '执行节点（执行时间或状态）', dataIndex: 'executionNode', width: 140 },
  { title: '涉及权力义务', dataIndex: 'rightsObligations', width: 160 },
  { title: '执行情况', dataIndex: 'executionStatus', width: 120 },
];

export const editableTopShareholderColumns = [
  { title: '股东', dataIndex: 'shareholder', width: 180 },
  { title: '认缴金额（万元）', dataIndex: 'subscribedAmount', width: 120 },
  { title: '实缴金额（万元）', dataIndex: 'paidAmount', width: 120 },
  { title: '持股比例', dataIndex: 'shareholdingRatio', width: 100 },
  { title: '备注', dataIndex: 'remark', width: 200 },
];

const internalLenderLoanRest = [
  { title: '借款金额', dataIndex: 'amount', width: 90 },
  { title: '借款开始时间', dataIndex: 'startDate', width: 110 },
  { title: '借款到期时间', dataIndex: 'endDate', width: 110 },
  { title: '借款利率', dataIndex: 'rate', width: 80 },
  { title: '是否逾期', dataIndex: 'isOverdue', width: 90 },
  { title: '备注', dataIndex: 'remark', width: 180 },
] as const;

export const editableInternalLenderLoanColumns = [
  { title: '借出方（即向本公司提供借款的单位）', dataIndex: 'partyName', width: 220 },
  ...internalLenderLoanRest,
];

export const editableInternalBorrowerLoanColumns = [
  { title: '借入方（即接受本公司借款的单位）', dataIndex: 'partyName', width: 220 },
  ...internalLenderLoanRest,
];

const internalGuaranteeRest = [
  { title: '担保金额', dataIndex: 'amount', width: 90 },
  { title: '担保开始时间', dataIndex: 'startDate', width: 110 },
  { title: '担保到期时间', dataIndex: 'endDate', width: 110 },
  { title: '担保费率', dataIndex: 'rate', width: 80 },
  { title: '主债权是否逾期', dataIndex: 'isOverdue', width: 110 },
  { title: '备注', dataIndex: 'remark', width: 180 },
] as const;

export const editableInternalGuarantorColumns = [
  { title: '担保方（即向本公司提供担保的单位）', dataIndex: 'partyName', width: 220 },
  ...internalGuaranteeRest,
];

export const editableInternalGuaranteedPartyColumns = [
  { title: '被担保方（即接受本公司担保的单位）', dataIndex: 'partyName', width: 220 },
  ...internalGuaranteeRest,
];

const externalLoanRest = [
  { title: '借款金额', dataIndex: 'amount', width: 90 },
  { title: '借款开始时间', dataIndex: 'startDate', width: 100 },
  { title: '借款到期时间', dataIndex: 'endDate', width: 100 },
  { title: '借款利率', dataIndex: 'rate', width: 80 },
  { title: '是否逾期', dataIndex: 'isOverdue', width: 80 },
  { title: '是否同股比借款', dataIndex: 'isSameRatio', width: 110 },
  { title: '备注', dataIndex: 'remark', width: 180 },
] as const;

export const editableExternalLenderLoanColumns = [
  { title: '借出方（即向本公司提供借款的单位）', dataIndex: 'partyName', width: 200 },
  ...externalLoanRest,
];

export const editableExternalBorrowerLoanColumns = [
  { title: '借入方（即接受本公司借款的单位）', dataIndex: 'partyName', width: 200 },
  ...externalLoanRest,
];

const externalGuaranteeRest = [
  { title: '担保金额', dataIndex: 'amount', width: 90 },
  { title: '担保开始时间', dataIndex: 'startDate', width: 100 },
  { title: '担保到期时间', dataIndex: 'endDate', width: 100 },
  { title: '担保费率', dataIndex: 'rate', width: 80 },
  { title: '主债权是否逾期', dataIndex: 'isOverdue', width: 110 },
  { title: '是否同股比担保', dataIndex: 'isSameRatio', width: 110 },
  { title: '备注', dataIndex: 'remark', width: 180 },
] as const;

export const editableExternalGuarantorColumns = [
  { title: '担保方（即向本公司提供担保的单位）', dataIndex: 'partyName', width: 200 },
  ...externalGuaranteeRest,
];

export const editableExternalGuaranteedPartyColumns = [
  { title: '被担保方（即接受本公司担保的单位）', dataIndex: 'partyName', width: 200 },
  ...externalGuaranteeRest,
];

export const editableWorkPlanColumns = [
  { title: '计划标题', dataIndex: 'label', width: 200 },
  { title: '计划内容', dataIndex: 'content', width: 360 },
];

/** 将项目情况表单写入 ratingDetail.projectInfo */
export function applyTaskSituationToProjectInfo(
  holder: { ratingDetail?: Partial<EnterpriseRatingDetail> },
  form: RatingTaskSituationFormModel,
) {
  ensureTaskRatingDetail(holder);
  holder.ratingDetail!.projectInfo = {
    establishDate: form.establishDate,
    companyIntro: form.companyIntro,
    industry: form.industry ?? '',
    companyType: form.companyType ?? '',
    annualProgress: form.annualProgress,
    operatingCondition: form.operatingCondition,
    specialNote: form.specialNote,
    litigationInfo: form.litigationInfo,
  };
}

/** 从已保存的 projectInfo 还原项目情况表单；无数据时返回 null */
export function hydrateTaskSituationFromProjectInfo(
  holder: { ratingDetail?: Partial<EnterpriseRatingDetail> },
): RatingTaskSituationFormModel | null {
  ensureTaskRatingDetail(holder);
  const pi = holder.ratingDetail?.projectInfo;
  if (!pi) return null;
  return {
    establishDate: pi.establishDate ?? '',
    companyIntro: pi.companyIntro ?? '',
    companyType: pi.companyType || undefined,
    industry: pi.industry || undefined,
    annualProgress: pi.annualProgress ?? '',
    operatingCondition: pi.operatingCondition ?? '',
    specialNote: pi.specialNote ?? '',
    litigationInfo: pi.litigationInfo ?? '',
  };
}
