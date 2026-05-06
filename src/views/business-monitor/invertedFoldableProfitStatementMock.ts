/**
 * 倒置折叠利润表 — 科目清单与本地 mock 矩阵（与 docs/private/倒置折叠表格的需求-利润表.md 一致）。
 */
import { collectAllPeriodIds, yearPeriodId } from './invertedFoldableIndicatorPeriods';
import {
  uniqueGroupMatrixKeysInOrder,
  type CellValue,
  type IndicatorDef,
  type ValueMatrix,
} from './invertedFoldableIndicatorTypes';

/** 每股收益段仅展示明细，mock 不写分组合计矩阵。 */
const PL_EPS_SECTION_MATRIX_KEY = 'pl_eps_section';

export const PROFIT_STATEMENT_ROWS: IndicatorDef[] = [
  { group: '营业总收入', groupMatrixKey: 'pl_rev_section', key: 'pl_rev', title: '营业收入', format: 'amountYi' },

  { group: '营业总成本', groupMatrixKey: 'pl_cost_section', key: 'pl_cogs', title: '营业成本', format: 'amountYi' },
  { group: '营业总成本', groupMatrixKey: 'pl_cost_section', key: 'pl_rd', title: '研发费用', format: 'amountYi' },
  {
    group: '营业总成本',
    groupMatrixKey: 'pl_cost_section',
    key: 'pl_taxes',
    title: '营业税金及附加',
    format: 'amountWan',
  },
  { group: '营业总成本', groupMatrixKey: 'pl_cost_section', key: 'pl_selling', title: '销售费用', format: 'amountYi' },
  { group: '营业总成本', groupMatrixKey: 'pl_cost_section', key: 'pl_admin', title: '管理费用', format: 'amountYi' },
  { group: '营业总成本', groupMatrixKey: 'pl_cost_section', key: 'pl_fin', title: '财务费用', format: 'amountWan' },
  {
    group: '营业总成本',
    groupMatrixKey: 'pl_cost_section',
    key: 'pl_interest_exp',
    title: '利息费用',
    format: 'amountWan',
    titleIndentLevel: 2,
  },
  {
    group: '营业总成本',
    groupMatrixKey: 'pl_cost_section',
    key: 'pl_interest_inc',
    title: '利息收入',
    format: 'amountWan',
    titleIndentLevel: 2,
  },
  { group: '营业总成本', groupMatrixKey: 'pl_cost_section', key: 'pl_other_inc', title: '其他收益', format: 'amountYi' },
  {
    group: '营业总成本',
    groupMatrixKey: 'pl_cost_section',
    key: 'pl_fv_gain',
    title: '公允价值变动收益',
    format: 'amountWan',
  },
  { group: '营业总成本', groupMatrixKey: 'pl_cost_section', key: 'pl_inv_inc', title: '投资收益', format: 'amountWan' },
  {
    group: '营业总成本',
    groupMatrixKey: 'pl_cost_section',
    key: 'pl_asset_imp',
    title: '资产减值损失(新)',
    format: 'amountWan',
  },
  {
    group: '营业总成本',
    groupMatrixKey: 'pl_cost_section',
    key: 'pl_credit_imp',
    title: '信用减值损失(新)',
    format: 'amountWan',
  },

  {
    group: '营业利润',
    groupMatrixKey: 'pl_op_section',
    key: 'pl_nonop_inc',
    title: '加:营业外收入',
    format: 'amountWan',
  },
  {
    group: '营业利润',
    groupMatrixKey: 'pl_op_section',
    key: 'pl_nonop_exp',
    title: '减:营业外支出',
    format: 'amountWan',
  },

  { group: '利润总额', groupMatrixKey: 'pl_pbt_section', key: 'pl_tax', title: '减:所得税', format: 'amountYi' },

  {
    group: '净利润',
    groupMatrixKey: 'pl_np_section',
    key: 'pl_cls_cont',
    title: '按经营持续性分类',
    format: 'amountYi',
    noPeriodValues: true,
  },
  {
    group: '净利润',
    groupMatrixKey: 'pl_np_section',
    key: 'pl_np_cont',
    title: '持续经营净利润',
    format: 'amountYi',
    titleIndentLevel: 2,
  },
  {
    group: '净利润',
    groupMatrixKey: 'pl_np_section',
    key: 'pl_cls_own',
    title: '按所有权归属分类',
    format: 'amountYi',
    noPeriodValues: true,
  },
  {
    group: '净利润',
    groupMatrixKey: 'pl_np_section',
    key: 'pl_np_parent',
    title: '归属于母公司股东的净利润',
    format: 'amountYi',
    titleIndentLevel: 2,
  },
  {
    group: '净利润',
    groupMatrixKey: 'pl_np_section',
    key: 'pl_np_minority',
    title: '少数股东损益',
    format: 'amountWan',
    titleIndentLevel: 2,
  },
  {
    group: '净利润',
    groupMatrixKey: 'pl_np_section',
    key: 'pl_np_adj',
    title: '扣除非经常性损益后的净利润',
    format: 'amountYi',
  },

  {
    group: '每股收益',
    groupMatrixKey: PL_EPS_SECTION_MATRIX_KEY,
    key: 'pl_eps_basic',
    title: '基本每股收益(元)',
    format: 'yuan',
  },
  {
    group: '每股收益',
    groupMatrixKey: PL_EPS_SECTION_MATRIX_KEY,
    key: 'pl_eps_diluted',
    title: '稀释每股收益(元)',
    format: 'yuan',
  },

  {
    group: '其他综合收益',
    groupMatrixKey: 'pl_oci_section',
    key: 'pl_oci_parent',
    title: '归属于母公司股东的其他综合收益',
    format: 'amountWan',
  },

  {
    group: '综合收益总额',
    groupMatrixKey: 'pl_comp_section',
    key: 'pl_tci_parent',
    title: '归属于母公司股东的综合收益总额',
    format: 'amountYi',
  },
  {
    group: '综合收益总额',
    groupMatrixKey: 'pl_comp_section',
    key: 'pl_tci_minority',
    title: '归属于少数股东的综合收益总额',
    format: 'amountWan',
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
      return Math.round(randomInRange(seed, 0.05, 12) * 100) / 100;
    case 'amountWan':
      return Math.round(randomInRange(seed, -2500, 9500) * 100) / 100;
    case 'yuan':
      return Math.round(randomInRange(seed, 0.1, 3.5) * 100) / 100;
    default:
      return 0;
  }
}

