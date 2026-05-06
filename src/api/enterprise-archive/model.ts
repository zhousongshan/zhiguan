/**
 * 企业档案库相关类型定义
 */

/**
 * 角色类型枚举
 */
export type ExecutiveRole = 'chairman' | 'viceChairman' | 'director' | 'supervisor' | 'executive';

/**
 * 经营状态枚举
 */
export type EnterpriseStatus = 'normal' | 'changing' | 'cancelled';

/**
 * 持股类型枚举
 * （与档案 Tab1 工商信息「持股类型」选项编码对齐，展示文案见各列表/表单 options）
 */
export type ShareholdingType =
  | 'wholly-owned'
  | 'controlling'
  | 'actual-control-trusteeship'
  | 'participating';

/**
 * 管理层级枚举
 */
export type ManagementLevel = '2' | '3' | '4' | '5';

/**
 * 工商层级枚举
 */
export type BusinessLevel = '2' | '3' | '4' | '5+';

/**
 * 委派董监高信息
 */
export interface ExecutiveInfo {
  /** 角色类型 */
  role: ExecutiveRole;
  /** 人名 */
  name: string;
  /** 是否为法人 */
  isLegalPerson: boolean;
  /** 是否为我方人员 */
  isOurs?: boolean;
}

/**
 * 企业档案信息
 */
export interface EnterpriseItem {
  /** 唯一标识 */
  id: string;
  /** 企业全称 */
  name: string;
  /** 企业简称 */
  shortName: string;
  /** 企业代码 */
  enterpriseCode: string;
  /** 注册资本（万元） */
  registeredCapital: number;
  /** 资本单位（主表接口无此字段时列表默认「万元」） */
  capitalUnit?: string;
  /** 股权比例（0-100） */
  shareholdingRatio: number;
  /** 列表「状态」列；仅在后端返回对应语义并写入适配器时赋值，不推断 */
  status?: EnterpriseStatus;
  /** 主营业务 */
  mainBusiness: string;
  /** 是否收藏 */
  isFavorite: boolean;
  /** 委派董监高列表 */
  executives: ExecutiveInfo[];
  /** 持股类型 */
  shareholdingType: ShareholdingType;
  /** 管理层级 */
  managementLevel: ManagementLevel;
  /** 工商层级 */
  businessLevel: BusinessLevel;
  /** 评分评价层级 */
  ratingLevel?: string;
  /** 企业经营状态 */
  operatingStatus?: string;
  /** 子公司列表（树形结构） */
  children?: EnterpriseItem[];
}

/**
 * 企业档案列表查询参数（与 BasicTable 合并后的形态：分页为 current/size；兼容旧调用 page）
 */
export interface EnterpriseListParams {
  current?: number;
  size?: number;
  /** @deprecated 请使用 current；适配器会转为 current */
  page?: number;
  /** 模糊查询关键词（可搜索：企业名称、企业代码、法人代表、董监高信息、持股类型、公司体系） */
  keyword?: string;
  /** 持股类型筛选 */
  shareholdingType?: ShareholdingType;
  /** 管理层级筛选 */
  managementLevel?: ManagementLevel;
  /** 工商层级筛选 */
  businessLevel?: BusinessLevel;
  /** 评分评价层级筛选（选项 value 多为前端编码，请求适配器会映射为 eiRating） */
  ratingLevel?: string;
  /** 企业经营状态筛选（选项 value 多为前端编码，请求适配器会映射为 eiForms） */
  operatingStatus?: string;
  /** 注册资本排序：asc 从小到大，desc 从大到小 */
  eiCapitalOrder?: 'asc' | 'desc';
  /** 股权比例排序：asc 从小到大，desc 从大到小 */
  eiStockRightOrder?: 'asc' | 'desc';
  /** 状态筛选（用于列头筛选） */
  statusFilter?: EnterpriseStatus | EnterpriseStatus[];
}

/**
 * 企业档案列表响应（领域模型，树形 records）
 */
export interface EnterpriseListResult {
  /** 树形数据列表 */
  records: EnterpriseItem[];
  /** 总数（根节点数量） */
  total: number;
}

/**
 * getEnterpriseListApi 返回值（与全局 fetchSetting.listField: items、totalField: total 一致）
 */
export interface EnterpriseListPageResult {
  items: EnterpriseItem[];
  total: number;
}

/**
 * 评分评价层级选项
 */
export interface RatingLevelOption {
  label: string;
  value: string;
}

/**
 * 企业经营状态选项
 */
export interface OperatingStatusOption {
  label: string;
  value: string;
  /** 分组（有限公司、有限合伙、不评级企业、其他） */
  group?: string;
}

/**
 * 用户收藏操作请求（与 OpenAPI `CollectionOperateRequest` 对齐）
 */
