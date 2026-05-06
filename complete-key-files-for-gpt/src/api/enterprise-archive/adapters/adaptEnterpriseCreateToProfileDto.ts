/**
 * 模块：新建企业主表创建请求体适配（OpenAPI `EnterpriseProfileDTO`，POST `create_18`）。
 *
 * **未随主表提交的块**（走后序 batch 接口）：`internalShareholders` / `externalShareholders`、`companyChanges`、`directorSupervisors`。
 * Tab1 投资区写入 `eiPlannedInvestment` 等；`managementInfo.managementMethod` → `eiManagementMethod`；
 * `transferDepartmentId` → `eiTransferDepartment`（优先数字 ID）；上级公司仅 `parentId`，不写 `eiBusinessSituation` 文案。
 */
import {
  mapCompanyManagementLevelStringToEi,
  mapHoldingTypeLabelToEiShareholding,
  mapNumericBusinessLevelToEi,
} from './common';
import type { EnterpriseCreateParams, EnterpriseDetailBusinessInfo } from '../model';

/** 主表创建请求体形状（与 OpenAPI `EnterpriseProfileDTO` 对齐；创建时须含 `disabled`） */
export type EnterpriseProfileCreateBody = Record<
  string,
  string | number | boolean | number[] | undefined
>;

/** 投资年度：表单 string → DTO `eiInvestmentYear`（int32） */
function parseInvestmentYearToInt(y: string | undefined): number | undefined {
  if (y == null || y === '') return undefined;
  const n = Number.parseInt(String(y).trim(), 10);
  return Number.isFinite(n) ? n : undefined;
}

/** 表单「是否」类 string → DTO boolean */
function parseOptionalBoolean(s: string | undefined): boolean | undefined {
  if (s === undefined || s === null || s === '') return undefined;
  const t = String(s).trim();
  if (t === '是' || t === 'true' || t === '1' || /^yes$/i.test(t)) return true;
  if (t === '否' || t === 'false' || t === '0' || /^no$/i.test(t)) return false;
  return undefined;
}

/** `hasFixedTerm` 文案 → DTO `hasFixedTerm` */
function parseHasFixedTermToBoolean(
  d: EnterpriseDetailBusinessInfo | undefined,
): boolean | undefined {
  if (!d?.hasFixedTerm) return undefined;
  const t = d.hasFixedTerm.trim();
  if (t === '无固定期限' || t === '否') return false;
  if (t === '有固定期限' || t === '是') return true;
  return parseOptionalBoolean(d.hasFixedTerm);
}

/** 经纬度：逗号分隔或 JSON 数组字符串 → number[] */
function parseCoordinatesString(s: string | undefined): number[] | undefined {
  if (!s?.trim()) return undefined;
  const t = s.trim();
  try {
    const parsed = JSON.parse(t) as unknown;
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'number')) {
      return parsed as number[];
    }
  } catch {
    /* 非 JSON 则走分隔解析 */
  }
  const parts = t
    .split(/[,，\s]+/)
    .map((x) => Number.parseFloat(x.trim()))
    .filter((n) => Number.isFinite(n));
  return parts.length >= 2 ? parts : undefined;
}

function omitEmpty(
  obj: EnterpriseProfileCreateBody,
): Record<string, string | number | boolean | number[]> {
  const out: Record<string, string | number | boolean | number[]> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (v === '') continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
}

