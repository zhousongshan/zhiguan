/**
 * 模块：股东信息列表 — OpenAPI `EnterpriseProfileShareholderInfoVO` → 领域模型 `ShareholderInfo`。
 */
import type {
  DirectorInfo,
  EnterpriseProfileShareholderInfoVO,
  ShareholderInfo,
} from '../model';

/** 契约外扩展：mock 或网关可在行上附带委派董监高 */
type ShareholderListVoRow = EnterpriseProfileShareholderInfoVO & {
  directors?: DirectorInfo[];
  /** 合并行（与非我方股东合并展示；契约外） */
  directorsRowSpan?: number;
};

function extractVoRows(res: unknown): ShareholderListVoRow[] {
  if (Array.isArray(res)) {
    return res as ShareholderListVoRow[];
  }
  if (res && typeof res === 'object') {
    const o = res as Record<string, unknown>;
    if (Array.isArray(o.items)) {
      return o.items as ShareholderListVoRow[];
    }
    if (Array.isArray(o.records)) {
      return o.records as ShareholderListVoRow[];
    }
    if (Array.isArray(o.data)) {
      return o.data as ShareholderListVoRow[];
    }
  }
  return [];
}

/**
 * 【映射】`EnterpriseProfileShareholderInfoVO` → `ShareholderInfo`
 */
export function adaptEnterpriseProfileShareholderInfoVoToShareholderInfo(
  vo: ShareholderListVoRow,
): ShareholderInfo {
  const idRaw = vo.id;
  const id = idRaw != null ? String(idRaw) : '';

  const directors = Array.isArray(vo.directors) ? vo.directors : [];

  return {
    id,
    name: vo.shareholderName ?? '',
    subscribedCapital: vo.capital ?? 0,
    capitalUnit: vo.registeredCapitalUnit,
    shareholdingRatio: vo.stockRight ?? 0,
    directors,
    isOurs: vo.shareholderType === 'interior',
    directorsRowSpan: vo.directorsRowSpan,
  };
}

/**
 * 【解析】HTTP 展平后的股东列表 → `ShareholderInfo[]`
 */
export function adaptEnterpriseProfileShareholderInfoListHttpResult(
  res: unknown,
): ShareholderInfo[] {
  const rows = extractVoRows(res);
  return rows.map((row) => adaptEnterpriseProfileShareholderInfoVoToShareholderInfo(row));
}
