/**
 * 倒置折叠表格 — 指标清单与本地 mock 数值矩阵。
 *
 * 职责：
 * - INVERTED_FOLDABLE_INDICATORS：与设计图一致的分组 + 中文行名 + 英文 key + format。
 * - buildInvertedFoldableValueMatrix：为每个指标 × 每个周期生成确定性伪数据（seedHash）。
 * - 接入真实 API 时：保留指标定义与周期 id 约定，替换 matrix 装配逻辑即可。
 */
import { collectAllPeriodIds, yearPeriodId } from './invertedFoldableIndicatorPeriods';
import type { CellValue, IndicatorDef, ValueMatrix } from './invertedFoldableIndicatorTypes';

/**
 * 与参考图一致：关键指标 → 每股 → 盈利能力 → 财务风险 → 运营能力（全量行）。
 * key：供代码与接口字段映射；title：界面展示，须与产品文案一致。
 */
export const INVERTED_FOLDABLE_INDICATORS: IndicatorDef[] = [
  // 关键指标
  { group: '关键指标', groupMatrixKey: 'main_key_metrics', key: 'revenue', title: '营业收入', format: 'amountYi' },
  {
    group: '关键指标',
    groupMatrixKey: 'main_key_metrics',
    key: 'revenueYoy',
    title: '营业收入同比增长',
    format: 'percent',
  },
  { group: '关键指标', groupMatrixKey: 'main_key_metrics', key: 'netProfit', title: '净利润', format: 'amountYi' },
  {
    group: '关键指标',
    groupMatrixKey: 'main_key_metrics',
    key: 'netProfitYoy',
    title: '净利润同比增长',
    format: 'percent',
  },
  {
    group: '关键指标',
    groupMatrixKey: 'main_key_metrics',
    key: 'deductedNetProfit',
    title: '扣非净利润',
    format: 'amountYi',
  },
  {
    group: '关键指标',
    groupMatrixKey: 'main_key_metrics',
    key: 'deductedNetProfitYoy',
    title: '扣非净利润同比增长',
    format: 'percent',
  },
  // 每股指标
  { group: '每股指标', groupMatrixKey: 'main_per_share', key: 'eps', title: '每股收益', format: 'yuan' },
  { group: '每股指标', groupMatrixKey: 'main_per_share', key: 'bps', title: '每股净资产', format: 'yuan' },
  {
    group: '每股指标',
    groupMatrixKey: 'main_per_share',
    key: 'capitalReservePerShare',
    title: '每股资本公积金',
    format: 'yuan',
  },
  {
    group: '每股指标',
    groupMatrixKey: 'main_per_share',
    key: 'undistributedProfitPerShare',
    title: '每股未分配利润',
    format: 'yuan',
  },
  {
    group: '每股指标',
    groupMatrixKey: 'main_per_share',
    key: 'ocfPerShare',
    title: '每股经营现金流',
    format: 'yuan',
  },
  // 盈利能力
  { group: '盈利能力', groupMatrixKey: 'main_profitability', key: 'roe', title: '净资产收益率', format: 'percent' },
  {
    group: '盈利能力',
    groupMatrixKey: 'main_profitability',
    key: 'roeDiluted',
    title: '净资产收益率 - 摊薄',
    format: 'percent',
  },
  { group: '盈利能力', groupMatrixKey: 'main_profitability', key: 'roa', title: '总资产报酬率', format: 'percent' },
  {
    group: '盈利能力',
    groupMatrixKey: 'main_profitability',
    key: 'humanCapitalRoi',
    title: '人力投入回报率',
    format: 'percent',
  },
  { group: '盈利能力', groupMatrixKey: 'main_profitability', key: 'grossMargin', title: '销售毛利率', format: 'percent' },
  { group: '盈利能力', groupMatrixKey: 'main_profitability', key: 'netMargin', title: '销售净利率', format: 'percent' },
  // 财务风险
  {
    group: '财务风险',
    groupMatrixKey: 'main_financial_risk',
    key: 'assetLiabilityRatio',
    title: '资产负债率',
    format: 'percent',
  },
  { group: '财务风险', groupMatrixKey: 'main_financial_risk', key: 'currentRatio', title: '流动比率', format: 'ratio' },
  { group: '财务风险', groupMatrixKey: 'main_financial_risk', key: 'quickRatio', title: '速动比率', format: 'ratio' },
  {
    group: '财务风险',
    groupMatrixKey: 'main_financial_risk',
    key: 'equityMultiplier',
    title: '权益乘数',
    format: 'ratio',
  },
  {
    group: '财务风险',
    groupMatrixKey: 'main_financial_risk',
    key: 'debtToEquityRatio',
    title: '产权比率',
    format: 'ratio',
  },
  {
    group: '财务风险',
    groupMatrixKey: 'main_financial_risk',
    key: 'equityRatio',
    title: '股东权益比率',
    format: 'percent',
  },
  {
    group: '财务风险',
    groupMatrixKey: 'main_financial_risk',
    key: 'cashFlowRatio',
    title: '现金流量比率',
    format: 'ratio',
  },
  // 运营能力
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'inventoryTurnoverDays',
    title: '存货周转天数',
    format: 'days',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'arTurnoverDays',
    title: '应收账款周转天数',
    format: 'days',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'apTurnoverDays',
    title: '应付账款周转天数',
    format: 'days',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'cashConversionCycle',
    title: '现金循环周期',
    format: 'days',
  },
  { group: '运营能力', groupMatrixKey: 'main_operations', key: 'operatingCycle', title: '营业周期', format: 'days' },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'totalAssetTurnover',
    title: '总资产周转率',
    format: 'times',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'inventoryTurnover',
    title: '存货周转率',
    format: 'times',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'arTurnover',
    title: '应收账款周转率',
    format: 'times',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'apTurnover',
    title: '应付账款周转率',
    format: 'times',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'currentAssetTurnover',
    title: '流动资产周转率',
    format: 'times',
  },
  {
    group: '运营能力',
    groupMatrixKey: 'main_operations',
    key: 'fixedAssetTurnover',
    title: '固定资产周转率',
    format: 'times',
  },
];

