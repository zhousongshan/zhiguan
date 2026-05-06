/**
 * 倒置折叠表格 — 类型定义（与 mock、周期算法、组件共用）。
 *
 * 职责：
 * - 约定时间列 PeriodId 的字符串形态（由 periods 模块生成，不在此写死拼接规则）。
 * - 约定指标行展示格式（亿元/百分比/元/纯比率/天/次），供 formatMain 分支使用。
 * - CellValue 为「主值 + 涨跌副值」，副值在 mock 或接口中可为 null（无同比/环比基期）。
 */
/** 年报 / 季报 / 月报三种粒度，用于 VisiblePeriod.kind。 */
export type PeriodKind = 'year' | 'quarter' | 'month';

/** 列唯一键：与 invertedFoldableIndicatorPeriods 中生成规则一致，例如 Y:2025、Y:2025:Q1。 */
export type PeriodId = string;

/** 当前横向时间轴上「一列」的元信息，由 buildVisiblePeriods 产出。 */
export interface VisiblePeriod {
  id: PeriodId;
  kind: PeriodKind;
  /** 表头展示文案（与产品文案一致，如「2025年报」「2025一季报」）。 */
  label: string;
  /** 年、季可继续展开；月报为叶子列，不可再展开。 */
  expandable: boolean;
}

/**
 * 主值在单元格内的展示口径（与参考表一致）。
 * - amountYi：亿元
 * - percent：百分号
 * - yuan：每股类，后缀「元」
 * - ratio：流动比率等，无单位小数
 * - days：周转天数等
 * - times：周转率，后缀「次」
 */
export type IndicatorFormat =
  | 'amountYi'
  /** 万元（资产负债表等小金额行可用） */
  | 'amountWan'
  | 'percent'
  | 'yuan'
  | 'ratio'
  | 'days'
  | 'times';

/** 首列科目名相对分组行的缩进档位（InvertedFoldableTransposedTable 使用）。 */
export type IndicatorTitleIndentLevel = 1 | 2;

/** 一行指标的定义：分组标题、英文 key、中文 title、展示格式。 */
export interface IndicatorDef {
  group: string;
  /**
   * 可选：分组逻辑用「段键」。不传时用 `group`；多段同名分组时必须传以区分（如现金流量表两段「经营活动产生的现金流量净额」）。
   */
  groupRowKey?: string;
  /**
   * 分组合计在 ValueMatrix 中的行键，与表格分组行 `rowKey` 一致；同一 `indicatorGroupSectionKey` 下各须相同。
   * 英文 snake_case，与明细 `key` 区分（如 `bs_eq_section` 与 `bs_eq_share`）。
   */
  groupMatrixKey: string;
  key: string;
  title: string;
  format: IndicatorFormat;
  /**
   * 为 true 时：各报告期列不展示数值（空白占位），用于「按经营持续性分类」等纯结构行。
   * 与 mock 中不写该 key 的周期值等价；声明后更可读且避免误填主值。
   */
  noPeriodValues?: boolean;
  /**
   * 为 true 时不渲染该条对应的指标行，仅保留分组行（数值走 `groupMatrixKey` 分组合计）。
   * 用于需求里仅有 ## 小标题、下列无明细的段落，避免首列出现空白占位行。
   */
  omitIndicatorRow?: boolean;
  /**
   * 首列展示层级：1 为相对分组行基准缩进，2 为再递进一档（如财务费用下利息明细）。
   * 未传时按 1 处理。
   */
  titleIndentLevel?: IndicatorTitleIndentLevel;
}

/**
 * 分组逻辑用「段键」：默认同 `group` 展示文案；同一 `group` 出现多段时（如两段「经营活动产生的现金流量净额」）须设不同 `groupRowKey`，避免分组行 rowKey 冲突。
 */
export function indicatorGroupSectionKey(
  def: Pick<IndicatorDef, 'group' | 'groupRowKey'>,
): string {
  return def.groupRowKey ?? def.group;
}

/** 与表格分组行 rowKey、ValueMatrix 中分组合计键一致（即 `groupMatrixKey`）。 */
export function indicatorGroupMatrixRowKey(def: Pick<IndicatorDef, 'groupMatrixKey'>): string {
  return def.groupMatrixKey;
}

/**
 * 按行顺序，在 `indicatorGroupSectionKey` 变化时收集对应的 `groupMatrixKey`（用于 mock 写入分组合计行）。
 */
export function uniqueGroupMatrixKeysInOrder(rows: IndicatorDef[]): string[] {
  const keys: string[] = [];
  let prevSectionKey = '';
  for (const r of rows) {
    const sk = indicatorGroupSectionKey(r);
    if (sk !== prevSectionKey) {
      keys.push(r.groupMatrixKey);
      prevSectionKey = sk;
    }
  }
  return keys;
}

/**
 * 单个单元格数据。
 * main：主指标值；null 时界面显示「-」。
 * deltaPct：副行涨跌百分比；null 时不渲染副行（如无基期对比）。
 */
export interface CellValue {
  /** 主值：数值或可展示的「-」 */
  main: number | null;
  /** 涨跌百分比，正为涨；null 表示不展示副行 */
  deltaPct: number | null;
}

/** 二维映射：indicatorKey 或分组合计 groupMatrixKey -> periodId -> 单元格。对接接口时可整体替换该结构。 */
export type ValueMatrix = Record<string, Record<PeriodId, CellValue>>;
