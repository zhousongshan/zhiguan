import type { RatingLevel } from '@/api/enterprise-rating/model';

/** 评级中文文案对应的英文大写枚举（用于组件 props）；A–F 依次为 优秀/发展/安全/关注/风险/响应 */
export enum RatingLevelTagKind {
  EXCELLENT = 'EXCELLENT',
  SAFE = 'SAFE',
  DEVELOPMENT = 'DEVELOPMENT',
  CONCERN = 'CONCERN',
  RISK = 'RISK',
  RESPONSE = 'RESPONSE',
}

/** 各枚举对应展示文案（与接口 RatingLevel 一致） */
export const RATING_LEVEL_TAG_LABEL: Record<RatingLevelTagKind, RatingLevel> = {
  [RatingLevelTagKind.EXCELLENT]: '优秀级',
  [RatingLevelTagKind.DEVELOPMENT]: '发展级',
  [RatingLevelTagKind.SAFE]: '安全级',
  [RatingLevelTagKind.CONCERN]: '关注级',
  [RatingLevelTagKind.RISK]: '风险级',
  [RatingLevelTagKind.RESPONSE]: '响应级',
};

export const RATING_LEVEL_ZH_TO_KIND: Record<RatingLevel, RatingLevelTagKind> = {
  优秀级: RatingLevelTagKind.EXCELLENT,
  发展级: RatingLevelTagKind.DEVELOPMENT,
  安全级: RatingLevelTagKind.SAFE,
  关注级: RatingLevelTagKind.CONCERN,
  风险级: RatingLevelTagKind.RISK,
  响应级: RatingLevelTagKind.RESPONSE,
};

export function parseRatingLevelTagKind(text: string): RatingLevelTagKind | null {
  const t = text.trim();
  if (t in RATING_LEVEL_ZH_TO_KIND) {
    return RATING_LEVEL_ZH_TO_KIND[t as RatingLevel];
  }
  return null;
}

const RATING_PILL_LAYOUT: Record<string, string> = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  height: '20px',
  paddingLeft: '8px',
  paddingRight: '8px',
  borderRadius: '9999px',
  fontSize: '9px',
  fontWeight: '500',
  verticalAlign: 'middle',
};

/** 未匹配到已知评级时的列表胶囊样式（与 RATING_PILL_LAYOUT 共用尺寸，仅字重/颜色/描边不同） */
export const RATING_LEVEL_TAG_FALLBACK_STYLE: Record<string, string> = {
  ...RATING_PILL_LAYOUT,
  color: '#374151',
  backgroundColor: '#f3f4f6',
};

export const RATING_LEVEL_TAG_STYLE: Record<RatingLevelTagKind, Record<string, string>> = {
  [RatingLevelTagKind.EXCELLENT]: {
    ...RATING_PILL_LAYOUT,
    backgroundColor: '#1890ff',
    color: '#ffffff',
  },
  [RatingLevelTagKind.SAFE]: {
    ...RATING_PILL_LAYOUT,
    color: '#138385',
    backgroundColor: '#E6F7F7',
  },
  [RatingLevelTagKind.DEVELOPMENT]: {
    ...RATING_PILL_LAYOUT,
    color: '#0e7490',
    backgroundColor: '#ecfeff',
  },
  [RatingLevelTagKind.CONCERN]: {
    ...RATING_PILL_LAYOUT,
    color: '#b45309',
    backgroundColor: '#fffbeb',
  },
  [RatingLevelTagKind.RISK]: {
    ...RATING_PILL_LAYOUT,
    color: '#b91c1c',
    backgroundColor: '#fef2f2',
  },
  [RatingLevelTagKind.RESPONSE]: {
    ...RATING_PILL_LAYOUT,
    color: '#6b21a8',
    backgroundColor: '#f3e8ff',
  },
};
