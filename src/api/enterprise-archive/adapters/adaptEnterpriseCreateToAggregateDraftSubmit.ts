/**
 * 新建企业 → OpenAPI `EnterpriseAggregateDraftSubmitDTO`（POST `/asset/enterprise-profile/aggregate`）。
 * 子表在主表创建前无 `enterpriseId`，由后端在聚合事务中落主键后关联；此处不传 `enterpriseId`。
 */
import { adaptEnterpriseCreateToProfileDto } from './adaptEnterpriseCreateToProfileDto';
import {
  adaptCompanyChangeToDto,
  adaptDirectorSupervisorToDto,
  adaptExternalShareholderToShareholderInfoDto,
  adaptInternalShareholderToShareholderInfoDto,
} from './adaptEnterpriseCreateSubResources';
import type { EnterpriseCreateParams } from '../model';

function stripEnterpriseId(row: Record<string, unknown>): Record<string, unknown> {
  const { enterpriseId: _id, ...rest } = row;
  return rest;
}

export type EnterpriseAggregateDraftSubmitBody = {
  profileDraft: Record<string, string | number | boolean | number[]>;
  relatedDraft: {
    shareholderInfoList?: Record<string, unknown>[];
    shareholderChangeList?: Record<string, unknown>[];
    delegateDirectorList?: Record<string, unknown>[];
  };
};

/**
 * 【映射】`EnterpriseCreateParams` → 聚合创建请求体（主表草稿 + 关联草稿）
 */
export function adaptEnterpriseCreateToAggregateDraftSubmitDto(
  params: EnterpriseCreateParams,
): EnterpriseAggregateDraftSubmitBody {
  const profileDraft = adaptEnterpriseCreateToProfileDto(params);

  const internal = params.internalShareholders ?? [];
  const external = params.externalShareholders ?? [];
  const companyChanges = params.companyChanges ?? [];
  const directors = params.directorSupervisors ?? [];

  const shareholderInfoList: Record<string, unknown>[] = [];
  for (const row of internal) {
    shareholderInfoList.push(
      stripEnterpriseId(
        adaptInternalShareholderToShareholderInfoDto(row, 0) as Record<string, unknown>,
      ),
    );
  }
  for (const row of external) {
    shareholderInfoList.push(
      stripEnterpriseId(
        adaptExternalShareholderToShareholderInfoDto(row, 0) as Record<string, unknown>,
      ),
    );
  }

  const shareholderChangeList = companyChanges.map((row) =>
    stripEnterpriseId(adaptCompanyChangeToDto(row, 0) as Record<string, unknown>),
  );

  const delegateDirectorList = directors.map((row) =>
    stripEnterpriseId(adaptDirectorSupervisorToDto(row, 0) as Record<string, unknown>),
  );

  const relatedDraft: EnterpriseAggregateDraftSubmitBody['relatedDraft'] = {};
  if (shareholderInfoList.length > 0) {
    relatedDraft.shareholderInfoList = shareholderInfoList;
  }
  if (shareholderChangeList.length > 0) {
    relatedDraft.shareholderChangeList = shareholderChangeList;
  }
  if (delegateDirectorList.length > 0) {
    relatedDraft.delegateDirectorList = delegateDirectorList;
  }

  return {
    profileDraft,
    relatedDraft,
  };
}
