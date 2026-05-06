/**
 * 倒置折叠现金流量表 — 行定义与本地 mock（与 docs/private/倒置折叠表格的需求-现金流量表.md 一致）。
 * 根时间轴列数由 ROOT_YEARS_DESC 决定（当前 7 个年报）；与示例图「约 10 列」若有差异，接入真实数据时可调整 periods 配置。
 */
import { collectAllPeriodIds, yearPeriodId } from './invertedFoldableIndicatorPeriods';
import {
  uniqueGroupMatrixKeysInOrder,
  type CellValue,
  type IndicatorDef,
  type ValueMatrix,
} from './invertedFoldableIndicatorTypes';

/** 第二段「经营活动产生的现金流量净额」与首段展示文案相同，须独立 groupRowKey。 */
const GROUP_ROW_KEY_OP_NET_SUPPLEMENT = 'cf_op_net_supplement';

export const CASH_FLOW_ROWS: IndicatorDef[] = [
  {
    group: '经营活动现金流入小计',
    groupMatrixKey: 'cf_op_in_section',
    key: 'cf_op_in_sales',
    title: '销售商品、提供劳务收到的现金',
    format: 'amountYi',
  },
  {
    group: '经营活动现金流入小计',
    groupMatrixKey: 'cf_op_in_section',
    key: 'cf_op_in_tax_refund',
    title: '收到的税收返还',
    format: 'amountWan',
  },
  {
    group: '经营活动现金流入小计',
    groupMatrixKey: 'cf_op_in_section',
    key: 'cf_op_in_other',
    title: '收到其他与经营活动有关的现金',
    format: 'amountWan',
  },

  {
    group: '经营活动现金流出小计',
    groupMatrixKey: 'cf_op_out_section',
    key: 'cf_op_out_purchase',
    title: '购买商品、接受劳务支付的现金',
    format: 'amountYi',
  },
  {
    group: '经营活动现金流出小计',
    groupMatrixKey: 'cf_op_out_section',
    key: 'cf_op_out_payroll',
    title: '支付给职工以及为职工支付的现金',
    format: 'amountYi',
  },
  {
    group: '经营活动现金流出小计',
    groupMatrixKey: 'cf_op_out_section',
    key: 'cf_op_out_taxes',
    title: '支付的各项税费',
    format: 'amountWan',
  },
  {
    group: '经营活动现金流出小计',
    groupMatrixKey: 'cf_op_out_section',
    key: 'cf_op_out_other',
    title: '支付其他与经营活动有关的现金',
    format: 'amountWan',
  },

  {
    group: '经营活动产生的现金流量净额',
    groupMatrixKey: 'cf_op_net_section',
    key: 'cf_op_net_section',
    title: '',
    format: 'amountYi',
    omitIndicatorRow: true,
  },

  {
    group: '投资活动现金流入小计',
    groupMatrixKey: 'cf_inv_in_section',
    key: 'cf_inv_in_recovery',
    title: '收回投资收到的现金',
    format: 'amountYi',
  },
  {
    group: '投资活动现金流入小计',
    groupMatrixKey: 'cf_inv_in_section',
    key: 'cf_inv_in_income',
    title: '取得投资收益收到的现金',
    format: 'amountWan',
  },
  {
    group: '投资活动现金流入小计',
    groupMatrixKey: 'cf_inv_in_section',
    key: 'cf_inv_in_dispose_fa',
    title: '处置固定资产、无形资产和其...',
    format: 'amountWan',
  },
  {
    group: '投资活动现金流入小计',
    groupMatrixKey: 'cf_inv_in_section',
    key: 'cf_inv_in_other',
    title: '收到的其他与投资活动有关的现金',
    format: 'amountWan',
  },

  {
    group: '投资活动现金流出小计',
    groupMatrixKey: 'cf_inv_out_section',
    key: 'cf_inv_out_capex',
    title: '购建固定资产、无形资产和其...',
    format: 'amountYi',
  },
  {
    group: '投资活动现金流出小计',
    groupMatrixKey: 'cf_inv_out_section',
    key: 'cf_inv_out_invest',
    title: '投资支付的现金',
    format: 'amountYi',
  },
  {
    group: '投资活动现金流出小计',
    groupMatrixKey: 'cf_inv_out_section',
    key: 'cf_inv_out_other',
    title: '支付其他与投资活动有关的现金',
    format: 'amountWan',
  },

  {
    group: '投资活动产生的现金流量净额',
    groupMatrixKey: 'cf_inv_net_section',
    key: 'cf_inv_net_section',
    title: '',
    format: 'amountYi',
    omitIndicatorRow: true,
  },

  {
    group: '筹资活动现金流入小计',
    groupMatrixKey: 'cf_fin_in_section',
    key: 'cf_fin_in_borrow',
    title: '取得借款收到的现金',
    format: 'amountYi',
  },

  {
    group: '筹资活动现金流出小计',
    groupMatrixKey: 'cf_fin_out_section',
    key: 'cf_fin_out_repay',
    title: '偿还债务所支付的现金',
    format: 'amountYi',
  },
  {
    group: '筹资活动现金流出小计',
    groupMatrixKey: 'cf_fin_out_section',
    key: 'cf_fin_out_div',
    title: '分配股利、利润或偿付利息支...',
    format: 'amountWan',
  },
  {
    group: '筹资活动现金流出小计',
    groupMatrixKey: 'cf_fin_out_section',
    key: 'cf_fin_out_other',
    title: '支付的其他与筹资活动有关的现金',
    format: 'amountWan',
  },

  {
    group: '汇率变动影响及现金余额',
    groupMatrixKey: 'cf_fx_block_section',
    key: 'cf_fx_block_section',
    title: '',
    format: 'amountYi',
    omitIndicatorRow: true,
  },

  {
    group: '汇率变动对现金及现金等价物的影响',
    groupMatrixKey: 'cf_fx_effect_section',
    key: 'cf_fx_effect_section',
    title: '',
    format: 'amountWan',
    omitIndicatorRow: true,
  },

  {
    group: '现金及现金等价物净增加额',
    groupMatrixKey: 'cf_cash_net_inc_section',
    key: 'cf_cash_net_inc_opening',
    title: '加：期初现金及现金等价物余额',
    format: 'amountYi',
  },

  {
    group: '期末现金及现金等价物余额',
    groupMatrixKey: 'cf_cash_closing_section',
    key: 'cf_cash_closing_section',
    title: '',
    format: 'amountYi',
    omitIndicatorRow: true,
  },

  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_net_profit', title: '净利润', format: 'amountYi' },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_impairment',
    title: '资产减值准备',
    format: 'amountWan',
  },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_dep_fa_inv',
    title: '固定资产和投资性房地产折旧',
    format: 'amountWan',
  },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_dep_fa_oil',
    title: '其中：固定资产折旧、油气资...',
    format: 'amountWan',
  },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_dep_inv_prop',
    title: '投资性房地产折旧',
    format: 'amountWan',
  },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_amort_ia', title: '无形资产摊销', format: 'amountWan' },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_amort_ltde',
    title: '长期待摊费用摊销',
    format: 'amountWan',
  },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_dispose_fa',
    title: '处置固定资产、无形资产和其...',
    format: 'amountWan',
  },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_fa_scrap', title: '固定资产报废损失', format: 'amountWan' },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_fv_loss', title: '公允价值变动损失', format: 'amountWan' },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_fin_exp', title: '财务费用', format: 'amountWan' },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_inv_loss', title: '投资损失', format: 'amountWan' },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_deferred_tax', title: '递延所得税', format: 'amountWan' },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_deferred_asset_dec',
    title: '其中：递延所得税资产减少',
    format: 'amountWan',
  },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_deferred_liab_inc',
    title: '递延所得税负债增加',
    format: 'amountWan',
  },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_inventory_dec', title: '存货的减少', format: 'amountWan' },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_ar_dec', title: '经营性应收项目的减少', format: 'amountWan' },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_ap_inc', title: '经营性应付项目的增加', format: 'amountWan' },
  { group: '补充资料', groupMatrixKey: 'cf_sup_section', key: 'cf_sup_other', title: '其他', format: 'amountWan' },
  {
    group: '补充资料',
    groupMatrixKey: 'cf_sup_section',
    key: 'cf_sup_op_net_recon',
    title: '经营活动产生的现金流量净额...',
    format: 'amountYi',
  },

  {
    group: '经营活动产生的现金流量净额',
    groupRowKey: GROUP_ROW_KEY_OP_NET_SUPPLEMENT,
    groupMatrixKey: 'cf_op_net_supplement_section',
    key: 'cf_sup_op_net_cash_end',
    title: '现金的期末余额',
    format: 'amountYi',
  },
  {
    group: '经营活动产生的现金流量净额',
    groupRowKey: GROUP_ROW_KEY_OP_NET_SUPPLEMENT,
    groupMatrixKey: 'cf_op_net_supplement_section',
    key: 'cf_sup_op_net_cash_begin',
    title: '减：现金的期初余额',
    format: 'amountYi',
  },
  {
    group: '经营活动产生的现金流量净额',
    groupRowKey: GROUP_ROW_KEY_OP_NET_SUPPLEMENT,
    groupMatrixKey: 'cf_op_net_supplement_section',
    key: 'cf_sup_op_net_equiv_end',
    title: '加：现金等价物的期末余额',
    format: 'amountWan',
  },
  {
    group: '经营活动产生的现金流量净额',
    groupRowKey: GROUP_ROW_KEY_OP_NET_SUPPLEMENT,
    groupMatrixKey: 'cf_op_net_supplement_section',
    key: 'cf_sup_op_net_equiv_begin',
    title: '减：现金等价物的期初余额',
    format: 'amountWan',
  },

  {
    group: '现金及现金等价物的净增加额',
    groupMatrixKey: 'cf_cash_equiv_net_section',
    key: 'cf_cash_equiv_net_section',
    title: '',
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
      return Math.round(randomInRange(seed, -8.5, 15.2) * 100) / 100;
    case 'amountWan':
      return Math.round(randomInRange(seed, -9200, 12000) * 100) / 100;
    default:
      return 0;
  }
}

