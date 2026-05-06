/**
 * 集团首屏 — 固定视觉（色值、环形 segment 几何、玫瑰图色序）
 * 与接口字段分离：接口仅改文案/数值时，此处一般无需改动。
 */
import type { GroupScreenAssetDonutPayload } from '@/api/business-monitor/model';

/** 与 assetDonut.legend 顺序一致 */
export const ASSET_DONUT_LEGEND_COLORS = ['#0052D9', '#BDC8D3', '#0091FF'] as const;

/** 环形 SVG 与稿一致，不随接口数值重算弧长 */
export const ASSET_DONUT_SEGMENTS: ReadonlyArray<{
  color: string;
  dash: string;
  offset: number;
}> = [
  { color: '#0052D9', dash: '22 100', offset: 0 },
  { color: '#BDC8D3', dash: '26 100', offset: -22 },
  { color: '#0091FF', dash: '42 100', offset: -48 },
];

/** 玫瑰图行业色条，与 roseLabels（接口字符串数组）下标对应 */
export const ROSE_INDUSTRY_COLORS = [
  '#3FA9FF',
  '#36CBCB',
  '#4ECB73',
  '#FBD437',
  '#F2637B',
  '#975FE4',
] as const;

export type AssetDonutView = {
  segments: { color: string; dash: string; offset: number }[];
  legend: { label: string; color: string; count: number }[];
  footnote: string;
};

export function mergeAssetDonutForView(payload: GroupScreenAssetDonutPayload): AssetDonutView {
  return {
    segments: ASSET_DONUT_SEGMENTS.map((s) => ({ ...s })),
    legend: payload.legend.map((leg, i) => ({
      ...leg,
      color: ASSET_DONUT_LEGEND_COLORS[i] ?? ASSET_DONUT_LEGEND_COLORS[ASSET_DONUT_LEGEND_COLORS.length - 1],
    })),
    footnote: payload.footnote,
  };
}

export function mergeRoseLabelsForView(texts: string[]) {
  return texts.map((text, i) => ({
    text,
    color: ROSE_INDUSTRY_COLORS[i] ?? ROSE_INDUSTRY_COLORS[ROSE_INDUSTRY_COLORS.length - 1],
  }));
}
