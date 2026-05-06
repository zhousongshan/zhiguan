import type { EChartsOption } from 'echarts';
import * as echarts from 'echarts';
import type {
  GroupScreenBarCompareChart,
  GroupScreenMainLineChart,
  GroupScreenRoseChart,
  GroupScreenScatterChart,
} from '@/api/business-monitor/model';

/** 与月份范围 2021/06～2026/01 对应的抽样时点（横轴标签） */
export const MAIN_LINE_X_AXIS = [
  '2021-06',
  '2021-11',
  '2022-04',
  '2022-09',
  '2023-02',
  '2023-07',
  '2023-12',
  '2024-05',
  '2024-10',
  '2025-03',
  '2026-01',
];

/** 经营情况折线 — 系列名（与底部筛选、图例一致） */
export const MAIN_LINE_SERIES_NAMES = [
  '营业收入',
  '营业成本',
  '货币资金',
  '应收帐款',
  '存货',
  '流动负债',
  '净资产',
] as const;

export type MainLineSeriesName = (typeof MAIN_LINE_SERIES_NAMES)[number];

/** 与折线图一致：颜色 + 线型；底部筛选与图例共用 */
export const MAIN_LINE_SERIES_META: Record<
  MainLineSeriesName,
  { color: string; dashed: boolean; area: boolean }
> = {
  营业收入: { color: '#165dff', dashed: false, area: true },
  营业成本: { color: '#165dff', dashed: true, area: false },
  货币资金: { color: '#14c9c9', dashed: false, area: true },
  应收帐款: { color: '#14c9c9', dashed: true, area: false },
  存货: { color: '#722ed1', dashed: false, area: false },
  流动负债: { color: '#f77234', dashed: true, area: false },
  净资产: { color: '#f53f3f', dashed: false, area: false },
};

/** 各系列与横轴 mainLineX 一一对应的模拟数据（单位与 Y 轴「亿元」一致；时间跨度与 meta.dateRangeLabel 一致） */
export const MAIN_LINE_MOCK_VALUES: Record<MainLineSeriesName, number[]> = {
  营业收入: [108, 115, 121, 128, 134, 141, 148, 154, 160, 166, 172],
  营业成本: [85, 89, 93, 98, 102, 107, 112, 116, 120, 124, 128],
  货币资金: [195, 198, 205, 212, 218, 225, 232, 238, 245, 252, 260],
  应收帐款: [72, 75, 78, 82, 86, 90, 94, 98, 102, 105, 108],
  存货: [158, 162, 166, 170, 174, 178, 182, 186, 190, 195, 200],
  流动负债: [175, 180, 185, 190, 196, 202, 208, 214, 220, 226, 232],
  净资产: [420, 428, 435, 442, 450, 458, 465, 472, 480, 488, 500],
};

function hexToRgba(hex: string, alpha: number) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** 勾选状态：未出现的 key 视为 true */
function isSeriesVisible(visibility: Partial<Record<string, boolean>>, name: string) {
  return visibility[name] !== false;
}

function seriesDataByName(series: { name: string; data: number[] }[]) {
  const map = new Map<string, number[]>();
  for (const s of series) map.set(s.name, s.data);
  return map;
}

/** 经营情况 — 多折线；visibility 控制显示哪些系列；payload 来自 getGroupScreenMainLineChart */
export function getMainLineChartOption(
  visibility: Partial<Record<string, boolean>> = {},
  payload?: GroupScreenMainLineChart,
): EChartsOption {
  const xData = payload?.xAxis?.length ? payload.xAxis : MAIN_LINE_X_AXIS;
  const n = xData.length;
  const byName = payload?.series ? seriesDataByName(payload.series) : null;

  const allSeries: EChartsOption['series'] = MAIN_LINE_SERIES_NAMES.map((name) => {
    const m = MAIN_LINE_SERIES_META[name];
    const raw = byName?.get(name) ?? MAIN_LINE_MOCK_VALUES[name];
    const data =
      raw.length >= n
        ? raw.slice(0, n)
        : [...raw, ...Array.from({ length: n - raw.length }, (_, i) => raw[raw.length - 1]! + i)];

    const lineStyle: { width: number; color: string; type?: 'dashed' } = {
      width: 2,
      color: m.color,
    };
    if (m.dashed) lineStyle.type = 'dashed';

    const areaTopAlpha = 0.16;

    return {
      name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      data,
      itemStyle: { color: m.color },
      lineStyle,
      ...(m.area
        ? {
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: hexToRgba(m.color, areaTopAlpha) },
                { offset: 1, color: hexToRgba(m.color, 0) },
              ]),
            },
          }
        : {}),
    };
  });

  const series = allSeries.filter((s) => {
    const item = s as { name?: string };
    return item.name ? isSeriesVisible(visibility, item.name) : true;
  });

  return {
    tooltip: { trigger: 'axis' },
    legend: { show: false },
    grid: { top: 28, right: 20, bottom: 24, left: 40, containLabel: true },
    // 不用 yAxis.name：end 位易偏右；graphic 过贴左又偏左。left 取约 grid.left 一半处作折中
    graphic: [
      {
        type: 'text',
        left: 26,
        top: 8,
        style: {
          text: '（亿元）',
          fill: '#86909c',
          fontSize: 10,
          fontWeight: 'normal',
        },
        z: 10,
      },
    ],
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: xData,
      axisLine: { lineStyle: { color: '#e5e6eb' } },
      axisLabel: { color: '#86909c', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: '#f2f3f5' } },
      axisLabel: { color: '#86909c', fontSize: 10 },
    },
    series: series.length > 0 ? series : [allSeries[0]!],
  };
}

