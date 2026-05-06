/**
 * 启信宝 API 相关类型定义
 */

/** 启信宝通用响应包装 */
export interface QixinResponse<T> {
  data: T;
  sign: string;
  status: string;
  message: string;
}

/** 联系方式 */
export interface QixinContactDTO {
  address?: string;
  telephone?: string;
  email?: string;
}

/** 主要人员信息 */
export interface QixinEmployeeDTO {
  job_title?: string;
  name?: string;
}

/** 行业代码 */
export interface QixinIndustryCodeDTO {
  indu_code_l1?: string;
  indu_l1?: string;
  indu_code_l2?: string;
  indu_l2?: string;
  indu_code_l3?: string;
  indu_l3?: string;
  indu_code_l4?: string;
  indu_l4?: string;
}

/** 聚合变更记录项 */
export interface QixinIntegratedChangeRecordDTO {
  change_type?: string;
  change_item?: string;
  change_date?: string;
  before_content?: string;
  after_content?: string;
  tag?: string;
}

/** 股东信息 */
export interface QixinPartnerDTO {
  name?: string;
  stock_type?: string;
  identify_type?: string;
  stock_percent?: string;
  identify_no?: string;
  total_real_capi?: string;
  total_should_capi?: string;
}

/** 分类后的股东信息（已区分体系内/外） */
export interface QixinClassifiedPartnerDTO {
  name?: string;
  stock_type?: string;
  identify_type?: string;
  stock_percent?: string;
  identify_no?: string;
  total_real_capi?: string;
  total_should_capi?: string;
  /** 股东归属：INTERNAL-内部，EXTERNAL-外部 */
  holder_scope?: string;
  /** 命中依据 */
  match_basis?: string;
}

/** 启信宝企业聚合信息 */
export interface QixinEnterpriseIntegratedDTO {
  status?: string;
  actual_capi?: string;
  org_no?: string;
  term_end?: string;
  scope?: string;
  partners?: QixinPartnerDTO[];
  credit_no?: string;
  start_date?: string;
  domains?: string[];
  district_code?: string;
  quoted_type?: number[];
  city?: string;
  regist_capi?: string;
  reg_no?: string;
  belong_org?: string;
  address?: string;
  name?: string;
  format_name?: string;
  employees?: QixinEmployeeDTO[];
  oper_name?: string;
  econ_kind_code?: string;
  id?: string;
  end_date?: string;
  province?: string;
  econ_kind?: string;
  new_status?: string;
  is_quoted?: string;
  contact?: QixinContactDTO;
  term_start?: string;
  history_names?: string[];
  industry_code?: QixinIndustryCodeDTO;
  colleagues_num?: string;
  is_history?: string;
  check_date?: string;
  district_name?: string;
  brief?: string;
  longitude?: number;
  latitude?: number;
  coordinate_type?: number;
  change_total?: number;
  change_records?: QixinIntegratedChangeRecordDTO[];
  /** 内部股东（体系内） */
  internal_shareholders?: QixinClassifiedPartnerDTO[];
  /** 外部股东（体系外） */
  external_shareholders?: QixinClassifiedPartnerDTO[];
}
