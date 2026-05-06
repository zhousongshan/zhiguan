/**
 * 主表创建后的子资源批量接口（OpenAPI）
 * - createBatch_1 · POST /asset/enterprise-profile-shareholder-info/batch · `EnterpriseProfileShareholderInfoDTO[]`
 * - createBatch · POST /asset/enterprise-info-change/batch · 企业信息变更记录
 * - createBatch_2 · POST /asset/enterprise-profile-delegate-director/batch · `EnterpriseProfileDelegateDirectorDTO[]`
 */
import { defHttp } from '@/utils/http/axios';
import type { EnterpriseCreateParams } from './model';
import {
  adaptCompanyChangeToDto,
  adaptDirectorSupervisorToDto,
  adaptExternalShareholderToShareholderInfoDto,
  adaptInternalShareholderToShareholderInfoDto,
} from './adapters/adaptEnterpriseCreateSubResources';

enum Api {
  /** POST /asset/enterprise-profile-shareholder-info/batch · createBatch_1 */
  BatchShareholderInfo = '/api/asset/enterprise-profile-shareholder-info/batch',
  /** POST /asset/enterprise-info-change/batch · createBatch（企业信息变更） */
  BatchEnterpriseInfoChange = '/api/asset/enterprise-info-change/batch',
  /** POST /asset/enterprise-profile-delegate-director/batch · createBatch_2 */
  BatchDelegateDirector = '/api/asset/enterprise-profile-delegate-director/batch',
}

export type EnterpriseSubResourceCreateVO = { id?: number; enterpriseId?: number };

/** 数组体 JSON 必须走 `data`，避免 axios 前置层把 `params` 当空对象处理 */
export const batchCreateEnterpriseProfileShareholderInfoApi = (body: Record<string, unknown>[]) => {
  return defHttp.post<EnterpriseSubResourceCreateVO[]>({
    url: Api.BatchShareholderInfo,
    data: body,
  });
};

export const batchCreateEnterpriseInfoChangeApi = (body: Record<string, unknown>[]) => {
  return defHttp.post<EnterpriseSubResourceCreateVO[]>({
    url: Api.BatchEnterpriseInfoChange,
    data: body,
  });
};

export const batchCreateEnterpriseProfileDelegateDirectorApi = (
  body: Record<string, unknown>[],
) => {
  return defHttp.post<EnterpriseSubResourceCreateVO[]>({
    url: Api.BatchDelegateDirector,
    data: body,
  });
};

/**
 * 主表已成功落库后：并行发起三条批量（股东信息 / 企业信息变更 / 委派董监高），仅依赖 `enterpriseId`。
 * 委派董监高不带 shareholderInfoId。若后端要求「必须先落股东再落变更/董监高」，需改为串行。
 */
export async function createEnterpriseSubResourcesAfterProfileCreate(
  enterpriseId: number,
  params: EnterpriseCreateParams,
): Promise<void> {
  const internal = params.internalShareholders ?? [];
  const external = params.externalShareholders ?? [];
  const companyChanges = params.companyChanges ?? [];
  const directors = params.directorSupervisors ?? [];

  const shareholderBody: Record<string, unknown>[] = [];
  for (const row of internal) {
    shareholderBody.push(
      adaptInternalShareholderToShareholderInfoDto(row, enterpriseId) as Record<string, unknown>,
    );
  }
  for (const row of external) {
    shareholderBody.push(
      adaptExternalShareholderToShareholderInfoDto(row, enterpriseId) as Record<string, unknown>,
    );
  }

  const changeBody = companyChanges.map(
    (row) => adaptCompanyChangeToDto(row, enterpriseId) as Record<string, unknown>,
  );
  const directorBody = directors.map(
    (row) => adaptDirectorSupervisorToDto(row, enterpriseId) as Record<string, unknown>,
  );

  const tasks: Promise<EnterpriseSubResourceCreateVO[]>[] = [];
  if (shareholderBody.length > 0) {
    tasks.push(batchCreateEnterpriseProfileShareholderInfoApi(shareholderBody));
  }
  if (changeBody.length > 0) {
    tasks.push(batchCreateEnterpriseInfoChangeApi(changeBody));
  }
  if (directorBody.length > 0) {
    tasks.push(batchCreateEnterpriseProfileDelegateDirectorApi(directorBody));
  }
  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}
