/**
 * 评分详情 Tabs：项目情况表单（与 Editable 评分表共用）
 */
export interface RatingTaskSituationFormModel {
  establishDate: string;
  companyIntro: string;
  companyType: string | undefined;
  industry: string | undefined;
  annualProgress: string;
  operatingCondition: string;
  specialNote: string;
  litigationInfo: string;
}