export type UserCollectionType =
  | 'ENTERPRISE_PROFILE'
  | 'ENTERPRISE_OPERATING_MONITOR'
  | 'ENTERPRISE_RATING_LEVEL'
  | 'FINANCIAL_DATABASE';

export interface CollectionOperateRequest {
  /** 资产 id（企业档案为主表 id） */
  assetId: number;
  collectionType: UserCollectionType;
}

/**
 * 企业性质选项
 */
export interface EnterpriseNatureOption {
  label: string;
  value: string;
}

/**
 * 委派董监高信息（用于股权结构表格）
 */
export interface DirectorInfo {
  /** 人员姓名 */
  name: string;
  /** 角色 */
  role: string;
  /** 是否法人 */
  isLegalPerson: boolean;
  /** 头像URL（可选） */
  avatar?: string;
  /** 是否为我方人员 */
  isOurs?: boolean;
}

/**
 * OpenAPI `EnterpriseProfileShareholderInfoVO`（股东信息列表 · GET …/enterprise-profile-shareholder-info/getList）
 */
export interface EnterpriseProfileShareholderInfoVO {
  id?: number;
  enterpriseId?: number;
  /** 股东类型：interior-内部，external-外部 */
  shareholderType?: string;
  shareholderName?: string;
  /** 认缴资本 */
  capital?: number;
  /** 注册资本（工商登记口径） */
  registeredCapital?: number;
  paidCapital?: number;
  /** 股权比例 */
  stockRight?: number;
  investmentTime?: string;
  investmentMethod?: string;
  holdingType?: string;
  investmentValuation?: number;
  /** 注册资本币种/单位 */
  registeredCapitalUnit?: string;
  paidAmountUnit?: string;
  shareholderCompanyCode?: string;
  disabled?: string;
}

/**
 * 合并股东信息（用于非我方股东合并展示）
 */
export interface MergedShareholderInfo {
  /** 股东名称 */
  name: string;
  /** 认缴资本 */
  subscribedCapital: number;
  /** 资本单位 */
  capitalUnit?: string;
  /** 股权比例 */
  shareholdingRatio: number;
}

/**
 * 股东信息
 */
export interface ShareholderInfo {
  /** 股东ID */
  id: string;
  /** 股东名称（公司全称） */
  name: string;
  /** 认缴资本（万元） */
  subscribedCapital: number;
  /** 资本单位 */
  capitalUnit?: string;
  /** 股权比例（百分比） */
  shareholdingRatio: number;
  /** 委派董监高列表 */
  directors: DirectorInfo[];
  /** 是否为我方股东 */
  isOurs?: boolean;
  /** 委派董监高列合并行数（用于非我方股东合并展示） */
  directorsRowSpan?: number;
}

/**
 * 新建企业 - 基本信息（自动读取，不可编辑）
 */
export interface EnterpriseCreateBaseInfo {
  /** 填报人 */
  reportPerson: string;
  /** 填报部门 */
  reportDepartment: string;
  /** 填报日期 */
  reportDate: string;
  /** 填报单位 */
  reportUnit: string;
}

/**
 * 新建企业 - Tab1 企业工商信息
 */
export interface EnterpriseBusinessInfo {
  /** 公司名称 */
  companyName: string;
  /** 统一社会信用代码 */
  creditCode: string;
  /** 公司工商层级 */
  businessLevel: number;
  /** 完成工商手续时间 */
  businessProcedureDate?: string;
  /** 持股类型（与主表 eiShareholdingType 一致：全资 | 控股 | 参股） */
  holdingType: string;
  /** 计划总投资金额（万元） */
  plannedInvestment?: number;
  /** 实际已投金额（万元） */
  actualInvestment?: number;
  /** 投资年度 */
  investmentYear?: string;
  /** 年度已投金额（万元） */
  annualInvestment?: number;
  /** 累计分红金额（万元） */
  totalDividend?: number;
}

/**
 * 新建企业 - 体系内股东信息行
 */
export interface InternalShareholderRow {
  /** 行唯一标识 */
  id: string;
  /** 上级公司ID */
  parentCompanyId?: string;
  /** 上级公司名称 */
  parentCompanyName?: string;
  /** 上级公司编码 */
  parentCompanyCode?: string;
  /** 上级公司层级（与后端 eiManagementLevel 一致，如「三级」） */
  parentCompanyLevel?: string;
  /** 投资方式 */
  investmentMethod?: string;
  /**
   * 持股类型（OpenAPI `EnterpriseProfileShareholderInfoDTO.holdingType`，与主表 businessInfo.holdingType 含义不同）
   * 可用值：全资公司、控股公司、实际控制含托管公司、参股公司
   */
  holdingType?: string;
  /** 投资决策时间 */
  investmentDecisionDate?: string;
  /** 投资时估值（万元） */
  investmentValuation?: number;
  /** 投资决策金额（万元） */
  investmentDecisionAmount?: number;
  /** 实缴金额（万） */
  paidAmount?: number;
  /** 实缴金额币种 */
  paidAmountUnit?: string;
  /** 持股比例（%） */
  shareholdingRatio?: number;
}