/** FNV-1a 风格哈希，保证同一 key+period 组合得到稳定主值（便于演示与回归）。 */
function seedHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 将 seed 映射到 [min, max) 区间内的浮点数，用于 mock 主值与涨跌。 */
function randomInRange(seed: number, min: number, max: number): number {
  const x = seed % 100000;
  return min + (x / 100000) * (max - min);
}

/**
 * 按指标格式生成主值 mock；部分指标（如现金流量比率）使用独立区间以贴近可负场景。
 */
function mockMainForFormat(format: IndicatorDef['format'], seed: number, key: string): number {
  switch (format) {
    case 'amountYi':
      return Math.round(randomInRange(seed, 30, 220) * 100) / 100;
    case 'percent':
      return Math.round(randomInRange(seed, 2, 45) * 100) / 100;
    case 'yuan': {
      const v = randomInRange(seed, -5, 12);
      return Math.round(v * 100) / 100;
    }
    case 'ratio': {
      let min = 0.1;
      let max = 4;
      if (key === 'cashFlowRatio') {
        min = -1;
        max = 1;
      }
      return Math.round(randomInRange(seed, min, max) * 100) / 100;
    }
    case 'days':
      return Math.round(randomInRange(seed, 40, 350) * 100) / 100;
    case 'times':
      return Math.round(randomInRange(seed, 0.2, 12) * 100) / 100;
    default:
      return 0;
  }
}

/**
 * 构建全量矩阵：每个指标 × collectAllPeriodIds 中每个周期各一格。
 * 2019 年报列：无更旧一年可比，deltaPct 置 null（副行不展示）。
 */
export function buildInvertedFoldableValueMatrix(): ValueMatrix {
  const allIds = collectAllPeriodIds();
  const matrix: ValueMatrix = {};

  for (const ind of INVERTED_FOLDABLE_INDICATORS) {
    matrix[ind.key] = {};
    for (const periodId of allIds) {
      const h = seedHash(`${ind.key}|${periodId}`);
      const main = mockMainForFormat(ind.format, h, ind.key);
      const dh = seedHash(`d|${ind.key}|${periodId}`);
      let deltaPct: number | null = Math.round(randomInRange(dh, -25, 25) * 100) / 100;
      if (periodId === yearPeriodId(2019)) {
        deltaPct = null;
      }
      matrix[ind.key][periodId] = { main, deltaPct };
    }
  }
  return matrix;
}

/** 模块级单例，避免每次渲染重复构建。 */
export const INVERTED_FOLDABLE_VALUE_MATRIX: ValueMatrix = buildInvertedFoldableValueMatrix();

/** 安全读取一格；缺 key 时返回空主值与 null 副值。 */
export function getCellValue(
  matrix: ValueMatrix,
  indicatorKey: string,
  periodId: string,
): CellValue {
  return matrix[indicatorKey]?.[periodId] ?? { main: null, deltaPct: null };
}

