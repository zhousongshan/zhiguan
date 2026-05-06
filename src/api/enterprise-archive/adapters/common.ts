/**
 * 企业档案 OpenAPI（EnterpriseProfileDTO/VO）与前端枚举、选项 value 之间的公共映射。
 * 供列表/新建等适配器复用，避免重复定义。
 */
import type { BusinessLevel, ManagementLevel, ShareholdingType } from '../model';

/** OpenAPI EnterpriseProfileDTO：`eiShareholdingType` 枚举 */
export type EiShareholdingTypeApi = 'WHOLLY_OWNED' | 'CONTROLLING' | 'PARTICIPATING';

/** OpenAPI EnterpriseProfileDTO：`eiBusinessLevel` / `eiManagementLevel` 枚举 */
export type EiLevelApi = 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4' | 'LEVEL_5_AND_BELOW';

const EI_LEVEL_API_TO_CHINESE: Record<EiLevelApi, string> = {
  LEVEL_2: '二级',
  LEVEL_3: '三级',
  LEVEL_4: '四级',
  LEVEL_5_AND_BELOW: '五级及以下',
};

const CHINESE_TO_EI_LEVEL_API: Record<string, EiLevelApi> = {
  二级: 'LEVEL_2',
  三级: 'LEVEL_3',
  四级: 'LEVEL_4',
  五级及以下: 'LEVEL_5_AND_BELOW',
};

/**
 * 【映射】后端/展示用「层级」字符串 → OpenAPI `eiManagementLevel`/`eiBusinessLevel` 枚举（`LEVEL_2` …）
 *
 * **输入**：`raw` 为 `LEVEL_*` 或中文「二级」…「五级及以下」。
 *
 * **输出**：合法则为 `EiLevelApi`，否则 `undefined`。
 */
export function toEiLevelApi(raw: string | undefined): EiLevelApi | undefined {
  const t = raw?.trim() ?? '';
  if (!t) return undefined;
  if (t === 'LEVEL_2' || t === 'LEVEL_3' || t === 'LEVEL_4' || t === 'LEVEL_5_AND_BELOW') {
    return t as EiLevelApi;
  }
  return CHINESE_TO_EI_LEVEL_API[t];
}

/**
 * 【映射】OpenAPI 层级枚举或杂项字符串 → 中文展示（二级…五级及以下）
 *
 * **输入 `raw`**：多为 `LEVEL_*` 或已中文。
 *
 * **输出**：规范中文层级或原样回退。
 */
export function formatEiLevelForDisplay(raw: string | undefined): string {
  const t = raw?.trim() ?? '';
  if (!t) return '';
  const api = toEiLevelApi(t);
  if (api) return EI_LEVEL_API_TO_CHINESE[api];
  return t;
}

/** 【表】前端列表持股类型 → OpenAPI `eiShareholdingType` */
export const SHAREHOLDING_TYPE_TO_EI: Record<ShareholdingType, EiShareholdingTypeApi> = {
  'wholly-owned': 'WHOLLY_OWNED',
  controlling: 'CONTROLLING',
  'actual-control-trusteeship': 'CONTROLLING',
  participating: 'PARTICIPATING',
};

/** 【表】OpenAPI `eiShareholdingType`/历史中文 → 前端 `ShareholdingType` */
export const EI_SHAREHOLDING_TO_TYPE: Record<string, ShareholdingType> = {
  WHOLLY_OWNED: 'wholly-owned',
  CONTROLLING: 'controlling',
  PARTICIPATING: 'participating',
  全资: 'wholly-owned',
  控股: 'controlling',
  参股: 'participating',
};

/** 【表】新建主表 Tab1 `holdingType` 长文案 → OpenAPI `eiShareholdingType`（与列表语义一致） */
export const HOLDING_TYPE_LABEL_TO_EI_SHAREHOLDING: Record<string, EiShareholdingTypeApi> = {
  全资公司: 'WHOLLY_OWNED',
  控股公司: 'CONTROLLING',
  实际控制含托管公司: 'CONTROLLING',
  参股公司: 'PARTICIPATING',
  全资: 'WHOLLY_OWNED',
  控股: 'CONTROLLING',
  参股: 'PARTICIPATING',
};

/**
 * 【映射】主表 Tab1 持股类型文案 → OpenAPI `eiShareholdingType`
 *
 * **输入**：短码「全资/控股/参股」或 `HOLDING_TYPE_LABEL_TO_EI_SHAREHOLDING` 键。
 *
 * **输出**：`WHOLLY_OWNED`/`CONTROLLING`/`PARTICIPATING` 或 `undefined`。
 */