/**
 * 新建企业 - 体系外股东信息行
 */
export interface ExternalShareholderRow {
  /** 行唯一标识 */
  id: string;
  /** 公司名称 */
  companyName?: string;
  /** 注册资本（万） */
  registeredCapital?: number;
  /** 注册资本币种 */
  registeredCapitalUnit?: string;
  /** 实缴金额（万） */
  paidAmount?: number;
  /** 实缴金额币种 */
  paidAmountUnit?: string;
  /** 持股比例（%） */
  shareholdingRatio?: number;
}

/**
 * 新建企业 - 企业管理信息（Tab1）
 */
export interface EnterpriseManagementInfo {
  /** 上级管理公司ID */
  parentManagementCompanyId?: string;
  /** 上级管理公司名称 */
  parentManagementCompanyName?: string;
  /** 上级管理公司层级（仅前端展示/选公司时带出，创建主表请求不提交） */
  parentManagementCompanyLevel?: string;
  /** 公司管理层级 */
  companyManagementLevel?: string;
  /** 管理方式 */
  managementMethod?: string;
  /** 移交部门/单位（展示名称，仅前端） */
  transferDepartment?: string;
  /** 移交部门/单位 ID（企业 `enterpriseId` 等，提交主表 `eiTransferDepartment`） */
  transferDepartmentId?: string;
  /** 备注（对接/文档语义别名：`enterpriseManagementInfoRemark`，映射主表 `eiSpecialInstructions`） */
  remark?: string;
}

/**
 * 新建企业 - 公司信息变更表行
 */
export interface CompanyChangeRow {
  /** 行唯一标识 */
  id: string;
  /** 变更项目 */
  changeItem?: string;
  /** 变更类型 */
  changeType?: string;
  /** 变更日期 */
  changeDate?: string;
  /** 变更前内容 */
  beforeContent?: string;
  /** 变更后内容 */
  afterContent?: string;
  /** 历史信息标签 */
  historyLabel?: string;
}

/**
 * 新建企业 - Tab2 企业工商信息（详细）
 */
export interface EnterpriseDetailBusinessInfo {
  /** 公司简称 */
  companyShortName?: string;
  /** 公司体系 */
  companySystem?: string;
  /** 公司体系名称 */
  companySystemName?: string;
  /** 曾用名 */
  formerName?: string;
  /** 成立日期 */
  establishDate?: string;
  /** 法定代表人 */
  legalRepresentative?: string;
  /** 注册资本（万元） */
  registeredCapital?: number;
  /** 实缴资本（万元） */
  paidCapital?: number;
  /** 公司类型 */
  companyType?: string;
  /** 是否有固定期限 */
  hasFixedTerm?: string;
  /** 经营期限开始日期 */
  operatingStartDate?: string;
  /** 经营期限结束日期 */
  operatingEndDate?: string;
  /** 行业 */
  industry?: string;
  /** 注册地址 */
  registeredAddress?: string;
  /** 所属地区 */
  region?: string;
  /** 所属产业 */
  industries?: string[];
  /** 主营业务（对应后端 `eiMainBusiness`） */
  mainBusiness?: string;
  /** 公司简介 */
  companyIntroduction?: string;
}

/**
 * 新建企业 - Tab2 企业管理信息（详细）
 */
export interface EnterpriseDetailManagementInfo {
  /** 所属集团主业 */
  groupMainBusiness?: string;
  /** 所属集团主业名称 */
  groupMainBusinessName?: string;
  /** 国有产权登记证号 */
  statePropertyCertNo?: string;
  /** 是否属于主业内投资 */
  isMainBusinessInvestment?: string;
  /** 是否属于政策性投资 */
  isPolicyInvestment?: string;
  /** 公司联系人 */
  companyContact?: string;
  /** 公司联系人姓名（用于展示） */
  companyContactName?: string;
  /** 公司联系人电话 */
  companyContactPhone?: string;
  /** 实际办公地址 */
  actualOfficeAddress?: string;
  /** 部门信息 */
  departmentInfo?: string;
  /** 是否上市 */
  isListed?: string;
  /** 是否区外企业 */
  isOutOfDistrict?: string;
  /** 是否境内 */
  isDomestic?: string;
  /** 是否明股实债 */
  isEquityDebt?: string;
  /** 是否并表 */
  isConsolidated?: string;
  /** 经纬度 */
  coordinates?: string;
  /** 企业介绍图一 */
  introImage1?: string;
  /** 企业介绍图二 */
  introImage2?: string;
}