/**
 * =============================================================================
 * 对接真实接口时：后端应提供的数据形态（约定）
 * =============================================================================
 *
 * 1) 指标元数据（可与 INVERTED_FOLDABLE_INDICATORS 合并或后端下发）
 *    - 前端已用 INVERTED_FOLDABLE_INDICATORS 写死行顺序与 key；若后端要驱动行集合，
 *      需保证 `key` 与下列矩阵中的键一致，`title/group/format` 可覆盖展示。
 *
 * 2) 数值矩阵 ValueMatrix（核心）
 *    类型：`Record<rowKey, Record<periodId, CellValue>>`
 *    - 主指标表：键与 INVERTED_FOLDABLE_INDICATORS[].key 一致（如 `revenue`、`roe`）；分组行不读矩阵。
 *    - 资产负债/利润/现金流等转置表：另含各分组的 `groupMatrixKey`（英文段级键）对应分组合计行。
 *    - `periodId`：与时间列算法一致，见 `invertedFoldableIndicatorPeriods.ts`：
 *        - 年报：`Y:2025`、`Y:2024` …
 *        - 季报：`Y:2025:Q1` … `Y:2025:Q4`
 *        - 月报：`Y:2025:Q1:M1` … `M3`（每季三个月）
 *    - `CellValue`：
 *        - `main`：主值数值；无数据用 `null`（界面显示「-」）。
 *        - `deltaPct`：同比/环比涨跌，单位「百分点数值」如 18.71 表示 +18.71%；
 *          无对比基期用 `null`（不显示副行）。年报列一般为同比，季/月列一般为环比。
 *
 * 3) 接口返回示例（相对完整示意：多指标 × 多年报 + 展开后季/月；生产环境应补全全部 key 与 periodId）
 *    ```json
 *    {
 *      "companyId": "optional-企业或监测主体 id",
 *      "matrix": {
 *        "revenue": {
 *          "Y:2025": { "main": 131.06, "deltaPct": 18.71 },
 *          "Y:2024": { "main": 110.4, "deltaPct": 12.3 },
 *          "Y:2025:Q1": { "main": 32.1, "deltaPct": 5.2 },
 *          "Y:2025:Q2": { "main": 33.8, "deltaPct": -1.1 },
 *          "Y:2025:Q1:M1": { "main": 10.5, "deltaPct": 0.8 },
 *          "Y:2025:Q1:M2": { "main": 10.7, "deltaPct": null },
 *          "Y:2019": { "main": 88.2, "deltaPct": null }
 *        },
 *        "revenueYoy": {
 *          "Y:2025": { "main": 18.71, "deltaPct": 2.5 },
 *          "Y:2024": { "main": 12.3, "deltaPct": -0.4 }
 *        },
 *        "netProfit": {
 *          "Y:2025": { "main": 15.0, "deltaPct": 26.33 },
 *          "Y:2025:Q1": { "main": 3.6, "deltaPct": 4.1 }
 *        },
 *        "eps": {
 *          "Y:2025": { "main": 0.88, "deltaPct": 15.2 },
 *          "Y:2024": { "main": 0.76, "deltaPct": null }
 *        },
 *        "roe": {
 *          "Y:2025": { "main": 10.58, "deltaPct": 1.2 },
 *          "Y:2024": { "main": 9.9, "deltaPct": null }
 *        },
 *        "assetLiabilityRatio": {
 *          "Y:2025": { "main": 51.9, "deltaPct": -0.5 },
 *          "Y:2025:Q1": { "main": 52.1, "deltaPct": 0.1 }
 *        },
 *        "currentRatio": {
 *          "Y:2025": { "main": 2.41, "deltaPct": null },
 *          "Y:2024": { "main": 2.35, "deltaPct": null }
 *        },
 *        "inventoryTurnoverDays": {
 *          "Y:2025": { "main": 229.0, "deltaPct": -3.2 },
 *          "Y:2025:Q1": { "main": 58.0, "deltaPct": 1.0 }
 *        },
 *        "totalAssetTurnover": {
 *          "Y:2025": { "main": 0.51, "deltaPct": 0.02 },
 *          "Y:2024": { "main": 0.49, "deltaPct": null }
 *        }
 *      }
 *    }
 *    ```
 *    说明：`matrix` 的键须覆盖 INVERTED_FOLDABLE_INDICATORS 中全部 indicatorKey；上表仅展示部分 key。
 *    每个指标下建议预置全量 periodId（与 collectAllPeriodIds 一致），避免展开时才请求二次接口；若分期加载需另约定。
 *
 * 4) 前端接入步骤
 *    - 在 API 层请求上述结构，组装为 `ValueMatrix`；
 *    - 传给 `InvertedFoldableIndicatorTable` 的 `value-matrix`（或 props `valueMatrix`）；
 *    - 未返回的格子组件侧会用 `getCellValue` 回退为 `{ main: null, deltaPct: null }`。
 *
 * 5) 本文件中的 `INVERTED_FOLDABLE_VALUE_MATRIX` 即为本地模拟的上述 `matrix`，
 *    仅用于无接口阶段的页面联调与演示。
 */