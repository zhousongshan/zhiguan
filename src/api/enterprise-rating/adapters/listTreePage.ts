/**
 * getListTreePage（EnterpriseGradeTreeVO）↔ 前端 EnterpriseRatingItem 适配
 * @see docs/api/enterprise-grade-getListTreePage-前后端接口区别.md
 */
import type { EnterpriseRatingItem, EnterpriseRatingListParams } from '../model';
import {
  mapEiManagementLevelToManagementLevel,
  mapManagementLevelToEi,
} from '@/api/enterprise-archive/adapters/common';
import type { EnterpriseStatus, ShareholdingType } from '@/api/enterprise-archive/model';

/** 后端列表树节点（仅声明本接口用到的字段） */
export interface EnterpriseGradeTreeVORaw {
  enterpriseId?: number | string;
  parentId?: number | string;
  eiName?: string;
  eiCode?: string;
  eiStockRight?: number | string;
  eiShareholdingType?: string;
  eiCompanyLevel?: string;
  eiForms?: string;
  eiRiskMatters?: string;
  businessRating?: string;
  egBaseScore?: number;
  egAdditionalScore?: number;
  egRevenueGrowthRate?: string | number;
  egNetProfitGrowthRate?: string | number;
  egAssetLiabilityRatio?: string | number;
  egCollected?: number | string;
  children?: EnterpriseGradeTreeVORaw[];
}

const STATUS_CODES: EnterpriseStatus[] = ['normal', 'changing', 'cancelled'];

/** 与列表页 statusConfig 文案一致，用于 eiForms 中文反查 */
const STATUS_LABEL_TO_CODE: Record<string, EnterpriseStatus> = {
  正常经营: 'normal',
  变更中: 'changing',
  注销: 'cancelled',
};

/**
 * eiForms → EnterpriseStatus：编码白名单 + 中文 label + 兜底（可后续改为完整映射表）
 */
export function normalizeStatusFromEiForms(eiForms: string | undefined): EnterpriseStatus {
  const raw = (eiForms ?? '').trim();
  if (!raw) return 'normal';
  if (STATUS_CODES.includes(raw as EnterpriseStatus)) {
    return raw as EnterpriseStatus;
  }
  const fromLabel = STATUS_LABEL_TO_CODE[raw];
  if (fromLabel) return fromLabel;
  // 未知取值时保守兜底，避免类型断裂；联调后按真实枚举收紧
  return 'normal';
}

export function parseOptionalNumber(value: string | number | undefined | null): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  const s = String(value).trim();
  if (s === '') return null;
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

function toBooleanCollected(egCollected: number | string | undefined): boolean {
  if (egCollected === undefined || egCollected === null) return false;
  const n = Number(egCollected);
  return n === 1;
}

/** 前端列表查询 → 后端 Query（OpenAPI getListTreePage_2：eiName、egGrade、eiShareholdingType、eiCompanyLevel 等） */
export function toBackendQueryParams(
  params: EnterpriseRatingListParams & Recordable,
): Recordable {
  /** BasicTable 分页字段为 current/size（见 componentSetting fetchSetting），与 BasicPageParams 的 page 并存 */
  const p = params as Recordable;
  const current = Number(p.current ?? p.page ?? 1) || 1;
  const size = Number(p.size ?? p.pageSize ?? 10) || 10;
  const { keyword, latestRating, shareholdingType, managementLevel } = params;
  const q: Recordable = {
    current,
    size,
  };
  if (keyword !== undefined && keyword !== '') {
    q.eiName = keyword;
  }
  if (latestRating !== undefined && latestRating !== '') {
    q.egGrade = latestRating;
  }
  /** 表单字段 shareholdingType → 后端 Query eiShareholdingType */
  if (shareholdingType) {
    q.eiShareholdingType = shareholdingType;
  }
  /** 表单字段 managementLevel → 后端 Query eiCompanyLevel（OpenAPI 与 eiManagementLevel 同为 LEVEL_* 枚举） */
  if (managementLevel) {
    q.eiCompanyLevel = mapManagementLevelToEi(managementLevel);
  }
  return q;
}

export function mapEnterpriseGradeTreeVOToItem(vo: EnterpriseGradeTreeVORaw): EnterpriseRatingItem {
  const id =
    vo.enterpriseId !== undefined && vo.enterpriseId !== null ? String(vo.enterpriseId) : '';
  const children = vo.children?.length
    ? vo.children.map(mapEnterpriseGradeTreeVOToItem)
    : undefined;

  return {
    id,
    name: vo.eiName ?? '',
    latestRating: vo.businessRating ?? '',
    baseScore: vo.egBaseScore ?? 0,
    additionalScore: vo.egAdditionalScore ?? 0,
    shareholdingRatio:
      vo.eiStockRight === undefined || vo.eiStockRight === null ? 0 : Number(vo.eiStockRight),
    shareholdingType: (vo.eiShareholdingType ?? '').trim() as ShareholdingType,
    managementLevel: mapEiManagementLevelToManagementLevel(vo.eiCompanyLevel),
    status: normalizeStatusFromEiForms(vo.eiForms),
    revenueYoY: parseOptionalNumber(vo.egRevenueGrowthRate),
    netProfitYoY: parseOptionalNumber(vo.egNetProfitGrowthRate),
    debtRatio: parseOptionalNumber(vo.egAssetLiabilityRatio),
    riskWarning: vo.eiRiskMatters ?? '',
    isFavorite: toBooleanCollected(vo.egCollected),
    ...(children ? { children } : {}),
  };
}

export function mapEnterpriseRatingListItems(
  items: EnterpriseGradeTreeVORaw[] | undefined,
): EnterpriseRatingItem[] {
  if (!items?.length) return [];
  return items.map(mapEnterpriseGradeTreeVOToItem);
}