/**
 * 新建企业 - 董监高信息行
 */
export interface DirectorSupervisorRow {
  /** 行唯一标识 */
  id: string;
  /** 董监高类别 */
  category?: string;
  /** 姓名 */
  name?: string;
  /** 职位 */
  position?: string;
  /** 派出公司ID */
  dispatchCompanyId?: string;
  /** 派出公司名称 */
  dispatchCompanyName?: string;
  /** 任免文件：已上传文件 URL 列表（与七牛返回的 `data` 一致，逗号拼接见适配器） */
  appointmentFile?: string[];
  /** 任职开始（对接 batch DTO `eddStartTime`） */
  eddStartTime?: string;
  /** 任职结束（对接 batch DTO `eddEndTime`） */
  eddEndTime?: string;
}

/**
 * 新建企业 - 上级公司选项（用于搜索下拉）
 */
export interface ParentCompanyOption {
  /** 公司ID */
  id: string;
  /** 公司名称 */
  name: string;
  /** 企业管理层级（与后端 `eiManagementLevel` 一致，如「三级」） */
  level: string;
  /** 统一社会信用代码 */
  creditCode?: string;
  /** 公司类型 */
  companyType?: string;
  /** 成立日期 */
  establishDate?: string;
}

/**
 * 新建企业 - 公司体系选项
 */
export interface CompanySystemOption {
  /** 序号 */
  index: number;
  /** 名称 */
  name: string;
  /** 公司体系编码（与后端 companySystem）；未返回时 Tab2 用 index 字符串作为编码 */
  code?: string;
}

/**
 * 新建企业 - 集团主业选项
 */
export interface GroupMainBusinessOption {
  /** 序号 */
  index: number;
  /** 名称 */
  name: string;
  /** 集团主业编码（与后端 groupMainBusiness）；未返回时 Tab2 用 index 字符串作为编码 */
  code?: string;
}

/**
 * 新建企业 - 组织架构节点
 */
export interface OrganizationNode {
  /** 节点ID */
  id: string;
  /** 节点名称 */
  name: string;
  /** 父节点ID */
  parentId?: string;
  /** 节点类型：department=部门, person=人员 */
  type: 'department' | 'person';
  /** 子节点 */
  children?: OrganizationNode[];
  /** 人员信息（当type为person时） */
  personInfo?: {
    /** 姓名 */
    name: string;
    /** 所属路径 */
    orgPath: string;
    /** 头像 */
    avatar?: string;
  };
}

/**
 * 新建企业 - 人员选项（最近联系、组织架构人员等）
 */
export interface PersonOption {
  /** 人员ID */
  id: string;
  /** 姓名 */
  name: string;
  /** 所属组织路径 */
  orgPath: string;
  /** 头像 */
  avatar?: string;
}

