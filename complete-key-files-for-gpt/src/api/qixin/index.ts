/**
 * 启信宝 API 接口
 */
import { defHttp } from '@/utils/http/axios';
import type { QixinResponse, QixinEnterpriseIntegratedDTO } from './model';

enum Api {
  /** 企业信息聚合（工商+简介+坐标+变更） */
  GetIntegratedInfo = '/api/asset/qixin/enterprise/integrated',
}

/**
 * @description: 获取企业聚合信息（工商+简介+坐标+变更）
 * @param keyword 企业全称/注册号/统一社会信用代码
 */
export function getQixinIntegratedInfoApi(keyword: string) {
  return defHttp.get<QixinResponse<QixinEnterpriseIntegratedDTO>>({
    url: Api.GetIntegratedInfo,
    params: { keyword },
  });
}
