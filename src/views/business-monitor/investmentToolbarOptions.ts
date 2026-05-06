/**
 * 经营监测首屏 —「投资企业经营概况」下拉选项（纯前端占位，与 vite mock 解耦）
 * 不含「不限」项：默认不选，占位文案「请选择」，清空后表示不限制
 */

export type InvestmentToolbarOption = { label: string; value: string };

/** 企业管理层级（与列表「最新评级」体系一致） */
export const investmentToolbarManagementLevelOptions: InvestmentToolbarOption[] = [
  { label: '优秀级', value: '优秀级' },
  { label: '安全级', value: '安全级' },
  { label: '发展级', value: '发展级' },
  { label: '关注级', value: '关注级' },
  { label: '风险级', value: '风险级' },
  { label: '响应级', value: '响应级' },
];

/** 企业类别 */
export const investmentToolbarEnterpriseCategoryOptions: InvestmentToolbarOption[] = [
  { label: '全资', value: '全资' },
  { label: '控股', value: '控股' },
  { label: '参股', value: '参股' },
];

/** 所属行业（与 mock getList 行业筛选一致） */
export const investmentToolbarIndustryOptions: InvestmentToolbarOption[] = [
  { label: '制造业', value: '制造业' },
  { label: '科技服务业', value: '科技服务业' },
  { label: '金融业', value: '金融业' },
  { label: '房地产业', value: '房地产业' },
  { label: '批发和零售业', value: '批发和零售业' },
  { label: '建筑业', value: '建筑业' },
  { label: '交通运输业', value: '交通运输业' },
  { label: '信息技术服务业', value: '信息技术服务业' },
];