/*
 * =============================================================================
 * EnterpriseCreateParams ↔ 后端契约（语义映射说明，便于AI接手维护）
 * =============================================================================
 *
 * 本类型是「新建页聚合模型」：按 Tab/区块拆成多段子对象，与 OpenAPI 的扁平 DTO 不是一一同构。
 * 落库分两段：（1）主表一次 POST；（2）拿到 `enterpriseId` 后再并行三条批量子接口（见下）。
 *
 * --- 主表：POST `/asset/enterprise-profile` · operationId `create_18` · `EnterpriseProfileDTO` ---
 * 适配实现：`adaptEnterpriseCreateToProfileDto`（`adaptEnterpriseCreateToProfileDto.ts`）。
 * 调用：`createEnterpriseApi` / `saveEnterpriseDraftApi`（`index.ts`）。
 *
 * §0 语义映射（聚合字段 → DTO 叶子，等价不算「缺口」）：
 * - `baseInfo.reportPerson` … `reportPerson`；`reportDepartment` …；`reportDate` …；`reportUnit` …
 * - `businessInfo.companyName` → `eiName`；`creditCode` → `eiUnifiedCreditCode`
 * - `businessInfo.businessLevel`（数字档位）→ `eiBusinessLevel`（「二级」…「五级及以下」，`mapNumericBusinessLevelToEi`）
 * - `businessInfo.businessProcedureDate` → `eiApprovalDate`
 * - `businessInfo.holdingType`（全资/控股/参股，或历史长文案）→ `eiShareholdingType`（`mapHoldingTypeLabelToEiShareholding`）
 * - `managementInfo.companyManagementLevel` → `eiManagementLevel`（`mapCompanyManagementLevelStringToEi`）
 * - `managementInfo.remark` → `eiSpecialInstructions`（非「企业管理备注」独立列）
 * - `managementInfo.parentManagementCompanyId`（数字串）→ `parentId`
 * - `managementInfo.transferDepartmentId` → `eiTransferDepartment`（纯数字则转 number；否则原样 string，与契约 `number|string` 兼容）
 * - `managementInfo.managementMethod` → `eiManagementMethod`
 * - Tab1 投资区：`plannedInvestment`…`eiPlannedInvestment`，`actualInvestment`…`eiActualInvestment`，`investmentYear` string → `eiInvestmentYear` int，`annualInvestment`…，`totalDividend`…
 * - Tab2 `detailBusinessInfo`：`companyShortName`→`eiAbbreviation`，`establishDate`→`eiCreateTime`，`legalRepresentative`→`eiLegalPerson`，`registeredCapital`→`eiCapital`，`companyType`→`eiCompanyType`，`industry`→`eiIndustry`，`registeredAddress`→`eiRegisteredAddress`，`formerName`→`eiFormerName`，`mainBusiness`→`eiMainBusiness`，`companyIntroduction`→`eiCompanyProfile`，`industries[]`→`eiIndustryCategory`（「、」拼接），`companySystem`/`companySystemName`，`paidCapital`，`region`；`operatingStartDate`→`eiBusinessTermStartDate`，`operatingEndDate`→`eiBusinessTermEndDate`（date 字符串）；`hasFixedTerm`→`hasFixedTerm`（boolean）
 * - Tab2 `detailManagementInfo`：`companyContact`→`eiLinkman`，`companyContactName`→`eiContactName`，`companyContactPhone`→`eiContactPhone`，`actualOfficeAddress`→`eiAddress`，`departmentInfo`→`departmentInfo`；`groupMainBusiness`/`groupMainBusinessName`；`statePropertyCertNo`；「是否」类 string → 对应 `is*` boolean（`parseOptionalBoolean`）；`coordinates` string → `coordinates` number[]（逗号或 JSON 数组）
 * - `introImage1`/`introImage2`（string 或 string[]）归一成 URL 后逗号拼接 → `fdColImages`
 * - 主表创建不传 `eiStockRight`（不因体系内股东行求和填充；股权以股东子表 batch 为准）
 * - 创建请求体固定带 `disabled: '0'`（OpenAPI `required`）
 *
 * 主表适配器当前未赋值、但契约上存在的 OpenAPI 字段示例（按需再扩展适配器，勿误以为「前端漏字段」即 bug）：
 * `id`，`eiCode`，`eiType`，`eiForms`，`eiBusinessSituation` 等。
 *
 * --- 子资源（主表成功返回 `enterpriseId` 之后）---
 * 编排：`createEnterpriseSubResourcesAfterProfileCreate`（`enterpriseArchiveSubResourcesCreate.ts`），与主表并行 `Promise.all`；**不**传 `shareholderInfoId`（委派董监高）。
 *
 * (1) POST `/asset/enterprise-profile-shareholder-info/batch` · `createBatch_1` · `EnterpriseProfileShareholderInfoDTO[]`
 *     `adaptInternalShareholderToShareholderInfoDto` / `adaptExternalShareholderToShareholderInfoDto`：
 *     - 体系内：`shareholderType: 'interior'`；`shareholderName`←`parentCompanyName`；`capital`←`investmentDecisionAmount`；
 *       `paidCapital`←`paidAmount`；`stockRight`←`shareholdingRatio`；`investmentTime`←`investmentDecisionDate`；
 *       `shareholderCompanyCode`←`parentCompanyCode`；`investmentMethod`；`holdingType`；`investmentValuation`；`paidAmountUnit`
 *     - 体系外：`shareholderType: 'external'`；`shareholderName`←`companyName`；`registeredCapital`←`registeredCapital`（工商登记）；
 *       `registeredCapitalUnit`；其余与实缴/股权等同上
 *
 * (2) POST `/asset/enterprise-info-change/batch` · 企业信息变更 · 与 `EnterpriseShareholderChangeVO` 字段对齐
 *     `adaptCompanyChangeToDto`：`eshDate`←`changeDate`；`changeItem`；`changeType`；`historyLabel`；
 *     `eshBefore`←`beforeContent`；`eshAfter`←`afterContent`
 *
 * (3) POST `/asset/enterprise-profile-delegate-director/batch` · `createBatch_2` · `EnterpriseProfileDelegateDirectorDTO[]`
 *     `adaptDirectorSupervisorToDto`：`eddName`←`name`；`eddDuty`←`position`；`category`；`dispatchCompanyId` string→number；
 *     `dispatchCompanyName`；`appointmentFile`：`string[]`/上传项 → 逗号分隔 URL；`eddStartTime`/`eddEndTime`
 *     （若需对接 `eddLegalPerson` / `shareholderInfoId`，当前适配器未映射，需产品确认后补字段与赋值）
 *
 * 响应：`EnterpriseProfileVO` 定义见本文件 `EnterpriseProfileVO`；可能含后端计算字段（如 `eiRating`、`tagList`），与创建请求体不对称属正常。
 * =============================================================================
 */