/** 全体体系 — 玫瑰图（极坐标柱）；payload 来自 getGroupScreenRoseChart */
export function getRoseChartOption(payload: GroupScreenRoseChart): EChartsOption {
  return {
    tooltip: { trigger: 'item' },
    // 内半径 > 0 时中间留白（类似饼图 ring 的 innerRadius）；[0, '80%'] 则贴中心无空心
    polar: { radius: ['15%', '68%'] },
    angleAxis: {
      type: 'category',
      data: payload.categories,
      startAngle: 90,
      // 径向分割线会在扇区之间形成「细缝」观感，设计稿若需连成一体则关闭
      splitLine: { show: false },
      axisLine: { show: false },
      // 默认会显示角度轴刻度（外圈短径向线），关掉可避免「小天线」观感
      axisTick: { show: false },
      axisLabel: { show: true, margin: 8, color: '#666', fontSize: 10 },
    },
    radiusAxis: {
      splitLine: { show: true, lineStyle: { color: '#E8E8E8' } },
      axisLine: { show: false },
      axisLabel: { show: false },
      // 径向数值轴默认也会画刻度（沿起始角的一条径向线上的短横线），易在竖直方向残留「小黑棍」
      axisTick: { show: false },
      minorTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        coordinateSystem: 'polar',
        // 默认 barCategoryGap 约 20%，扇区之间会有明显留白
        barCategoryGap: '0%',
        label: {
          show: true,
          position: 'middle',
          formatter: '{c}',
          color: '#333',
          fontSize: 11,
          fontWeight: 'bold',
        },
        data: payload.items.map((it) => ({
          value: it.value,
          itemStyle: { color: it.color },
          ...(it.name != null && it.name !== '' ? { name: it.name } : {}),
        })),
      },
    ],
  };
}

/** 各版块主要指标对比 — 分组柱；payload 来自 getGroupScreenBarCompare */
export function getBarCompareOption(payload: GroupScreenBarCompareChart): EChartsOption {
  const yAxis: { type: 'value'; max?: number; splitLine: { show: boolean }; axisLabel: object } = {
    type: 'value',
    splitLine: { show: false },
    axisLabel: { color: '#86909c', fontSize: 10 },
  };
  if (payload.yMax != null) yAxis.max = payload.yMax;

  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: {
      bottom: 6,
      icon: 'rect',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 20,
      textStyle: { fontSize: 11 },
    },
    grid: { top: 22, right: 10, bottom: 52, left: 40 },
    // 柱状图与折线图视觉重心不同，同 left 仍显偏右，略减小 left
    graphic: [
      {
        type: 'text',
        left: 5,
        top: 6,
        style: {
          text: '（万元）',
          fill: '#86909c',
          fontSize: 10,
          fontWeight: 'normal',
        },
        z: 10,
      },
    ],
    xAxis: {
      type: 'category',
      data: payload.categories,
      axisLine: { lineStyle: { color: '#e5e6eb' } },
      axisLabel: { color: '#86909c', fontSize: 10, interval: 0 },
    },
    yAxis,
    series: payload.series.map((s) => ({
      name: s.name,
      type: 'bar' as const,
      barWidth: '20%',
      data: s.data,
      itemStyle: { color: s.color },
    })),
  };
}

/** 关键下属企业 — 散点（按行业着色）；payload 来自 getGroupScreenScatterChart */
export function getScatterChartOption(payload: GroupScreenScatterChart): EChartsOption {
  return {
    tooltip: {
      trigger: 'item',
      confine: true,
      // 画布模式下 \n 不会换行，需 HTML + <br/> 才能一行一条
      renderMode: 'html',
      formatter(params: unknown) {
        const p = params as {
          seriesName?: string;
          value?: [number, number] | number;
        };
        const name = p.seriesName ?? '';
        const raw = p.value;
        const [x, y] = Array.isArray(raw) ? raw : [Number(raw), NaN];
        return `${name}<br/>现金流健康度：${x}%<br/>盈利能力（ROE）：${y}%`;
      },
    },
    grid: { top: 22, bottom: 52, left: 40, right: 20 },
    xAxis: {
      type: 'value',
      name: '现金流健康度（经营现金流净额 / 营收）',
      nameLocation: 'middle',
      nameGap: 22,
      nameTextStyle: { color: '#86909c', fontSize: 10 },
      // 不在另一轴的 0 刻度处画轴线，避免出现穿过原点的「十字」实线
      axisLine: { onZero: false, lineStyle: { color: '#e5e6eb' } },
      splitLine: { lineStyle: { type: 'dashed', color: '#f2f3f5' } },
      axisLabel: { formatter: '{value}%', color: '#86909c', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      name: '盈利能力（ROE）',
      nameLocation: 'end',
      nameGap: 8,
      nameTextStyle: { color: '#86909c', fontSize: 10 },
      axisLine: { onZero: false, lineStyle: { color: '#e5e6eb' } },
      splitLine: { lineStyle: { type: 'dashed', color: '#f2f3f5' } },
      axisLabel: { formatter: '{value}%', color: '#86909c', fontSize: 10 },
    },
    series: payload.series.map((s) => ({
      name: s.name,
      type: 'scatter' as const,
      symbolSize: 8,
      itemStyle: { color: s.color },
      data: s.data,
    })),
  };
}