function mockGroupTotalMain(seed: number): number {
  return Math.round(randomInRange(seed, 0.2, 11) * 100) / 100;
}

/** 公允价值变动收益：部分期次无披露，与示例图一致可为 null */
function fairValueMainForPeriod(periodId: string, seed: number): number | null {
  const h = seedHash(`fv|null|${periodId}`) % 100;
  if (h < 28) return null;
  return mockMainForFormat('amountWan', seed);
}

export function buildProfitStatementValueMatrix(): ValueMatrix {
  const allIds = collectAllPeriodIds();
  const matrix: ValueMatrix = {};

  for (const row of PROFIT_STATEMENT_ROWS) {
    if (row.noPeriodValues) continue;
    matrix[row.key] = {};
    for (const periodId of allIds) {
      const h = seedHash(`${row.key}|${periodId}`);
      let main: number | null;
      if (row.key === 'pl_fv_gain') {
        main = fairValueMainForPeriod(periodId, h);
      } else {
        main = mockMainForFormat(row.format, h);
      }
      const dh = seedHash(`d|${row.key}|${periodId}`);
      let deltaPct: number | null = Math.round(randomInRange(dh, -22, 22) * 100) / 100;
      if (periodId === yearPeriodId(2019)) {
        deltaPct = null;
      }
      matrix[row.key][periodId] = { main, deltaPct };
    }
  }

  for (const gKey of uniqueGroupMatrixKeysInOrder(PROFIT_STATEMENT_ROWS)) {
    if (gKey === PL_EPS_SECTION_MATRIX_KEY) continue;
    matrix[gKey] = {};
    for (const periodId of allIds) {
      const h = seedHash(`g|${gKey}|${periodId}`);
      const main = mockGroupTotalMain(h);
      const dh = seedHash(`gd|${gKey}|${periodId}`);
      let deltaPct: number | null = Math.round(randomInRange(dh, -15, 15) * 100) / 100;
      if (periodId === yearPeriodId(2019)) {
        deltaPct = null;
      }
      matrix[gKey][periodId] = { main, deltaPct };
    }
  }

  return matrix;
}

export const PROFIT_STATEMENT_VALUE_MATRIX: ValueMatrix = buildProfitStatementValueMatrix();

export function getProfitStatementCell(
  matrix: ValueMatrix,
  rowKey: string,
  periodId: string,
): CellValue {
  return matrix[rowKey]?.[periodId] ?? { main: null, deltaPct: null };
}