/**
 * 新建企业参数（完整提交）
 */
export interface EnterpriseCreateParams {
  /** 基本信息 */
  baseInfo: EnterpriseCreateBaseInfo;
  /** 企业工商信息（Tab1） */
  businessInfo: EnterpriseBusinessInfo;
  /** 体系内股东信息 */
  internalShareholders: InternalShareholderRow[];
  /** 体系外股东信息 */
  externalShareholders: ExternalShareholderRow[];
  /** 企业管理信息（Tab1） */
  managementInfo: EnterpriseManagementInfo;
  /** 公司信息变更表 */
  companyChanges: CompanyChangeRow[];
  /** 企业工商信息详细（Tab2） */
  detailBusinessInfo?: EnterpriseDetailBusinessInfo;
  /** 企业管理信息详细（Tab2） */
  detailManagementInfo?: EnterpriseDetailManagementInfo;
  /** 董监高信息 */
  directorSupervisors?: DirectorSupervisorRow[];
}

/**
 * OpenAPI `EnterpriseProfileDelegateDirectorVO`（树形列表等接口中的董监高子项）
 */
export interface EnterpriseProfileDelegateDirectorVO {
  id?: number;
  enterpriseId?: number;
  shareholderInfoId?: number;
  category?: string;
  dispatchCompanyId?: number;
  dispatchCompanyName?: string;
  appointmentFile?: string;
  eddLegalPerson?: boolean;
  eddName?: string;
  eddDuty?: string;
  eddStartTime?: string;
  eddEndTime?: string;
  /** 禁用：0-未禁用，1-已禁用 */
  disabled?: string;
}

/**
 * 企业档案主表 VO（OpenAPI `EnterpriseProfileVO`）
 * 用于 `POST /asset/enterprise-profile`（operationId: create_18）成功响应 data
 *
 * @see https://asset-management.t.haikevr.com/api/doc.html#/asset-management-service/enterprise-profile/create_18
 */
export interface EnterpriseProfileVO {
  id?: number;
  /** 与 `id` 同义时由后端返回其一 */
  enterpriseId?: number;
  parentId?: number;
  eiName?: string;
  eiAbbreviation?: string;
  eiCompanyProfile?: string;
  eiCode?: string;
  eiCreateTime?: string;
  eiType?: string;
  eiIndustry?: string;
  eiCapital?: number;
  eiLegalPerson?: string;
  eiForms?: string;
  eiEmployeeCount?: string;
  eiCompanyLevel?: string;
  eiManagementLevel?: string;
  eiBusinessLevel?: string;
  /** 所属产业（新建页 `detailBusinessInfo.industries` 经适配器「、」拼接写入） */
  eiIndustryCategory?: string;
  eiMainBusiness?: string;
  eiStockRight?: number;
  eiShareholdingType?: string;
  eiUnifiedCreditCode?: string;
  eiLinkman?: string;
  eiRating?: string;
  eiContactName?: string;
  eiContactPhone?: string;
  eiContactEmail?: string;
  eiContactType?: string;
  /** 部门信息（与创建请求体 `departmentInfo` 对应；Tab2 `detailManagementInfo.departmentInfo`） */
  departmentInfo?: string;
  eiRegisteredAddress?: string;
  eiBusinessScope?: string;
  /** @deprecated 后端已拆分为 `eiBusinessTermStartDate` / `eiBusinessTermEndDate`，新数据以二者为准 */
  eiBusinessTerm?: string;
  eiBusinessTermStartDate?: string;
  eiBusinessTermEndDate?: string;
  eiRegistrationAuthority?: string;
  eiApprovalDate?: string;
  eiCompanyType?: string;
  eiOrganizationCode?: string;
  eiTaxNumber?: string;
  eiAddress?: string;
  eiBankName?: string;
  eiBankAccount?: string;
  fdColImages?: string;
  eiLogo?: string;
  eiBusinessLicense?: string;
  eiRate?: string;
  eiCodeParent?: string;
  eiSpecialInstructions?: string;
  eiLitigationSituation?: string;
  eiAnnualProgress?: string;
  eiBusinessSituation?: string;
  eiQualification?: string;
  eiRiskMatters?: string;
  eiWorkPlan?: string;
  eiWorkPlanList?: string[];
  eiEquityHoldingType?: string;
  eiOperatingStage?: string;
  eiCashFlow?: boolean;
  eiTwoNonTwoCapital?: boolean;
  eiRealEstateEnterprise?: boolean;
  /** 禁用：0-未禁用，1-已禁用 */
  disabled?: string;
  /** 收藏：0-未收藏，1-已收藏（列表树接口等） */
  collected?: number;
  /** 董监高列表（如 `getListTreePage` 树节点 `EnterpriseProfileTreeVO`） */
  enterpriseProfileDelegateDirectorList?: EnterpriseProfileDelegateDirectorVO[];
}

