/**
 * 模块：列表/树形接口 — `EnterpriseProfileVO`（含 `children`）→ 列表行 `EnterpriseItem`。
 */
import {
  EI_SHAREHOLDING_TO_TYPE,
  mapEiBusinessLevelToBusinessLevel,
  mapEiFormsToOperatingOptionValue,
  mapEiManagementLevelToManagementLevel,
  mapEiRatingToOptionValue,
} from './common';
import type {
  EnterpriseItem,
  EnterpriseProfileDelegateDirectorVO,
  EnterpriseProfileVO,
  ExecutiveInfo,
  ExecutiveRole,
  ShareholdingType,
} from '../model';

export type EnterpriseProfileVoTreeNode = EnterpriseProfileVO & {
  children?: EnterpriseProfileVoTreeNode[];
};

/** 列表接口收藏：优先 `collected`（0/1），兼容历史字段 `isFavorite` */
function mapVoToIsFavorite(vo: EnterpriseProfileVoTreeNode): boolean {
  if (vo.collected !== undefined && vo.collected !== null) {
    return vo.collected === 1;
  }
  return Boolean((vo as EnterpriseProfileVoTreeNode & { isFavorite?: boolean }).isFavorite);
}

function mapShareholding(vo: EnterpriseProfileVO): ShareholdingType {
  const t = vo.eiShareholdingType;
  if (t && EI_SHAREHOLDING_TO_TYPE[t]) return EI_SHAREHOLDING_TO_TYPE[t];
  return 'participating';
}

/** 职务文案 → 列表列分组用 `ExecutiveRole`（先匹配更长职务名） */
function mapEddDutyToExecutiveRole(duty: string | undefined): ExecutiveRole {
  const d = (duty ?? '').trim();
  if (!d) return 'executive';
  if (d.includes('副董事长')) return 'viceChairman';
  if (d.includes('董事长')) return 'chairman';
  if (d.includes('监事会主席') || d.includes('监事长')) return 'supervisor';
  if (d.includes('监事')) return 'supervisor';
  if (d.includes('董事')) return 'director';
  return 'executive';
}

function mapDelegateDirectorVoToExecutive(row: EnterpriseProfileDelegateDirectorVO): ExecutiveInfo {
  const name = row.eddName?.trim() ?? '';
  let isOurs: boolean | undefined;
  if (row.category === '内部董监高') {
    isOurs = true;
  } else if (row.category === '外部董监高') {
    isOurs = false;
  }

  return {
    role: mapEddDutyToExecutiveRole(row.eddDuty),
    name,
    isLegalPerson: Boolean(row.eddLegalPerson),
    isOurs,
  };
}

function mapDelegateDirectorListToExecutives(
  list: EnterpriseProfileDelegateDirectorVO[] | undefined,
): ExecutiveInfo[] {
  if (!list?.length) {
    return [];
  }
  return list
    .filter((row) => row.disabled !== '1' && String(row.disabled) !== '1')
    .map((row) => mapDelegateDirectorVoToExecutive(row))
    .filter((e) => e.name !== '');
}

/**
 * 【映射】树节点 VO → 列表 `EnterpriseItem`（递归处理 `children`）
 *
 * **输入 `vo: EnterpriseProfileVoTreeNode`**
 * `id`、`eiName`/`eiAbbreviation`/`eiCode`、`eiCapital`、`eiStockRight`、`eiMainBusiness`、`eiShareholdingType`、
 * `eiManagementLevel`/`eiBusinessLevel`/`eiRating`/`eiForms` 筛选项映射、`collected` 收藏、
 * `enterpriseProfileDelegateDirectorList` 董监高列表（职务→`ExecutiveRole`）、`children` 子节点。
 *
 * **输出 `EnterpriseItem`**
 * `id`、`name`、`shortName`、`enterpriseCode`、`registeredCapital`、`capitalUnit`（默认万元）、`shareholdingRatio`、`mainBusiness`、
 * `isFavorite`、`executives`（委派董监高摘要）、`shareholdingType`、`managementLevel`、`businessLevel`、`ratingLevel`、`operatingStatus`、可选 `children`。
 */
export function adaptEnterpriseProfileVoToListItem(
  vo: EnterpriseProfileVoTreeNode,
): EnterpriseItem {
  const id = vo.id != null ? String(vo.id) : '';
  const item: EnterpriseItem = {
    id,
    name: vo.eiName ?? '',
    shortName: vo.eiAbbreviation ?? '',
    enterpriseCode: vo.eiUnifiedCreditCode ?? '',
    registeredCapital: vo.eiCapital ?? 0,
    capitalUnit: '万元',
    shareholdingRatio: vo.eiStockRight ?? 0,
    mainBusiness: vo.eiMainBusiness ?? '',
    isFavorite: mapVoToIsFavorite(vo),
    executives: mapDelegateDirectorListToExecutives(vo.enterpriseProfileDelegateDirectorList),
    shareholdingType: mapShareholding(vo),
    managementLevel: mapEiManagementLevelToManagementLevel(vo.eiManagementLevel),
    businessLevel: mapEiBusinessLevelToBusinessLevel(vo.eiBusinessLevel),
    ratingLevel: mapEiRatingToOptionValue(vo.eiRating),
    operatingStatus: mapEiFormsToOperatingOptionValue(vo.eiForms),
  };

  if (vo.children?.length) {
    item.children = vo.children.map((c) => adaptEnterpriseProfileVoToListItem(c));
  }

  return item;
}