export function mapHoldingTypeLabelToEiShareholding(
  raw: string | undefined,
): EiShareholdingTypeApi | undefined {
  const t = raw?.trim() ?? '';
  if (!t) return undefined;
  if (t === '全资' || t === '控股' || t === '参股') {
    return t === '全资' ? 'WHOLLY_OWNED' : t === '控股' ? 'CONTROLLING' : 'PARTICIPATING';
  }
  return HOLDING_TYPE_LABEL_TO_EI_SHAREHOLDING[t];
}

/** 体系内股东子表 `holdingType` 合法取值（与主表持股类型文案不同） */
export const INTERNAL_SHAREHOLDER_HOLDING_TYPE_VALUES = [
  '全资公司',
  '控股公司',
  '实际控制含托管公司',
  '参股公司',
] as const;

export type InternalShareholderHoldingTypeApi =
  (typeof INTERNAL_SHAREHOLDER_HOLDING_TYPE_VALUES)[number];

/** 体系内股东「持股类型」下拉（label/value 与提交值一致） */
export const INTERNAL_SHAREHOLDER_HOLDING_TYPE_SELECT_OPTIONS: {
  label: string;
  value: InternalShareholderHoldingTypeApi;
}[] = INTERNAL_SHAREHOLDER_HOLDING_TYPE_VALUES.map((v) => ({ label: v, value: v }));

/**
 * 【规范化】体系内股东行 `holdingType` → batch 请求体（trim 空串为 `undefined`）
 *
 * **输入/输出**：与 OpenAPI 一致时原样字符串；不套用主表 `eiShareholdingType` 映射。
 */
export function normalizeInternalShareholderHoldingTypeForApi(
  raw: string | undefined,
): string | undefined {
  const t = raw?.trim();
  return t === '' ? undefined : t;
}

/** 【表】列表/搜索「评分评价」选项 value → OpenAPI `eiRating`（中文层级） */
export const RATING_OPTION_VALUE_TO_EI: Record<string, string> = {
  response: '响应级',
  risk: '风险级',
  attention: '关注级',
  development: '发展级',
  safe: '安全级',
  excellent: '优秀级',
};

/** 【表】OpenAPI `eiRating`（中文层级）→ 前端筛选项 value */
export const EI_RATING_TO_OPTION_VALUE: Record<string, string> = {
  响应级: 'response',
  风险级: 'risk',
  关注级: 'attention',
  发展级: 'development',
  安全级: 'safe',
  优秀级: 'excellent',
};

/** OpenAPI `eiForms` 经营状态枚举可取值的字面量列表 */
export const EI_FORMS_API_VALUES = [
  'LIMITED_STARTUP',
  'LIMITED_DEVELOPMENT',
  'LIMITED_MATURITY',
  'LIMITED_END',
  'PARTNERSHIP_INVESTMENT',
  'PARTNERSHIP_EXIT',
  'UNRATED_NORMAL',
  'UNRATED_RISK',
  'OTHER',
] as const;

export type EiFormsApi = (typeof EI_FORMS_API_VALUES)[number];

const EI_FORMS_API_SET = new Set<string>(EI_FORMS_API_VALUES);

/** 【表】列表「经营状态」筛选项 value（如 `limited-startup`）→ OpenAPI `eiForms` */
export const OPERATING_OPTION_VALUE_TO_EI: Record<string, EiFormsApi> = {
  'limited-startup': 'LIMITED_STARTUP',
  'limited-development': 'LIMITED_DEVELOPMENT',
  'limited-mature': 'LIMITED_MATURITY',
  'limited-end': 'LIMITED_END',
  'partnership-investment': 'PARTNERSHIP_INVESTMENT',
  'partnership-exit': 'PARTNERSHIP_EXIT',
  'unrated-normal': 'UNRATED_NORMAL',
  'unrated-risk': 'UNRATED_RISK',
};

/** 【表】OpenAPI `eiForms`/历史中文 → 列表「经营状态」筛选项 value（`OTHER`→`unrated-normal`） */
export const EI_FORMS_TO_OPERATING_OPTION_VALUE: Record<string, string> = {
  LIMITED_STARTUP: 'limited-startup',
  LIMITED_DEVELOPMENT: 'limited-development',
  LIMITED_MATURITY: 'limited-mature',
  LIMITED_END: 'limited-end',
  PARTNERSHIP_INVESTMENT: 'partnership-investment',
  PARTNERSHIP_EXIT: 'partnership-exit',
  UNRATED_NORMAL: 'unrated-normal',
  UNRATED_RISK: 'unrated-risk',
  OTHER: 'unrated-normal',
  '有限公司-初创期': 'limited-startup',
  '有限公司-发展期': 'limited-development',
  '有限公司-成熟期': 'limited-mature',
  '有限公司-经营末期': 'limited-end',
  '有限合伙-投资期': 'partnership-investment',
  '有限合伙-退出期': 'partnership-exit',
  '不评级企业-正常存续': 'unrated-normal',
  '不评级企业-类风险': 'unrated-risk',
  其他: 'unrated-normal',
};

