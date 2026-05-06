/**
 * 模块：主表详情 VO → 详情页页头/基本信息领域模型 `EnterpriseDetail`。
 */
import { mapEiFormsToDetailOperatingLabel, mapEiRatingToDetailLabel } from './common';
import type { EnterpriseDetail, EnterpriseProfileVO, LatestRatingInfo } from '../model';

function mapVoToIsFavorite(vo: EnterpriseProfileVO): boolean {
  if (vo.collected !== undefined && vo.collected !== null) {
    return vo.collected === 1;
  }
  return Boolean((vo as EnterpriseProfileVO & { isFavorite?: boolean }).isFavorite);
}

function formatContactPerson(vo: EnterpriseProfileVO): string {
  const name = vo.eiContactName?.trim() ?? '';
  const link = vo.eiLinkman?.trim() ?? '';
  const phone = vo.eiContactPhone?.trim() ?? '';
  let left = '';
  if (name && link) {
    left = `${name}（${link}）`;
  } else {
    left = name || link;
  }
  return [left, phone].filter(Boolean).join(' ').trim();
}

function mapLatestRating(vo: EnterpriseProfileVO): LatestRatingInfo | undefined {
  const level = mapEiRatingToDetailLabel(vo.eiRating);
  if (!level) return undefined;
  return { level };
}

/**
 * 【映射】`EnterpriseProfileVO` → `EnterpriseDetail`
 *
 * **输入 `vo`（主要字段）**
 * `enterpriseId`/`id`、`eiName` 企业全称、`eiAbbreviation` 简称、`eiUnifiedCreditCode` 统一社会信用代码、
 * `eiCreateTime` 成立时间、`eiType` 企业性质、`eiIndustry` 行业、`eiCapital` 注册资本、`eiLegalPerson` 法人、
 * `eiForms` 经营状态、`eiStockRight` 股权比例、`eiRating` 评级、`eiContactName`/`eiLinkman`/`eiContactPhone` 联系人、
 * `eiAddress`/`eiRegisteredAddress` 地址、`eiMainBusiness` 主营业务、`collected`/`isFavorite` 收藏。
 *
 * **输出 `EnterpriseDetail`**
 * `id`、`name`、`shortName`、`enterpriseCode`、`establishDate`、`enterpriseNature`、`industry`、`registeredCapital`、
 * `legalPerson`、`operatingStatus`（经 `eiForms` 转展示文案）、`shareholdingRatio`、`contactPerson`（姓名/对接人/电话拼接）、
 * `latestRating`、`address`、`mainBusiness`、`isFavorite`。
 */
export function adaptEnterpriseProfileVoToDetail(vo: EnterpriseProfileVO): EnterpriseDetail {
  const idRaw = vo.enterpriseId ?? vo.id;
  const id = idRaw != null ? String(idRaw) : '';

  return {
    id,
    name: vo.eiName ?? '',
    shortName: vo.eiAbbreviation ?? '',
    enterpriseCode: vo.eiUnifiedCreditCode ?? '',
    establishDate: vo.eiCreateTime ?? '',
    enterpriseNature: vo.eiType ?? '',
    industry: vo.eiIndustry ?? '',
    registeredCapital: vo.eiCapital ?? 0,
    legalPerson: vo.eiLegalPerson ?? '',
    operatingStatus: mapEiFormsToDetailOperatingLabel(vo.eiForms),
    shareholdingRatio: vo.eiStockRight ?? 0,
    contactPerson: formatContactPerson(vo),
    latestRating: mapLatestRating(vo),
    address: vo.eiAddress?.trim() || vo.eiRegisteredAddress?.trim() || '',
    mainBusiness: vo.eiMainBusiness ?? '',
    isFavorite: mapVoToIsFavorite(vo),
  };
}
