/**
 * 模块：企业档案树形列表查询 — 将前端列表/BasicTable 合并参数适配为 `getListTreePage` 的 query。
 */
import {
  mapBusinessLevelToEi,
  mapManagementLevelToEi,
  mapOperatingOptionValueToEi,
  mapRatingOptionValueToEi,
  SHAREHOLDING_TYPE_TO_EI,
} from './common';
import type { EnterpriseListParams } from '../model';

/** OpenAPI 列表查询扁平参数（键名与后端一致，如 `eiShareholdingType`） */
export type EnterpriseProfileListQuery = Record<string, string | number | boolean | undefined>;

/**
 * 【映射】列表查询参数 → `getListTreePage` Query
 *
 * **输入 `params: EnterpriseListParams`**
 * `current`/`page` 当前页、`size` 每页条数、`keyword` 关键词、
 * `shareholdingType` 持股类型、`managementLevel` 管理层级、`businessLevel` 工商层级、
 * `ratingLevel` 评级选项 value、`operatingStatus` 经营状态选项 value；
 * `eiCapitalOrder`/`eiStockRightOrder` 列表排序（asc/desc）；`statusFilter` 列头筛选。
 *
 * **输出**：`current`、`size`、`keyword`、`eiShareholdingType`、`eiManagementLevel`、`eiBusinessLevel`、`eiRating`、`eiForms` 等；仅写入有值的筛选项。
 */
export function adaptEnterpriseListToProfileQuery(
  params: EnterpriseListParams,
): EnterpriseProfileListQuery {
  const current = params.current ?? params.page;
  const size = params.size;

  const q: EnterpriseProfileListQuery = {};

  if (current != null) q.current = Number(current);
  if (size != null) q.size = Number(size);

  if (params.keyword) q.keyword = params.keyword;

  if (params.shareholdingType) {
    q.eiShareholdingType = SHAREHOLDING_TYPE_TO_EI[params.shareholdingType];
  }

  const eiManagementLevel = mapManagementLevelToEi(params.managementLevel);
  if (eiManagementLevel) q.eiManagementLevel = eiManagementLevel;

  const eiBusinessLevel = mapBusinessLevelToEi(params.businessLevel);
  if (eiBusinessLevel) q.eiBusinessLevel = eiBusinessLevel;

  const eiRating = mapRatingOptionValueToEi(params.ratingLevel);
  if (eiRating) q.eiRating = eiRating;

  const eiForms = mapOperatingOptionValueToEi(params.operatingStatus);
  if (eiForms) q.eiForms = eiForms;

  if (params.eiCapitalOrder === 'asc' || params.eiCapitalOrder === 'desc') {
    q.eiCapitalOrder = params.eiCapitalOrder;
  }
  if (params.eiStockRightOrder === 'asc' || params.eiStockRightOrder === 'desc') {
    q.eiStockRightOrder = params.eiStockRightOrder;
  }

  return q;
}

/**
 * 导出 GET `/asset/enterprise-profile/export`：与列表筛选一致，但不带分页与表格排序临时字段。
 */
export function adaptEnterpriseListToProfileExportQuery(
  params: Record<string, unknown>,
): EnterpriseProfileListQuery {
  const next: Record<string, unknown> = { ...params };
  delete next.current;
  delete next.size;
  delete next.page;
  delete next.field;
  delete next.order;
  delete next.eiCapitalOrder;
  delete next.eiStockRightOrder;
  return adaptEnterpriseListToProfileQuery(next as EnterpriseListParams);
}