/**
 * 【映射】列表筛选项「管理层级」`ManagementLevel`（2–5）→ OpenAPI `eiManagementLevel`（`LEVEL_*`）
 *
 * **输出**：`LEVEL_2`…`LEVEL_5_AND_BELOW` 或 `undefined`。
 */
export function mapManagementLevelToEi(level: ManagementLevel | undefined): string | undefined {
  if (!level) return undefined;
  const map: Record<ManagementLevel, EiLevelApi> = {
    '2': 'LEVEL_2',
    '3': 'LEVEL_3',
    '4': 'LEVEL_4',
    '5': 'LEVEL_5_AND_BELOW',
  };
  return map[level];
}

/**
 * 【映射】OpenAPI `eiManagementLevel` → 列表 `ManagementLevel`（`'2'`…`'5'`，`LEVEL_5_AND_BELOW`→`'5'`）
 */
export function mapEiManagementLevelToManagementLevel(v: string | undefined): ManagementLevel {
  const api = toEiLevelApi(v);
  if (api === 'LEVEL_2') return '2';
  if (api === 'LEVEL_3') return '3';
  if (api === 'LEVEL_4') return '4';
  if (api === 'LEVEL_5_AND_BELOW') return '5';
  return '3';
}

/**
 * 【映射】列表「工商层级」`BusinessLevel` → OpenAPI `eiBusinessLevel`（`'5+'`→`LEVEL_5_AND_BELOW`）
 */
export function mapBusinessLevelToEi(level: BusinessLevel | undefined): string | undefined {
  if (!level) return undefined;
  if (level === '5+') return 'LEVEL_5_AND_BELOW';
  const map: Record<string, EiLevelApi> = {
    '2': 'LEVEL_2',
    '3': 'LEVEL_3',
    '4': 'LEVEL_4',
    '5': 'LEVEL_5_AND_BELOW',
  };
  return map[level];
}

/**
 * 【映射】OpenAPI `eiBusinessLevel` → 列表 `BusinessLevel`（`LEVEL_5_AND_BELOW`→`'5+'`）
 */
export function mapEiBusinessLevelToBusinessLevel(v: string | undefined): BusinessLevel {
  const api = toEiLevelApi(v);
  if (api === 'LEVEL_2') return '2';
  if (api === 'LEVEL_3') return '3';
  if (api === 'LEVEL_4') return '4';
  if (api === 'LEVEL_5_AND_BELOW') return '5+';
  return '3';
}

/**
 * 【映射】新建 Tab 工商层级数字（2–5）→ OpenAPI `eiBusinessLevel`（`LEVEL_*`）
 */
export function mapNumericBusinessLevelToEi(level: number | undefined | null): string | undefined {
  if (level === undefined || level === null) return undefined;
  const map: Record<number, EiLevelApi> = {
    2: 'LEVEL_2',
    3: 'LEVEL_3',
    4: 'LEVEL_4',
    5: 'LEVEL_5_AND_BELOW',
  };
  return map[level];
}

/**
 * 【映射】选中上级公司的 `eiManagementLevel` → 新建子公司的默认管理层级文案（二级→三级 …）
 *
 * **输入**：上级 `LEVEL_*` 或中文层级。
 *
 * **输出**：下一档中文管理层级或空串。
 */
export function mapParentEiManagementLevelToChildCompanyEi(
  parentLevel: string | undefined,
): string {
  if (!parentLevel) return '';
  const chinese = EI_LEVEL_API_TO_CHINESE[parentLevel as EiLevelApi] ?? parentLevel;
  const map: Record<string, string> = {
    二级: '三级',
    三级: '四级',
    四级: '五级及以下',
    五级及以下: '五级及以下',
  };
  return map[chinese] ?? '';
}

/** 新建「公司管理层级」下拉（展示中文，值与 OpenAPI 枚举转换链路配合） */
export const EI_MANAGEMENT_LEVEL_SELECT_OPTIONS: { label: string; value: string }[] = [
  { label: '二级', value: '二级' },
  { label: '三级', value: '三级' },
  { label: '四级', value: '四级' },
  { label: '五级及以下', value: '五级及以下' },
];

