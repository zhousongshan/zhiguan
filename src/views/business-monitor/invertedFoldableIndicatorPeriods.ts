/**
 * 倒置折叠表格 — 时间维度的 ID 规则、可见列展开、展开状态切换。
 *
 * 设计要点：
 * - 根时间轴为若干「年报」列，从左到右新→旧（ROOT_YEARS_DESC）。
 * - 展开某年：在该年与更旧根年之间插入四个季报；展开某季：插入三个月报。
 * - PeriodId 使用「前缀树」式字符串，收起时用 `${id}:` 前缀批量删除后代 expanded 标记。
 */
import type { PeriodId, VisiblePeriod } from './invertedFoldableIndicatorTypes';

/** 根级年报年份序列：时间轴新 → 旧（与参考图 2025→2019 一致）。 */
export const ROOT_YEARS_DESC = [2025, 2024, 2023, 2022, 2021, 2020, 2019] as const;

/** 中文数字「一二三四」，用于「2025一季报」类文案。 */
const QUARTER_NAMES = ['一', '二', '三', '四'] as const;

/** 中文月份「一」～「十二」，用于月报表头。 */
const MONTH_NAMES = [
  '一',
  '二',
  '三',
  '四',
  '五',
  '六',
  '七',
  '八',
  '九',
  '十',
  '十一',
  '十二',
] as const;

/** 某年的年报列 ID，例如 Y:2025。 */
export function yearPeriodId(year: number): PeriodId {
  return `Y:${year}`;
}

/** 某年某季度 ID，例如 Y:2025:Q1（quarter 为 1-4）。 */
export function quarterPeriodId(year: number, quarter: number): PeriodId {
  return `Y:${year}:Q${quarter}`;
}

/**
 * 某季内第几个月（quarter 1-4，monthInQuarter 1-3 表示该季三个月）。
 * 例如 Q1 对应 M1/M2/M3 → 一月报～三月报。
 */
export function monthPeriodId(year: number, quarter: number, monthInQuarter: number): PeriodId {
  return `Y:${year}:Q${quarter}:M${monthInQuarter}`;
}

/** 季报列表头文案。 */
export function quarterLabel(year: number, quarter: number): string {
  return `${year}${QUARTER_NAMES[quarter - 1]}季报`;
}

/** 月报表头：由年 + 中文月份 +「月报」组成。 */
export function monthLabel(year: number, quarter: number, monthInQuarter: number): string {
  const m = (quarter - 1) * 3 + monthInQuarter;
  return `${year}${MONTH_NAMES[m - 1]}月报`;
}

/** 年报列表头文案。 */
export function yearLabel(year: number): string {
  return `${year}年报`;
}

/**
 * 根据当前 expanded 集合，生成从左到右可见的时间列（新→旧）。
 * 对每个根年：先推入年报列；若该年展开则依次推入四季；
 * 若某季展开则推入该季三个月（月列不可再展开）。
 */
export function buildVisiblePeriods(expanded: ReadonlySet<PeriodId>): VisiblePeriod[] {
  const out: VisiblePeriod[] = [];
  for (const year of ROOT_YEARS_DESC) {
    const yId = yearPeriodId(year);
    out.push({ id: yId, kind: 'year', label: yearLabel(year), expandable: true });
    if (!expanded.has(yId)) continue;
    for (let q = 1; q <= 4; q++) {
      const qId = quarterPeriodId(year, q);
      out.push({ id: qId, kind: 'quarter', label: quarterLabel(year, q), expandable: true });
      if (!expanded.has(qId)) continue;
      for (let m = 1; m <= 3; m++) {
        const mId = monthPeriodId(year, q, m);
        out.push({
          id: mId,
          kind: 'month',
          label: monthLabel(year, q, m),
          expandable: false,
        });
      }
    }
  }
  return out;
}

/**
 * 切换某一周期是否展开。
 * - 若当前未包含 id：加入 id（展开）。
 * - 若已包含 id：删除 id，并删除所有「以 id + ':' 为前缀」的 key（收起子树）。
 */
export function togglePeriodExpanded(expanded: ReadonlySet<PeriodId>, id: PeriodId): Set<PeriodId> {
  const next = new Set(expanded);
  if (next.has(id)) {
    next.delete(id);
    const prefix = `${id}:`;
    for (const k of next) {
      if (k.startsWith(prefix)) {
        next.delete(k);
      }
    }
  } else {
    next.add(id);
  }
  return next;
}

/**
 * 枚举 mock 所需的全部周期 id（每年 × 年+4 季+12 月键），用于构建全量 ValueMatrix。
 */
export function collectAllPeriodIds(): PeriodId[] {
  const ids: PeriodId[] = [];
  for (const year of ROOT_YEARS_DESC) {
    ids.push(yearPeriodId(year));
    for (let q = 1; q <= 4; q++) {
      ids.push(quarterPeriodId(year, q));
      for (let m = 1; m <= 3; m++) {
        ids.push(monthPeriodId(year, q, m));
      }
    }
  }
  return ids;
}