/**
 * 【映射】新建企业聚合模型 → 企业档案主表创建 DTO（扁平 `EnterpriseProfileDTO`）
 *
 * **输入 `params: EnterpriseCreateParams`**
 * - `baseInfo`：`reportPerson` 填报人、`reportDepartment` 填报部门、`reportDate` 填报日期、`reportUnit` 填报单位
 * - `businessInfo`：`companyName` 公司全称、`creditCode` 统一社会信用代码、`businessLevel` 工商层级（数字 2–5）、`businessProcedureDate` 完成工商手续时间、`holdingType` 持股类型（文案/短码）、`plannedInvestment`/`actualInvestment`/`investmentYear`/`annualInvestment`/`totalDividend` 投资与分红相关
 * - `managementInfo`：`parentManagementCompanyId` 上级公司 ID（数字串→`parentId`）、`companyManagementLevel` 公司管理层级、`managementMethod` 管理方式、`transferDepartmentId` 移交部门、`remark` 备注→`eiSpecialInstructions`
 * - `detailBusinessInfo`：Tab2 工商详情（简称、体系编码/名称、法人、注册资本、行业、地址、期限、`industries`、`companyIntroduction`→`eiCompanyProfile` 等）
 * - `detailManagementInfo`：Tab2 管理详情（集团主业编码/名称、产权登记号、`companyContact*` 联系人与地址、`coordinates` 经纬度字符串、`introImage1/2` 介绍图、各类「是否」布尔解析等）
 *
 * **输出**：与 OpenAPI 字段同名的扁平对象经 `omitEmpty` 后返回；核心键含 `disabled`、`parentId`、`eiName`、`eiUnifiedCreditCode`、`eiShareholdingType`、`eiManagementLevel`、`eiBusinessLevel`、`eiPlannedInvestment`…、`eiAbbreviation`、`eiCreateTime`、`eiLegalPerson`、`eiCapital`、`hasFixedTerm`、`coordinates`、`fdColImages`、`reportPerson`… 等。
 */