function mockGroupTotalMain(seed: number): number {
  return Math.round(randomInRange(seed, -6.2, 12.8) * 100) / 100;
}

export function buildCashFlowValueMatrix(): ValueMatrix {
  const allIds = collectAllPeriodIds();
  const matrix: ValueMatrix = {};

  for (const row of CASH_FLOW_ROWS) {
    if (row.omitIndicatorRow || row.noPeriodValues) continue;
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

  for (const gKey of uniqueGroupMatrixKeysInOrder(CASH_FLOW_ROWS)) {
    matrix[gKey] = {};
    for (const periodId of allIds) {
      const h = seedHash(`gcf|${gKey}|${periodId}`);
      const main = mockGroupTotalMain(h);
      const dh = seedHash(`gdcf|${gKey}|${periodId}`);
      let deltaPct: number | null = Math.round(randomInRange(dh, -14, 14) * 100) / 100;
      if (periodId === yearPeriodId(2019)) {
        deltaPct = null;
      }
      matrix[gKey][periodId] = { main, deltaPct };
    }
  }

  return matrix;
}

export const CASH_FLOW_VALUE_MATRIX: ValueMatrix = buildCashFlowValueMatrix();

export function getCashFlowCell(matrix: ValueMatrix, rowKey: string, periodId: string): CellValue {
  return matrix[rowKey]?.[periodId] ?? { main: null, deltaPct: null };
}
