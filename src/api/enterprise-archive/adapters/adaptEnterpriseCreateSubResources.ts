/**
 * 模块：主表创建成功后的子资源批量创建 — 将新建页行数据映射为各 batch 接口单条 DTO。
 *
 * 覆盖：`enterprise-profile-shareholder-info/batch`、`enterprise-info-change/batch`、`enterprise-profile-delegate-director/batch`。
 */
import type {
  CompanyChangeRow,
  DirectorSupervisorRow,
  ExternalShareholderRow,
  InternalShareholderRow,
} from '../model';
import { normalizeInternalShareholderHoldingTypeForApi } from './common';

export type EnterpriseProfileShareholderInfoBody = Record<string, string | number | undefined>;

export type EnterpriseInfoChangeBody = Record<string, string | number | undefined>;

export type EnterpriseProfileDelegateDirectorBody = Record<
  string,
  string | number | boolean | undefined
>;

/**
 * 【映射】体系内股东行 → `EnterpriseProfileShareholderInfoDTO`（batch 单条）
 *
 * **输入 `row: InternalShareholderRow`**
 * `id` 行标识、`parentCompanyId`/`parentCompanyName`/`parentCompanyCode`/`parentCompanyLevel` 上级公司、
 * `investmentMethod` 投资方式、`holdingType` 持股类型（子表语义）、`investmentDecisionDate` 投资决策时间、
 * `investmentValuation` 投资估值、`investmentDecisionAmount` 投资决策金额、`paidAmount`/`paidAmountUnit` 实缴、`shareholdingRatio` 持股比例。
 *
 * **`enterpriseId`**：落档企业主键。
 *
 * **输出**：`shareholderType: 'interior'`、`shareholderName`←上级公司名、`capital`←投资决策金额、`paidCapital`、`stockRight`、`investmentTime`、`shareholderCompanyCode`、`investmentMethod`、`holdingType`、`investmentValuation`、`paidAmountUnit`、`disabled` 等。
 */
export function adaptInternalShareholderToShareholderInfoDto(
  row: InternalShareholderRow,
  enterpriseId: number,
): EnterpriseProfileShareholderInfoBody {
  return {
    enterpriseId,
    shareholderType: 'interior',
    shareholderName: row.parentCompanyName,
    capital: row.investmentDecisionAmount,
    paidCapital: row.paidAmount,
    stockRight: row.shareholdingRatio,
    investmentTime: row.investmentDecisionDate,
    shareholderCompanyCode: row.parentCompanyCode,
    investmentMethod: row.investmentMethod,
    holdingType: normalizeInternalShareholderHoldingTypeForApi(row.holdingType),
    investmentValuation: row.investmentValuation,
    paidAmountUnit: row.paidAmountUnit,
    disabled: '0',
  };
}

/**
 * 【映射】体系外股东行 → `EnterpriseProfileShareholderInfoDTO`（batch 单条）
 *
 * **输入 `row: ExternalShareholderRow`**
 * `id`、`companyName` 公司名称、`registeredCapital`/`registeredCapitalUnit` 注册资本、`paidAmount`/`paidAmountUnit` 实缴、`shareholdingRatio` 持股比例。
 *
 * **`enterpriseId`**：落档企业主键。
 *
 * **输出**：`shareholderType: 'external'`、`shareholderName`←`companyName`、`registeredCapital`←`registeredCapital`（工商登记口径）、`registeredCapitalUnit`、`paidCapital`、`stockRight`、`paidAmountUnit`、`disabled`。
 */
export function adaptExternalShareholderToShareholderInfoDto(
  row: ExternalShareholderRow,
  enterpriseId: number,
): EnterpriseProfileShareholderInfoBody {
  return {
    enterpriseId,
    shareholderType: 'external',
    shareholderName: row.companyName,
    registeredCapital: row.registeredCapital,
    paidCapital: row.paidAmount,
    stockRight: row.shareholdingRatio,
    registeredCapitalUnit: row.registeredCapitalUnit,
    paidAmountUnit: row.paidAmountUnit,
    disabled: '0',
  };
}