export function adaptEnterpriseCreateToProfileDto(
  params: EnterpriseCreateParams,
): Record<string, string | number | boolean | number[]> {
  const { baseInfo, businessInfo, managementInfo, detailBusinessInfo, detailManagementInfo } =
    params;

  const b = businessInfo;
  const m = managementInfo;
  const db = detailBusinessInfo;
  const dm = detailManagementInfo;

  const eiInvestmentYear = parseInvestmentYearToInt(b.investmentYear);

  const eiShareholdingType = mapHoldingTypeLabelToEiShareholding(b.holdingType);

  const eiCompanyProfile = db?.companyIntroduction;

  /** ImageUpload 可能写入 `string` 或单图时的 `string[]`，统一成单 URL 再拼 fdColImages */
  function normalizeIntroImageSlot(v: unknown): string | undefined {
    if (v == null || v === '') return undefined;
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
    if (Array.isArray(v)) {
      const first = v.find((x) => typeof x === 'string' && x.trim() !== '');
      return typeof first === 'string' ? first.trim() : undefined;
    }
    return undefined;
  }

  const introImage1Url = normalizeIntroImageSlot(dm?.introImage1);
  const introImage2Url = normalizeIntroImageSlot(dm?.introImage2);
  const fdColImages =
    introImage1Url || introImage2Url
      ? [introImage1Url, introImage2Url].filter(Boolean).join(',')
      : undefined;

  const parentIdNum =
    m.parentManagementCompanyId && /^\d+$/.test(m.parentManagementCompanyId)
      ? Number.parseInt(m.parentManagementCompanyId, 10)
      : undefined;

  const transferDepartmentIdRaw =
    m.transferDepartmentId != null && String(m.transferDepartmentId).trim() !== ''
      ? String(m.transferDepartmentId).trim()
      : undefined;
  const eiTransferDepartmentValue =
    transferDepartmentIdRaw === undefined
      ? undefined
      : /^\d+$/.test(transferDepartmentIdRaw)
        ? Number.parseInt(transferDepartmentIdRaw, 10)
        : transferDepartmentIdRaw;

  const hasFixedTermBool = parseHasFixedTermToBoolean(db);
  const coordinates = parseCoordinatesString(dm?.coordinates);

  const isMainBusinessInvestment = parseOptionalBoolean(dm?.isMainBusinessInvestment);
  const isPolicyInvestment = parseOptionalBoolean(dm?.isPolicyInvestment);
  const isListed = parseOptionalBoolean(dm?.isListed);
  const isOutOfDistrict = parseOptionalBoolean(dm?.isOutOfDistrict);
  const isDomestic = parseOptionalBoolean(dm?.isDomestic);
  const isEquityDebt = parseOptionalBoolean(dm?.isEquityDebt);
  const isConsolidated = parseOptionalBoolean(dm?.isConsolidated);

  const body: EnterpriseProfileCreateBody = {
    disabled: '0',
    ...(parentIdNum !== undefined ? { parentId: parentIdNum } : {}),

    eiName: b.companyName,
    eiUnifiedCreditCode: b.creditCode,
    eiBusinessLevel: mapNumericBusinessLevelToEi(b.businessLevel),
    eiApprovalDate: b.businessProcedureDate,
    eiShareholdingType,

    eiManagementLevel: mapCompanyManagementLevelStringToEi(m.companyManagementLevel),
    eiSpecialInstructions: m.remark,

    ...(b.plannedInvestment != null ? { eiPlannedInvestment: b.plannedInvestment } : {}),
    ...(b.actualInvestment != null ? { eiActualInvestment: b.actualInvestment } : {}),
    ...(eiInvestmentYear !== undefined ? { eiInvestmentYear } : {}),
    ...(b.annualInvestment != null ? { eiAnnualInvestment: b.annualInvestment } : {}),
    ...(b.totalDividend != null ? { eiTotalDividend: b.totalDividend } : {}),

    ...(m.managementMethod != null && m.managementMethod !== ''
      ? { eiManagementMethod: m.managementMethod }
      : {}),
    ...(eiTransferDepartmentValue !== undefined
      ? { eiTransferDepartment: eiTransferDepartmentValue }
      : {}),

    eiAbbreviation: db?.companyShortName,
    eiCreateTime: db?.establishDate,
    eiLegalPerson: db?.legalRepresentative,
    eiCapital: db?.registeredCapital,
    eiCompanyType: db?.companyType,
    eiIndustry: db?.industry,
    eiRegisteredAddress: db?.registeredAddress,
    eiFormerName: db?.formerName,
    eiMainBusiness: db?.mainBusiness,
    eiCompanyProfile,
    fdColImages,
    eiBusinessTermStartDate: db?.operatingStartDate?.trim() || undefined,
    eiBusinessTermEndDate: db?.operatingEndDate?.trim() || undefined,
    eiIndustryCategory: db?.industries?.length ? db.industries.join('、') : undefined,

    // 编码 / 名称由 Tab2 选择后分别写入 detailBusinessInfo（见 setCompanySystem）；勿把名称当 companySystem 提交
    companySystem: db?.companySystem,
    companySystemName: db?.companySystemName,
    paidCapital: db?.paidCapital,
    region: db?.region,
    ...(hasFixedTermBool !== undefined ? { hasFixedTerm: hasFixedTermBool } : {}),

    eiLinkman: dm?.companyContact,
    eiContactName: dm?.companyContactName,
    eiContactPhone: dm?.companyContactPhone,
    eiAddress: dm?.actualOfficeAddress,
    departmentInfo: dm?.departmentInfo,

    // 编码 / 名称由 Tab2 写入 detailManagementInfo（见 setGroupMainBusiness）
    groupMainBusiness: dm?.groupMainBusiness,
    groupMainBusinessName: dm?.groupMainBusinessName,
    statePropertyCertNo: dm?.statePropertyCertNo,

    ...(isMainBusinessInvestment !== undefined ? { isMainBusinessInvestment } : {}),
    ...(isPolicyInvestment !== undefined ? { isPolicyInvestment } : {}),
    ...(isListed !== undefined ? { isListed } : {}),
    ...(isOutOfDistrict !== undefined ? { isOutOfDistrict } : {}),
    ...(isDomestic !== undefined ? { isDomestic } : {}),
    ...(isEquityDebt !== undefined ? { isEquityDebt } : {}),
    ...(isConsolidated !== undefined ? { isConsolidated } : {}),

    ...(coordinates !== undefined ? { coordinates } : {}),

    reportPerson: baseInfo.reportPerson,
    reportDepartment: baseInfo.reportDepartment,
    reportDate: baseInfo.reportDate,
    reportUnit: baseInfo.reportUnit,
  };

  return omitEmpty(body);
}