// ============== 详情页相关类型 ==============

/**
 * 最新评级信息
 */
export interface LatestRatingInfo {
  /** 评级层级 */
  level: string;
  /** 评级分数（主表 VO 无此字段时省略） */
  score?: number;
  /** 评级日期（主表 VO 无此字段时省略） */
  date?: string;
}

/**
 * 企业详情完整信息
 */
export interface EnterpriseDetail {
  /** 唯一标识 */
  id: string;
  /** 企业全称 */
  name: string;
  /** 企业简称 */
  shortName: string;
  /** 详情页「企业代码」展示：对接后端 `eiUnifiedCreditCode`（统一社会信用代码） */
  enterpriseCode: string;
  /** 成立时间 */
  establishDate: string;
  /** 企业性质 */
  enterpriseNature: string;
  /** 所属行业 */
  industry: string;
  /** 注册资本（万元） */
  registeredCapital: number;
  /** 资本单位 */
  capitalUnit?: string;
  /** 法人 */
  legalPerson: string;
  /** 经营状态 */
  operatingStatus: string;
  /** 股权比例 */
  shareholdingRatio: number;
  /** 联系人 */
  contactPerson: string;
  /** 最新评级（主表仅 `eiRating` 时仅有 `level`） */
  latestRating?: LatestRatingInfo;
  /** 地址 */
  address: string;
  /** 主营业务 */
  mainBusiness: string;
  /** 是否收藏 */
  isFavorite: boolean;
}

/**
 * OpenAPI `EnterpriseShareholderChangeVO`（企业信息变更记录 · GET /asset/enterprise-info-change · getListPage_27）
 */
export interface EnterpriseShareholderChangeVO {
  id?: number;
  enterpriseId?: number;
  /** 变更日期 */
  eshDate?: string;
  /** 变更前 */
  eshBefore?: string;
  /** 变更后 */
  eshAfter?: string;
  disabled?: string;
  /** 变更项目 */
  changeItem?: string;
  /** 变更类型 */
  changeType?: string;
  /** 变更事项（部分接口字段名） */
  eshType?: string;
  /** 历史标签 */
  historyLabel?: string;
}

/**
 * OpenAPI `IPageEnterpriseShareholderChangeVO`（GET /asset/enterprise-info-change · getListPage_27）
 */
export interface IPageEnterpriseShareholderChangeVO {
  records: EnterpriseShareholderChangeVO[];
  current?: number;
  size?: number;
  total: number;
  pages?: number;
}

/**
 * 股东变更历史记录
 */
export interface ShareholderChangeRecord {
  /** 记录ID */
  id: string;
  /** 变更时间 */
  changeDate: string;
  /** 变更事项 */
  changeType: string;
  /** 变更前 */
  beforeChange: string;
  /** 变更后 */
  afterChange: string;
  /** 是否新增 */
  isAdd?: boolean;
  /** 是否退出 */
  isExit?: boolean;
}

/**
 * 当期经营信息
 */
export interface OperatingInfo {
  /** 季度 */
  quarter: string;
  /** 年份 */
  year: number;
  /** 营业收入（万元） */
  revenue: number;
  /** 营业收入变化率 */
  revenueChange: number;
  /** 净利润（万元） */
  netProfit: number;
  /** 净利润变化率 */
  netProfitChange: number;
  /** 扣非净利润（万元） */
  deductedNetProfit: number;
  /** 扣非净利润变化率 */
  deductedNetProfitChange: number;
  /** 净资产收益率（%） */
  roe: number;
  /** 净资产收益率变化（摊薄后） */
  roeChange: number;
  /** 资产负债率（%） */
  debtRatio: number;
  /** 资产负债率变化 */
  debtRatioChange: number;
  /** 现金余额（万元） */
  cashBalance: number;
  /** 变化率类型描述 */
  changeTypeLabels: {
    revenue: string;
    netProfit: string;
    deductedNetProfit: string;
    roe: string;
    debtRatio: string;
    cashBalance: string;
  };
}

/**
 * 经营趋势数据
 */
export interface OperatingTrend {
  /** 季度列表 */
  quarters: string[];
  /** 营业收入数据 */
  revenue: number[];
  /** 净利润数据 */
  netProfit: number[];
  /** 现金余额数据 */
  cashBalance: number[];
  /** 资产负债率数据 */
  debtRatio: number[];
}

/**
 * 常用指标数据
 */
