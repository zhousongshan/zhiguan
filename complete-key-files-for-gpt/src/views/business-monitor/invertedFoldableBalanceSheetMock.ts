/**
 * 倒置折叠资产负债表 — 科目清单与本地 mock 矩阵。
 * 「负债合计」仅保留分组标题行（加粗），无合计明细行。
 * 「资产总计」在「其他非流动资产」与「流动负债」之间为加粗分组行，无明细行。
 */
import { collectAllPeriodIds, yearPeriodId } from './invertedFoldableIndicatorPeriods';
import {
  uniqueGroupMatrixKeysInOrder,
  type CellValue,
  type IndicatorDef,
  type ValueMatrix,
} from './invertedFoldableIndicatorTypes';

export const BALANCE_SHEET_ROWS: IndicatorDef[] = [
  // 流动资产
  { group: '流动资产', groupMatrixKey: 'bs_ca_section', key: 'bs_ca_cash', title: '货币资金', format: 'amountYi' },
  {
    group: '流动资产',
    groupMatrixKey: 'bs_ca_section',
    key: 'bs_ca_trading',
    title: '交易性金融资产',
    format: 'amountYi',
  },
  { group: '流动资产', groupMatrixKey: 'bs_ca_section', key: 'bs_ca_ar', title: '应收账款', format: 'amountYi' },
  {
    group: '流动资产',
    groupMatrixKey: 'bs_ca_section',
    key: 'bs_ca_financing',
    title: '应收款项融资',
    format: 'amountYi',
  },
  { group: '流动资产', groupMatrixKey: 'bs_ca_section', key: 'bs_ca_prepaid', title: '预付款项', format: 'amountWan' },
  {
    group: '流动资产',
    groupMatrixKey: 'bs_ca_section',
    key: 'bs_ca_other_ar',
    title: '其他应收款合计',
    format: 'amountYi',
  },
  { group: '流动资产', groupMatrixKey: 'bs_ca_section', key: 'bs_ca_inventory', title: '存货', format: 'amountYi' },
  { group: '流动资产', groupMatrixKey: 'bs_ca_section', key: 'bs_ca_contract', title: '合同资产', format: 'amountWan' },
  { group: '流动资产', groupMatrixKey: 'bs_ca_section', key: 'bs_ca_other', title: '其他流动资产', format: 'amountYi' },
  // 非流动资产
  {
    group: '非流动资产',
    groupMatrixKey: 'bs_nca_section',
    key: 'bs_nca_invest',
    title: '投资性房地产',
    format: 'amountYi',
  },
  { group: '非流动资产', groupMatrixKey: 'bs_nca_section', key: 'bs_nca_ppe', title: '固定资产', format: 'amountYi' },
  { group: '非流动资产', groupMatrixKey: 'bs_nca_section', key: 'bs_nca_cip', title: '在建工程', format: 'amountWan' },
  { group: '非流动资产', groupMatrixKey: 'bs_nca_section', key: 'bs_nca_rou', title: '使用权资产', format: 'amountYi' },
  { group: '非流动资产', groupMatrixKey: 'bs_nca_section', key: 'bs_nca_ia', title: '无形资产', format: 'amountYi' },
  { group: '非流动资产', groupMatrixKey: 'bs_nca_section', key: 'bs_nca_gw', title: '商誉', format: 'amountWan' },
  {
    group: '非流动资产',
    groupMatrixKey: 'bs_nca_section',
    key: 'bs_nca_ltdeferred',
    title: '长期待摊费用',
    format: 'amountWan',
  },
  { group: '非流动资产', groupMatrixKey: 'bs_nca_section', key: 'bs_nca_dta', title: '递延所得税资产', format: 'amountYi' },
  {
    group: '非流动资产',
    groupMatrixKey: 'bs_nca_section',
    key: 'bs_nca_other',
    title: '其他非流动资产',
    format: 'amountYi',
  },
  // 资产总计：加粗分组行，位于非流动资产与流动负债之间
  {
    group: '资产总计',
    groupMatrixKey: 'bs_ta_section',
    key: 'bs_ta_section',
    title: '资产总计',
    format: 'amountYi',
    omitIndicatorRow: true,
  },
  // 流动负债
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_st_borrow',
    title: '短期借款',
    format: 'amountYi',
  },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_trading_liab',
    title: '交易性金融负债',
    format: 'amountWan',
  },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_ap_combo',
    title: '应付票据及应付账款',
    format: 'amountYi',
  },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_notes',
    title: '应付票据',
    format: 'amountYi',
    titleIndentLevel: 2,
  },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_ap',
    title: '应付账款',
    format: 'amountYi',
    titleIndentLevel: 2,
  },
  { group: '流动负债', groupMatrixKey: 'bs_cl_section', key: 'bs_cl_advances', title: '预收款项', format: 'amountWan' },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_contract_liab',
    title: '合同负债',
    format: 'amountYi',
  },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_payroll',
    title: '应付职工薪酬',
    format: 'amountYi',
  },
  { group: '流动负债', groupMatrixKey: 'bs_cl_section', key: 'bs_cl_tax', title: '应交税费', format: 'amountWan' },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_other_pay',
    title: '其他应付款合计',
    format: 'amountYi',
  },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_st_noncurrent',
    title: '一年内到期的非流动负债',
    format: 'amountYi',
  },
  {
    group: '流动负债',
    groupMatrixKey: 'bs_cl_section',
    key: 'bs_cl_other_cl',
    title: '其他流动负债',
    format: 'amountWan',
  },
  // 非流动负债
  { group: '非流动负债', groupMatrixKey: 'bs_ncl_section', key: 'bs_ncl_lease', title: '租赁负债', format: 'amountYi' },
  {
    group: '非流动负债',
    groupMatrixKey: 'bs_ncl_section',
    key: 'bs_ncl_deferred_inc',
    title: '递延收益',
    format: 'amountWan',
  },
  {
    group: '非流动负债',
    groupMatrixKey: 'bs_ncl_section',
    key: 'bs_ncl_dtl',
    title: '递延所得税负债',
    format: 'amountYi',
  },
  // 负债合计：仅保留加粗分组行，不展示「负债合计 / 流动负债合计 / 非流动负债合计」明细行
  {
    group: '负债合计',
    groupMatrixKey: 'bs_tl_section',
    key: 'bs_tl_section',
    title: '负债合计',
    format: 'amountYi',
    omitIndicatorRow: true,
  },
  // 所有者权益 (或股东权益)
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_share',
    title: '实收资本 (或股本)',
    format: 'amountYi',
  },
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_capital',
    title: '资本公积',
    format: 'amountYi',
  },
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_oci',
    title: '其他综合收益',
    format: 'amountWan',
  },
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_reserve',
    title: '专项储备',
    format: 'amountWan',
  },
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_surplus',
    title: '盈余公积',
    format: 'amountYi',
  },
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_retained',
    title: '未分配利润',
    format: 'amountYi',
  },
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_parent',
    title: '归属于母公司股东权益总计',
    format: 'amountYi',
  },
  {
    group: '所有者权益 (或股东权益)',
    groupMatrixKey: 'bs_eq_section',
    key: 'bs_eq_minority',
    title: '少数股东权益',
    format: 'amountYi',
  },
  // 报告底部合计：仅保留加粗「负债和股东权益总计」分组行，无普通明细行
  {
    group: '负债和股东权益总计',
    groupMatrixKey: 'bs_total_le_section',
    key: 'bs_total_le_section',
    title: '负债和股东权益总计',
    format: 'amountYi',
    omitIndicatorRow: true,
  },
];

function seedHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function randomInRange(seed: number, min: number, max: number): number {
  const x = seed % 100000;
  return min + (x / 100000) * (max - min);
}

function mockMainForFormat(format: IndicatorDef['format'], seed: number): number {
  switch (format) {
    case 'amountYi':
      return Math.round(randomInRange(seed, 0.5, 180) * 100) / 100;
    case 'amountWan':
      return Math.round(randomInRange(seed, 50, 9500) * 100) / 100;
    case 'percent':
      return Math.round(randomInRange(seed, 2, 45) * 100) / 100;
    case 'yuan':
      return Math.round(randomInRange(seed, -5, 12) * 100) / 100;
    case 'ratio':
      return Math.round(randomInRange(seed, 0.1, 4) * 100) / 100;
    case 'days':
      return Math.round(randomInRange(seed, 40, 350) * 100) / 100;
    case 'times':
      return Math.round(randomInRange(seed, 0.2, 12) * 100) / 100;
    default:
      return 0;
  }
}

/** 分组合计：亿元量级略高于明细，便于视觉上像「加总」。 */
function mockGroupTotalMain(seed: number): number {
  return Math.round(randomInRange(seed, 12, 96) * 100) / 100;
}

export function buildBalanceSheetValueMatrix(): ValueMatrix {
  const allIds = collectAllPeriodIds();
  const matrix: ValueMatrix = {};

  for (const row of BALANCE_SHEET_ROWS) {
    if (row.omitIndicatorRow) continue;
    matrix[row.key] = {};
    for (const periodId of allIds) {
      const h = seedHash(`${row.key}|${periodId}`);
      const main = mockMainForFormat(row.format, h);
      const dh = seedHash(`d|${row.key}|${periodId}`);
      let deltaPct: number | null = Math.round(randomInRange(dh, -18, 18) * 100) / 100;
      if (periodId === yearPeriodId(2019)) {
        deltaPct = null;
      }
      matrix[row.key][periodId] = { main, deltaPct };
    }
  }

  for (const gKey of uniqueGroupMatrixKeysInOrder(BALANCE_SHEET_ROWS)) {
    matrix[gKey] = {};
    for (const periodId of allIds) {
      const h = seedHash(`g|${gKey}|${periodId}`);
      const main = mockGroupTotalMain(h);
      const dh = seedHash(`gd|${gKey}|${periodId}`);
      let deltaPct: number | null = Math.round(randomInRange(dh, -12, 12) * 100) / 100;
      if (periodId === yearPeriodId(2019)) {
        deltaPct = null;
      }
      matrix[gKey][periodId] = { main, deltaPct };
    }
  }

  return matrix;
}

export const BALANCE_SHEET_VALUE_MATRIX: ValueMatrix = buildBalanceSheetValueMatrix();

export function getBalanceSheetCell(
  matrix: ValueMatrix,
  rowKey: string,
  periodId: string,
): CellValue {
  return matrix[rowKey]?.[periodId] ?? { main: null, deltaPct: null };
}