/**
 * 【映射】新建表单「公司管理层级」（数字或中文）→ OpenAPI `eiManagementLevel`（`LEVEL_*`）
 */
export function mapCompanyManagementLevelStringToEi(
  levelStr: string | undefined,
): string | undefined {
  if (!levelStr) return undefined;
  const t = levelStr.trim();
  const asApi = toEiLevelApi(t);
  if (asApi) return asApi;
  if (t === '二级' || t === '三级' || t === '四级' || t === '五级及以下') {
    return CHINESE_TO_EI_LEVEL_API[t];
  }
  const n = Number.parseInt(t, 10);
  if (n === 2) return 'LEVEL_2';
  if (n === 3) return 'LEVEL_3';
  if (n === 4) return 'LEVEL_4';
  if (Number.isFinite(n) && n >= 5) return 'LEVEL_5_AND_BELOW';
  return undefined;
}

/**
 * 【映射】列表筛选项「评分评价」value → `eiRating`（经 `RATING_OPTION_VALUE_TO_EI`）
 */
export function mapRatingOptionValueToEi(v: string | undefined): string | undefined {
  if (!v) return undefined;
  return RATING_OPTION_VALUE_TO_EI[v] ?? v;
}

/**
 * 【映射】OpenAPI `eiRating`（中文层级）→ 列表筛选项 value
 */
export function mapEiRatingToOptionValue(r: string | undefined): string | undefined {
  if (!r) return undefined;
  return EI_RATING_TO_OPTION_VALUE[r] ?? r;
}

/**
 * 【映射】列表「经营状态」筛选项 value → `eiForms`（已为 API 枚举则透传）
 */
export function mapOperatingOptionValueToEi(v: string | undefined): string | undefined {
  if (!v) return undefined;
  const t = v.trim();
  if (EI_FORMS_API_SET.has(t)) return t;
  return OPERATING_OPTION_VALUE_TO_EI[t] ?? t;
}

/**
 * 【映射】OpenAPI `eiForms` → 列表「经营状态」筛选项 value
 */
export function mapEiFormsToOperatingOptionValue(f: string | undefined): string | undefined {
  if (!f) return undefined;
  const t = f.trim();
  const mapped = EI_FORMS_TO_OPERATING_OPTION_VALUE[t];
  if (mapped !== undefined) return mapped;
  return t;
}

/** 内部表：`eiRating` 英文枚举 → 详情展示中文 */
const EI_RATING_API_ENUM_TO_DETAIL_LABEL: Record<string, string> = {
  RESPONSE: '响应级',
  RISK: '风险级',
  ATTENTION: '关注级',
  DEVELOPMENT: '发展级',
  SAFETY: '安全级',
  EXCELLENT: '优秀级',
};

/**
 * 【映射】`eiRating`（英文枚举/中文层级/杂项）→ 详情页「最新评级」展示文案
 */
export function mapEiRatingToDetailLabel(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const t = raw.trim();
  if (!t) return undefined;
  const fromApiEnum = EI_RATING_API_ENUM_TO_DETAIL_LABEL[t];
  if (fromApiEnum) return fromApiEnum;
  if (EI_RATING_TO_OPTION_VALUE[t] !== undefined) return t;
  return t;
}

/** 内部表：`eiForms`/中文 → 详情「经营状态」短标签 */
const EI_FORMS_TO_DETAIL_OPERATING_LABEL: Record<string, string> = {
  LIMITED_STARTUP: '初创期',
  LIMITED_DEVELOPMENT: '发展期',
  LIMITED_MATURITY: '成熟期',
  LIMITED_END: '经营末期',
  PARTNERSHIP_INVESTMENT: '投资期',
  PARTNERSHIP_EXIT: '退出期',
  UNRATED_NORMAL: '正常经营',
  UNRATED_RISK: '类风险',
  OTHER: '其他',
  '有限公司-初创期': '初创期',
  '有限公司-发展期': '发展期',
  '有限公司-成熟期': '成熟期',
  '有限公司-经营末期': '经营末期',
  '有限合伙-投资期': '投资期',
  '有限合伙-退出期': '退出期',
  '不评级企业-正常存续': '正常经营',
  '不评级企业-类风险': '类风险',
};

/**
 * 【映射】`eiForms`（枚举或历史中文）→ 详情页「经营状态」可读短文案（与列表筛选项编码不同）
 */
export function mapEiFormsToDetailOperatingLabel(raw: string | undefined): string {
  if (!raw) return '';
  const t = raw.trim();
  if (!t) return '';
  return EI_FORMS_TO_DETAIL_OPERATING_LABEL[t] ?? t;
}