export interface CommonIndicator {
  /** 指标类型 */
  type: 'netProfitToParent' | 'revenue' | 'netProfit' | 'roe';
  /** 季度列表 */
  quarters: string[];
  /** 数据值 */
  values: number[];
}

/**
 * 历史评级记录
 */
export interface HistoricalRating {
  /** 记录ID */
  id: string;
  /** 评级名称 */
  name: string;
  /** 评级级别 */
  level: string;
  /** 评级分数 */
  score: number;
  /** 评级日期 */
  ratingDate: string;
  /** 评级机构 */
  ratingAgency: string;
  /** 评级机构（简称） */
  organization: string;
}

/**
 * 财务报表记录
 */
export interface FinancialReport {
  /** 记录ID */
  id: string;
  /** 报表名称 */
  name: string;
  /** 上传日期 */
  uploadDate: string;
  /** 上传人 */
  uploader: string;
}

/**
 * OpenAPI：三会事项主表 VO（EnterpriseMeetingVO）
 */
export interface EnterpriseMeetingVO {
  /** 主键 */
  id?: number;
  /** 企业档案主键（enterprise_profile.id） */
  enterpriseId?: number;
  /** 会议主题 */
  emSubject?: string;
  /** 会议时间 */
  emDate?: string;
  /** 会议类型（董事会/监事会/股东会） */
  emType?: string;
  /** 参会人 */
  emPerson?: string;
  /** 关联公司 */
  emCompany?: string;
  /** 会议议题材料 */
  emMeetMaterial?: string;
  /** 会议纪要 */
  emMeetMinutes?: string;
  /** 禁用：0-未禁用，1-已禁用 */
  disabled?: string;
}

/**
 * OpenAPI：三会事项-审议事项子表 VO（EnterpriseMeetingItemVO）
 */
export interface EnterpriseMeetingItemVO {
  /** 主键 */
  id?: number;
  /** 三会事项主表ID */
  parentId?: number;
  /** 企业档案主键（enterprise_profile.id） */
  enterpriseId?: number;
  /** 事项内容 */
  emItemDetail?: string;
  /** 议题材料 */
  emIssueDoc?: string;
  /** 事项名称 */
  emItemName?: string;
  /** 议案决议 */
  emResolution?: string;
  /** 表决结果 */
  emResult?: string;
  /** 提交人 */
  emSubmitter?: string;
  /** 议题材料URL */
  emIssueDocUrl?: string;
  /** 禁用：0-未禁用，1-已禁用 */
  disabled?: string;
}

/**
 * 三会事项
 */
export interface MeetingItem {
  /** 事项ID */
  id: string;
  /** 事项名称（如：第X届第X次董事会） */
  name: string;
  /** 事项时间 */
  meetingDate: string;
  /** 会议类型 */
  meetingType: 'board' | 'supervisory' | 'shareholders';
  /** 议题列表标题 */
  topics: string[];
}

/**
 * 审议事项
 */
export interface ReviewItem {
  /** 事项ID */
  id: string;
  /** 事项序号 */
  index: number;
  /** 事项名称 */
  name: string;
  /** 状态（已通过/未通过） */
  status: 'passed' | 'rejected';
  /** 提交人 */
  submitter: string;
  /** 事项内容 */
  content: string;
  /** 同意人数 */
  agreeCount: number;
  /** 反对人数 */
  rejectCount: number;
}

/**
 * 三会事项详情
 */
export interface MeetingDetail {
  /** 事项ID */
  id: string;
  /** 事项名称 */
  name: string;
  /** 事项时间 */
  meetingDate: string;
  /** 会议类型 */
  meetingType: 'board' | 'supervisory' | 'shareholders';
  /** 参会人列表 */
  attendees: string[];
  /** 审议事项列表 */
  reviewItems: ReviewItem[];
}

/**
 * 文档分类
 */
export interface DocumentCategory {
  /** 分类ID */
  id: string;
  /** 分类名称 */
  name: string;
  /** 文件数量 */
  count?: number;
  /** 子分类 */
  children?: DocumentCategory[];
}

/**
 * 文档项
 */
export interface DocumentItem {
  /** 文档ID */
  id: string;
  /** 文档名称 */
  name: string;
  /** 文件类型（pdf, doc, docx, xls, xlsx, ppt, pptx, txt, jpg, png, mp4, mp3 等） */
  fileType: string;
  /** 文件大小（字节） */
  size: number;
  /** 修改时间 */
  modifyTime: string;
  /** 文件URL */
  url: string;
  /** 分类ID */
  categoryId: string;
}

/**
 * 季度选项
 */
export interface QuarterOption {
  label: string;
  value: string;
  year: number;
  quarter: number;
}

/**
 * 年限选项（对齐 OpenAPI `OptionItemVO`：三会事项年份等）
 */
export interface YearOption {
  label: string;
  value: string;
}
