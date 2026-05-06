import type { EChartsOption } from 'echarts';
import type { EnterpriseRatingListDashboardPieSlice } from '@/api/enterprise-rating/model';
import { LIST_DASHBOARD_PALETTE, LIST_DASHBOARD_ROSE_COLORS } from './palette';

const BAR_COLORS = [
  LIST_DASHBOARD_PALETTE.primary,
  LIST_DASHBOARD_PALETTE.secondary,
  LIST_DASHBOARD_PALETTE.tertiary,
  LIST_DASHBOARD_PALETTE.tertiary,
  LIST_DASHBOARD_PALETTE.quaternary,
  LIST_DASHBOARD_PALETTE.quinary,
];

/** 单系列渐变色柱图（二级/三级/子企业/参股分布） */
export function buildListDashboardBarOption(
  categories: string[],
  values: number[],
): EChartsOption {
  if (!categories?.length || !values?.length) {
    return {};
  }
  const p = LIST_DASHBOARD_PALETTE;
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: unknown) => {
        const arr = Array.isArray(params) ? params : [params];
        const item = arr[0] as { axisValue?: string; value?: number; marker?: string };
        if (!item) return '';
        const name = item.axisValue ?? '';
        const v = item.value;
        return `${name}<br/>${item.marker ?? ''} ${v} 家`;
      },
    },
    grid: { left: '3%', right: '3%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: categories,
      axisLine: { lineStyle: { color: p.grid } },
      axisLabel: { color: p.text, fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: p.grid } },
      axisLabel: { color: p.text },
    },
    series: [
      {
        name: '企业数',
        type: 'bar',
        data: values,
        barWidth: '40%',
        label: { show: true, position: 'top', color: '#333', fontSize: 11 },
        itemStyle: {
          borderRadius: [2, 2, 0, 0],
          color: (params) => BAR_COLORS[params.dataIndex] ?? p.quinary,
        },
      },
    ],
  };
}

/** 全量企业 — 南丁格尔玫瑰图（缩小外径为外侧标签留空，避免窄列裁切） */
export function buildListDashboardRoseOption(
  items: EnterpriseRatingListDashboardPieSlice[],
): EChartsOption {
  if (!items?.length) {
    return {};
  }
  return {
    color: [...LIST_DASHBOARD_ROSE_COLORS],
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 家',
    },
    series: [
      {
        type: 'pie',
        radius: [10, '52%'],
        center: ['50%', '50%'],
        roseType: 'area',
        itemStyle: { borderRadius: 2 },
        label: {
          show: true,
          fontSize: 9,
          formatter: '{b}: {c}',
          color: '#666',
          overflow: 'none',
        },
        labelLayout: {
          hideOverlap: true,
        },
        data: items.map((x) => ({ name: x.name, value: x.value })),
      },
    ],
  };
}

/** 子企业/参股 — 构成环形图（值为占比 %）；收窄环半径与引导线，避免外侧标签被裁切 */
export function buildListDashboardDonutOption(
  items: EnterpriseRatingListDashboardPieSlice[],
): EChartsOption {
  if (!items?.length) {
    return {};
  }
  const p = LIST_DASHBOARD_PALETTE;
  const colors = [
    p.primary,
    p.secondary,
    p.tertiary,
    p.quaternary,
    p.quinary,
    '#f0f4ff',
  ];
  return {
    color: colors,
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}%',
    },
    series: [
      {
        type: 'pie',
        // 窄列：略缩饼图盒为外侧标签留边，勿过小
        left: 'center',
        top: 'middle',
        width: '74%',
        height: '86%',
        radius: ['36%', '64%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: {
          show: true,
          position: 'outside',
          // 两行比「名称: 占比」单行更省横向宽度，减少两侧裁切
          formatter: '{b}\n{d}%',
          fontSize: 9,
          lineHeight: 14,
          color: '#666',
          overflow: 'break',
          width: 56,
        },
        labelLine: {
          show: true,
          length: 6,
          length2: 5,
          smooth: 0.2,
        },
        labelLayout: {
          hideOverlap: true,
        },
        data: items.map((x) => ({ name: x.name, value: x.value })),
      },
    ],
  };
}
