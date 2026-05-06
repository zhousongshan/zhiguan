/**
 * 模块：搜索上级公司 / getOptions 分页 — 查询参数归一与 `EnterpriseCodeNameVO` → `ParentCompanyOption` 映射。
 */
import type { ParentCompanyOption } from '../model';

/** 上级公司分页搜索的精简 query（关键词 + 分页） */
export interface EnterpriseProfileOptionsQuery {
  keyword?: string;
  current?: number;
  size?: number;
}

/** OpenAPI 企业编码名称简要 VO（选项行） */
export interface EnterpriseCodeNameVO {
  enterpriseId?: number | string;
  eiName?: string;
  eiManagementLevel?: string;
  eiUnifiedCreditCode?: string;
  eiType?: string;
  eiCreateTime?: string;
}

/** 上级公司选项分页（`items` 或 `records` 其一） */
export interface IPageEnterpriseCodeNameVO {
  items?: EnterpriseCodeNameVO[];
  records?: EnterpriseCodeNameVO[];
  total?: number;
  current?: number;
  size?: number;
}

/** 上级公司搜索规范结果（列表 + 分页元数据） */
export interface ParentCompanyPageResult {
  list: ParentCompanyOption[];
  total: number;
  current: number;
  size: number;
}

/**
 * 【映射】上级公司搜索入参 → 归一化 query（数字分页）
 *
 * **输入 `params`**：`keyword` 关键词、`current`/`size` 分页。
 *
 * **输出**：同结构，仅拷贝已定义字段；`current`/`size` 转为 `number`。
 */
export function adaptGetOptionsQuery(
  params?: EnterpriseProfileOptionsQuery,
): EnterpriseProfileOptionsQuery {
  const q: EnterpriseProfileOptionsQuery = {};
  if (!params) return q;
  if (params.keyword != null) q.keyword = params.keyword;
  if (params.current != null) q.current = Number(params.current);
  if (params.size != null) q.size = Number(params.size);
  return q;
}

/**
 * 【映射】`EnterpriseCodeNameVO` → 上级公司下拉选项 `ParentCompanyOption`
 *
 * **输入 `item`**：`enterpriseId`、`eiName`、`eiManagementLevel`、`eiUnifiedCreditCode`、`eiType`、`eiCreateTime`。
 *
 * **输出**：`id`、`name`、`level`、`creditCode`、`companyType`、`establishDate`。
 */
export function mapEnterpriseCodeNameVoToParentCompanyOption(
  item: EnterpriseCodeNameVO,
): ParentCompanyOption {
  return {
    id: String(item.enterpriseId ?? ''),
    name: item.eiName || '',
    level: item.eiManagementLevel ?? '',
    creditCode: item.eiUnifiedCreditCode || '',
    companyType: item.eiType || '',
    establishDate: item.eiCreateTime || '',
  };
}

/**
 * 【映射】分页对象 → 上级公司选项数组
 *
 * **输入 `page`**：`records` 或 `items` 为 VO 列表。
 *
 * **输出**：`ParentCompanyOption[]`（逐行 `mapEnterpriseCodeNameVoToParentCompanyOption`）。
 */
export function adaptGetOptionsPageToParentCompanyList(
  page?: IPageEnterpriseCodeNameVO,
): ParentCompanyOption[] {
  const records = page?.records || page?.items || [];
  return records.map((item) => mapEnterpriseCodeNameVoToParentCompanyOption(item));
}

/**
 * 【映射】分页 VO → 列表 + `total`/`current`/`size`
 *
 * **输入 `page`**：含 `total`、`current`、`size` 与记录列表（`records`/`items`）。
 *
 * **输出**：`list` 为选项数组；`total`/`current`/`size` 带默认值补全。
 */
export function adaptGetOptionsPageResult(
  page?: IPageEnterpriseCodeNameVO,
): ParentCompanyPageResult {
  const list = adaptGetOptionsPageToParentCompanyList(page);
  return {
    list,
    total: Number(page?.total || 0),
    current: Number(page?.current || 1),
    size: Number(page?.size || list.length || 0),
  };
}