/**
 * 【映射】公司信息变更表行 → 企业信息变更 batch 单条 DTO（与 `EnterpriseShareholderChangeVO` 语义对齐）
 *
 * **输入 `row: CompanyChangeRow`**
 * `id`、`changeItem` 变更项目、`changeType` 变更类型、`changeDate` 变更日期、`beforeContent`/`afterContent` 变更前后、`historyLabel` 历史标签。
 *
 * **`enterpriseId`**：落档企业主键。
 *
 * **输出**：`eshDate`←变更日期、`changeItem`、`changeType`、`historyLabel`、`eshBefore`/`eshAfter`←前后内容、`disabled`。
 */
export function adaptCompanyChangeToDto(
  row: CompanyChangeRow,
  enterpriseId: number,
): EnterpriseInfoChangeBody {
  return {
    enterpriseId,
    eshDate: row.changeDate,
    changeItem: row.changeItem,
    changeType: row.changeType,
    historyLabel: row.historyLabel,
    eshBefore: row.beforeContent,
    eshAfter: row.afterContent,
    disabled: '0',
  };
}

function parseDispatchCompanyIdToNumber(id: string | undefined): number | undefined {
  if (id == null || id === '') return undefined;
  const n = Number.parseInt(id, 10);
  return Number.isFinite(n) ? n : undefined;
}

function pickUploadFileUrl(f: unknown): string | undefined {
  if (typeof f === 'string' && f !== '') return f;
  if (f == null || typeof f !== 'object') return undefined;
  const o = f as Record<string, unknown>;
  if (typeof o.url === 'string' && o.url !== '') return o.url;
  if (typeof o.thumbUrl === 'string' && o.thumbUrl !== '') return o.thumbUrl;
  const res = o.response;
  if (res != null && typeof res === 'object') {
    const data = (res as Record<string, unknown>).data as Record<string, unknown> | undefined;
    const u = data?.url;
    if (typeof u === 'string' && u !== '') return u;
  }
  return undefined;
}

/** 字符串 URL 或历史 Upload file-item → 契约 `appointmentFile`（逗号分隔 URL） */
function appointmentFileListToDtoString(files: unknown[] | undefined): string | undefined {
  if (!files?.length) return undefined;
  const urls = files
    .map((item) => (typeof item === 'string' ? item : pickUploadFileUrl(item)))
    .filter((u): u is string => typeof u === 'string' && u !== '');
  return urls.length ? urls.join(',') : undefined;
}

/**
 * 【映射】董监高表行 → `EnterpriseProfileDelegateDirectorDTO`（batch 单条）
 *
 * **输入 `row: DirectorSupervisorRow`**
 * `id`、`category` 类别、`name`/`position` 姓名职务、`dispatchCompanyId`/`dispatchCompanyName` 派出公司、
 * `appointmentFile` 任免文件（URL 或上传项数组→逗号拼接）、`eddStartTime`/`eddEndTime` 任职起止。
 *
 * **`enterpriseId`**：落档企业主键。
 *
 * **输出**：`eddName`/`eddDuty`、`category`、`dispatchCompanyId`（数字）、`dispatchCompanyName`、`appointmentFile`、`eddStartTime`/`eddEndTime`、`disabled` 等。
 */
export function adaptDirectorSupervisorToDto(
  row: DirectorSupervisorRow,
  enterpriseId: number,
): EnterpriseProfileDelegateDirectorBody {
  const dispatchId = parseDispatchCompanyIdToNumber(row.dispatchCompanyId);
  const appointmentFile = appointmentFileListToDtoString(row.appointmentFile);

  const body: EnterpriseProfileDelegateDirectorBody = {
    enterpriseId,
    eddName: row.name,
    eddDuty: row.position,
    disabled: '0',
  };
  if (row.category != null && row.category !== '') {
    body.category = row.category;
  }
  if (dispatchId !== undefined) {
    body.dispatchCompanyId = dispatchId;
  }
  if (row.dispatchCompanyName != null && row.dispatchCompanyName !== '') {
    body.dispatchCompanyName = row.dispatchCompanyName;
  }
  if (appointmentFile !== undefined) {
    body.appointmentFile = appointmentFile;
  }
  if (row.eddStartTime != null && row.eddStartTime !== '') {
    body.eddStartTime = row.eddStartTime;
  }
  if (row.eddEndTime != null && row.eddEndTime !== '') {
    body.eddEndTime = row.eddEndTime;
  }
  return body;
}
