/**
 * 模块：企业信息变更历史 — 将 OpenAPI VO 转为详情页表格行 `ShareholderChangeRecord`。
 *
 * @remarks HTTP 层可能将分页规范为 `{ items, total }`，故提取行时兼容 `items` 与 `records`。
 */
import type { EnterpriseShareholderChangeVO, ShareholderChangeRecord } from '../model';

type VoRow = EnterpriseShareholderChangeVO &
  Partial<Pick<ShareholderChangeRecord, 'isExit' | 'isAdd'>>;

/**
 * 【映射】单条变更 VO → 详情表格行
 *
 * **输入 `row`（`EnterpriseShareholderChangeVO` 为主）**
 * `id` 记录 ID、`eshDate` 变更日期、`eshBefore`/`eshAfter` 变更前后、`changeItem`/`changeType`/`eshType` 变更项与类型、`isExit`/`isAdd` 扩展标记（若存在）。
 *
 * **输出 `ShareholderChangeRecord`**
 * `id`、`changeDate` 变更时间、`changeType` 变更事项、`beforeChange`/`afterChange` 前后内容、`isExit`、`isAdd`。
 */
function pickChangeMatter(row: VoRow): string {
  const ext = row as Record<string, unknown>;
  const changeItem =
    row.changeItem ??
    (typeof ext.change_item === 'string' ? ext.change_item : undefined);
  const changeType =
    row.changeType ??
    (typeof ext.change_type === 'string' ? ext.change_type : undefined);
  const eshType =
    row.eshType ?? (typeof ext.esh_type === 'string' ? ext.esh_type : undefined);
  return changeItem ?? changeType ?? eshType ?? '';
}

export function adaptEnterpriseShareholderChangeVoToRecord(row: VoRow): ShareholderChangeRecord {
  const idRaw = row.id;
  const id = idRaw != null ? String(idRaw) : '';
  const changeType = pickChangeMatter(row);

  return {
    id,
    changeDate: row.eshDate ?? '',
    changeType,
    beforeChange: row.eshBefore ?? '',
    afterChange: row.eshAfter ?? '',
    isExit: row.isExit,
    isAdd: row.isAdd,
  };
}

/**
 * 【解析】从 HTTP 响应或展平结构中取出 `EnterpriseShareholderChangeVO` 行数组
 *
 * **输入 `res`**：数组、或含 `items`/`records` 的对象。
 *
 * **输出**：VO 数组；无法识别时返回 `[]`。
 */
export function extractEnterpriseShareholderChangeVoRows(
  res: unknown,
): EnterpriseShareholderChangeVO[] {
  if (Array.isArray(res)) {
    return res as EnterpriseShareholderChangeVO[];
  }
  if (res && typeof res === 'object') {
    const o = res as Record<string, unknown>;
    if (Array.isArray(o.items)) {
      return o.items as EnterpriseShareholderChangeVO[];
    }
    if (Array.isArray(o.records)) {
      return o.records as EnterpriseShareholderChangeVO[];
    }
  }
  return [];
}

function extractTotalFromPageResult(res: unknown, listLength: number): number {
  if (res && typeof res === 'object' && 'total' in res) {
    const t = (res as { total: unknown }).total;
    if (typeof t === 'number' && Number.isFinite(t)) {
      return t;
    }
  }
  return listLength;
}

/**
 * 【映射】企业信息变更历史接口原始响应 → 表格数据 + 总数（`getEnterpriseInfoChangeHistoryApi`）
 *
 * **输入 `res`**：分页或列表结构（含 `total` 或与行长度推导）。
 *
 * **输出**：`list` 为 `ShareholderChangeRecord[]`，`total` 总条数。
 */
export function adaptEnterpriseInfoChangeHistoryHttpResult(res: unknown): {
  list: ShareholderChangeRecord[];
  total: number;
} {
  const rawRows = extractEnterpriseShareholderChangeVoRows(res);
  return {
    list: rawRows.map((row) => adaptEnterpriseShareholderChangeVoToRecord(row)),
    total: extractTotalFromPageResult(res, rawRows.length),
  };
}
