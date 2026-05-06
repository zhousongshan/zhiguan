import { MockMethod } from 'vite-plugin-mock';
import {
  mapBusinessLevelToEi,
  mapManagementLevelToEi,
  OPERATING_OPTION_VALUE_TO_EI,
  RATING_OPTION_VALUE_TO_EI,
  SHAREHOLDING_TYPE_TO_EI,
} from '@/api/enterprise-archive/adapters/common';
import type { BusinessLevel, ManagementLevel, ShareholdingType } from '@/api/enterprise-archive/model';
import { resultSuccess } from '../_util';

/**
 * 企业档案库模拟数据
 * 数据来源：广州三叶电机有限公司、科城爱高智慧能源科技（广州）有限公司
 */

// 企业数据（真实数据）
const enterpriseData = [
  {
    id: '1',
    name: '广州三叶电机有限公司',
    shortName: '三叶公司',
    enterpriseCode: '71810533-8',
    registeredCapital: 3800,
    capitalUnit: '万美元',
    shareholdingRatio: 7.33,
    status: 'normal',
    mainBusiness:
      '汽车用车窗电机、前后雨刮电机、小型电机、前后雨刮总成、玻璃清洗器系统及喇叭等电装品和相关零部件（国家限制产品除外），销售本公司产品及提供售后服务。',
    isFavorite: true,
    shareholdingType: 'participating',
    managementLevel: '3',
    businessLevel: '3',
    ratingLevel: 'safe',
    operatingStatus: 'limited-mature',
    executives: [
      {
        role: 'chairman',
        name: 'KANOMATA HIROAKI（鹿股裕明）',
        isLegalPerson: true,
        isOurs: false,
      },
      { role: 'viceChairman', name: '陈泳佚', isLegalPerson: false, isOurs: false },
      { role: 'director', name: '蔡明山', isLegalPerson: false, isOurs: true },
      { role: 'director', name: 'KO ISEI（顾伟成）', isLegalPerson: false, isOurs: false },
      { role: 'director', name: 'MIZUNO SATOSHI（水野聪）', isLegalPerson: false, isOurs: false },
      {
        role: 'director',
        name: 'SAKUMA YOSHIYUKI（佐久间善幸）',
        isLegalPerson: false,
        isOurs: false,
      },
      { role: 'director', name: '许华正', isLegalPerson: false, isOurs: false },
      { role: 'director', name: 'IWANAGA TAKESHI（岩永健）', isLegalPerson: false, isOurs: false },
      { role: 'director', name: 'KOMIYA HIDEAKI（小宫英彰）', isLegalPerson: false, isOurs: false },
      { role: 'supervisor', name: '武信幸（TAKE NOBUYUKI）', isLegalPerson: false, isOurs: false },
      { role: 'supervisor', name: '冷冰', isLegalPerson: false, isOurs: false },
      { role: 'supervisor', name: '陈小玲', isLegalPerson: false, isOurs: false },
      { role: 'supervisor', name: '刘江哲', isLegalPerson: false, isOurs: true },
      { role: 'supervisor', name: '冒徽', isLegalPerson: false, isOurs: true },
      { role: 'executive', name: 'KO ISEI（顾伟成）', isLegalPerson: false, isOurs: false },
    ],
  },
  {
    id: '2',
    name: '科城爱高智慧能源科技（广州）有限公司',
    shortName: '科城爱高公司',
    enterpriseCode: 'MA5CLGAQ-1',
    registeredCapital: 800,
    capitalUnit: '万元',
    shareholdingRatio: 25.0,
    status: 'normal',
    mainBusiness:
      '科城爱高智慧能源科技（广州）有限公司是一家以暖通空调通风设备销售、医药工业厂房净化空调深化设计施工、机电安装、节能改造、暖通电力运维、空调维护保养服务及中央空调系统能效审计、能效咨询、高效机房能源管理等业务为一体的建筑机电综合服务高新技术企业，致力于为客户提供建筑暖通空调通风系统整体解决方案。',
    isFavorite: false,
    shareholdingType: 'participating',
    managementLevel: '3',
    businessLevel: '3',
    ratingLevel: 'development',
    operatingStatus: 'limited-development',
    executives: [
      { role: 'director', name: '朱新华', isLegalPerson: true, isOurs: false },
      { role: 'supervisor', name: '刘江哲', isLegalPerson: false, isOurs: true },
      { role: 'supervisor', name: '冒徽', isLegalPerson: false, isOurs: true },
      { role: 'supervisor', name: '陈小玲', isLegalPerson: false, isOurs: false },
      { role: 'executive', name: '黎燕珊', isLegalPerson: false, isOurs: true },
      { role: 'executive', name: '蔡明山', isLegalPerson: false, isOurs: true },
      { role: 'executive', name: '朱新华', isLegalPerson: true, isOurs: false },
    ],
  },
];

// 筛选树形数据
function filterTree(data: any[], predicate: (item: any) => boolean): any[] {
  const result: any[] = [];

  data.forEach((item) => {
    const children = item.children ? filterTree(item.children, predicate) : undefined;
    if (predicate(item) || (children && children.length > 0)) {
      result.push({
        ...item,
        ...(children ? { children } : {}),
      });
    }
  });

  return result;
}

// 排序树形数据（order：asc 从小到大，desc 从大到小）
function sortTree(data: any[], sortField: string, order: 'asc' | 'desc'): any[] {
  const sorted = [...data].sort((a, b) => {
    const valueA = a[sortField];
    const valueB = b[sortField];
    if (order === 'asc') {
      return valueA > valueB ? 1 : -1;
    }
    return valueA < valueB ? 1 : -1;
  });

  return sorted.map((item) => ({
    ...item,
    children: item.children ? sortTree(item.children, sortField, order) : [],
  }));
}

// 评分评价层级选项
const ratingLevelOptions = [
  { label: '响应级', value: 'response' },
  { label: '风险级', value: 'risk' },
  { label: '关注级', value: 'attention' },
  { label: '发展级', value: 'development' },
  { label: '安全级', value: 'safe' },
  { label: '优秀级', value: 'excellent' },
];

// 企业经营状态选项
const operatingStatusOptions = [
  { label: '初创期', value: 'limited-startup', group: '有限公司' },
  { label: '发展期', value: 'limited-development', group: '有限公司' },
  { label: '成熟期', value: 'limited-mature', group: '有限公司' },
  { label: '经营末期', value: 'limited-end', group: '有限公司' },
  { label: '投资期', value: 'partnership-investment', group: '有限合伙' },
  { label: '退出期', value: 'partnership-exit', group: '有限合伙' },
  { label: '正常存续', value: 'unrated-normal', group: '不评级企业' },
  { label: '类风险', value: 'unrated-risk', group: '不评级企业' },
];

// 存储收藏状态
const favoriteMap = new Map<string, boolean>();

// 初始化收藏状态
function initFavoriteMap(data: any[]) {
  data.forEach((item) => {
    favoriteMap.set(item.id, item.isFavorite);
    if (item.children && item.children.length > 0) {
      initFavoriteMap(item.children);
    }
  });
}
initFavoriteMap(enterpriseData);

// 更新数据中的收藏状态
function updateFavoriteInData(data: any[]): any[] {
  return data.map((item) => ({
    ...item,
    isFavorite: favoriteMap.get(item.id) ?? item.isFavorite,
    ...(item.children ? { children: updateFavoriteInData(item.children) } : {}),
  }));
}

function enterpriseItemToProfileVoMock(item: any): any {
  const st = SHAREHOLDING_TYPE_TO_EI[item.shareholdingType as ShareholdingType];
  return {
    id: Number.parseInt(String(item.id), 10) || 0,
    eiName: item.name,
    eiAbbreviation: item.shortName,
    eiCode: item.enterpriseCode,
    eiCapital: item.registeredCapital,
    eiStockRight: item.shareholdingRatio,
    eiMainBusiness: item.mainBusiness,
    eiShareholdingType: st,
    eiManagementLevel: mapManagementLevelToEi(item.managementLevel as ManagementLevel),
    eiBusinessLevel: mapBusinessLevelToEi(item.businessLevel as BusinessLevel),
    eiRating: item.ratingLevel ? RATING_OPTION_VALUE_TO_EI[item.ratingLevel] : undefined,
    eiForms: item.operatingStatus ? OPERATING_OPTION_VALUE_TO_EI[item.operatingStatus] : undefined,
    disabled: item.status === 'cancelled' ? '1' : '0',
    eiLegalPerson: (item.executives || []).find((e: any) => e.isLegalPerson)?.name,
    isFavorite: item.isFavorite,
    children: item.children?.length
      ? item.children.map((c: any) => enterpriseItemToProfileVoMock(c))
      : undefined,
  };
}

/** 列表 mock：筛选分页后返回 OpenAPI VO 形树（供前端适配器还原为 EnterpriseItem） */
function buildEnterpriseArchiveListMock(query: Record<string, any>) {
  const {
    page,
    current,
    size = 10,
    keyword,
    shareholdingType,
    managementLevel,
    businessLevel,
    ratingLevel,
    operatingStatus,
    eiShareholdingType,
    eiManagementLevel,
    eiBusinessLevel,
    eiRating,
    eiForms,
    eiCapitalOrder,
    eiStockRightOrder,
    statusFilter,
  } = query;

  const pageNum = Number(current ?? page ?? 1);
  const pageSize = Number(size);

  let data = updateFavoriteInData(enterpriseData);

  if (keyword) {
    const keywordLower = String(keyword).toLowerCase();
    data = filterTree(data, (item) => {
      const searchFields = [
        item.name,
        item.shortName,
        item.enterpriseCode,
        ...(item.executives || []).map((e: any) => e.name),
        SHAREHOLDING_TYPE_TO_EI[item.shareholdingType as ShareholdingType] || '',
      ];
      return searchFields.some((field) => field && String(field).toLowerCase().includes(keywordLower));
    });
  }

  if (eiShareholdingType) {
    data = filterTree(
      data,
      (item) => SHAREHOLDING_TYPE_TO_EI[item.shareholdingType as ShareholdingType] === eiShareholdingType,
    );
  } else if (shareholdingType) {
    data = filterTree(data, (item) => item.shareholdingType === shareholdingType);
  }

  if (eiManagementLevel) {
    data = filterTree(
      data,
      (item) => mapManagementLevelToEi(item.managementLevel as ManagementLevel) === eiManagementLevel,
    );
  } else if (managementLevel) {
    data = filterTree(data, (item) => item.managementLevel === managementLevel);
  }

  if (eiBusinessLevel) {
    data = filterTree(
      data,
      (item) => mapBusinessLevelToEi(item.businessLevel as BusinessLevel) === eiBusinessLevel,
    );
  } else if (businessLevel) {
    data = filterTree(data, (item) => item.businessLevel === businessLevel);
  }

  if (eiRating) {
    data = filterTree(data, (item) => RATING_OPTION_VALUE_TO_EI[item.ratingLevel] === eiRating);
  } else if (ratingLevel) {
    data = filterTree(data, (item) => item.ratingLevel === ratingLevel);
  }

  if (eiForms) {
    data = filterTree(
      data,
      (item) => OPERATING_OPTION_VALUE_TO_EI[item.operatingStatus] === eiForms,
    );
  } else if (operatingStatus) {
    data = filterTree(data, (item) => item.operatingStatus === operatingStatus);
  }

  if (statusFilter) {
    const filters = Array.isArray(statusFilter) ? statusFilter : [statusFilter];
    if (filters.length > 0) {
      data = filterTree(data, (item) => filters.includes(item.status));
    }
  }

  if (eiCapitalOrder === 'asc' || eiCapitalOrder === 'desc') {
    data = sortTree(data, 'registeredCapital', eiCapitalOrder);
  } else if (eiStockRightOrder === 'asc' || eiStockRightOrder === 'desc') {
    data = sortTree(data, 'shareholdingRatio', eiStockRightOrder);
  }

  const total = data.length;
  const startIndex = (pageNum - 1) * pageSize;
  const pagedData = data.slice(startIndex, startIndex + pageSize);
  const records = pagedData.map((item) => enterpriseItemToProfileVoMock(item));

  return {
    records,
    total,
    current: pageNum,
    size: pageSize,
  };
}

export default [
  // 获取企业档案列表（旧路径，与树形分页返回结构一致：VO + records/total）
  {
    url: '/api/enterprise-archive/getList',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      return resultSuccess(buildEnterpriseArchiveListMock(query));
    },
  },

  // // OpenAPI：企业档案列表树形分页（真实接口同名）
  // {
  //   url: '/api/asset/enterprise-profile/getListTreePage',
  //   timeout: 300,
  //   method: 'get',
  //   response: ({ query }) => {
  //     return resultSuccess(buildEnterpriseArchiveListMock(query));
  //   },
  // },

  // // 添加收藏（与 OpenAPI user-collection/addCollection 对齐）
  // {
  //   url: '/api/asset/user-collection/addCollection',
  //   timeout: 100,
  //   method: 'post',
  //   response: ({ body }) => {
  //     const assetId = body?.assetId;
  //     const id = assetId != null ? String(assetId) : '';
  //     if (id) {
  //       favoriteMap.set(id, true);
  //     }
  //     return resultSuccess({});
  //   },
  // },

  // // 移除收藏
  // {
  //   url: '/api/asset/user-collection/removeCollection',
  //   timeout: 100,
  //   method: 'delete',
  //   response: ({ body }) => {
  //     const assetId = body?.assetId;
  //     const id = assetId != null ? String(assetId) : '';
  //     if (id) {
  //       favoriteMap.set(id, false);
  //     }
  //     return resultSuccess(true);
  //   },
  // },

  // 获取评分评价层级选项
  {
    url: '/api/enterprise-archive/getRatingLevelOptions',
    timeout: 100,
    method: 'get',
    response: () => {
      return resultSuccess(ratingLevelOptions);
    },
  },

  // 获取企业经营状态选项
  {
    url: '/api/enterprise-archive/getOperatingStatusOptions',
    timeout: 100,
    method: 'get',
    response: () => {
      return resultSuccess(operatingStatusOptions);
    },
  },

  // 获取企业性质选项
  {
    url: '/api/enterprise-archive/getEnterpriseNatureOptions',
    timeout: 100,
    method: 'get',
    response: () => {
      return resultSuccess([
        { label: '有限责任公司', value: 'limited_liability' },
        { label: '股份有限公司', value: 'joint_stock' },
        { label: '国有企业', value: 'state_owned' },
        { label: '私营企业', value: 'private' },
        { label: '外资企业', value: 'foreign' },
        { label: '合资企业', value: 'joint_venture' },
        { label: '合伙企业', value: 'partnership' },
        { label: '其他', value: 'other' },
      ]);
    },
  },

  // 保存企业档案草稿
  {
    url: '/api/enterprise-archive/saveDraft',
    timeout: 500,
    method: 'post',
    response: () => {
      /* TODO: 实现真正的保存草稿逻辑 */
      return resultSuccess({ id: 'draft-' + Date.now() });
    },
  },

  // ============== 详情页接口 ==============

  // 获取企业详情（OpenAPI: GET /asset/enterprise-profile/{id}，响应 EnterpriseProfileVO）
  // {
  //   url: '/api/asset/enterprise-profile/:id',
  //   timeout: 300,
  //   method: 'get',
  //   response: ({ query }) => {
  //     const id = String(query.id ?? '');

  //     const voMap: Record<string, Record<string, unknown>> = {
  //       '1': {
  //         enterpriseId: 1,
  //         eiName: '广州三叶电机有限公司',
  //         eiAbbreviation: '三叶公司',
  //         eiCode: '71810533-8',
  //         eiCreateTime: '1999-11-02',
  //         eiType: '有限责任公司（外商投资、非独资）',
  //         eiIndustry: '汽车零部件及配件制造',
  //         eiCapital: 3800,
  //         eiLegalPerson: 'KANOMATA HIROAKI（鹿股裕明）',
  //         eiForms: 'UNRATED_NORMAL',
  //         eiStockRight: 7.33,
  //         eiContactName: '杜静',
  //         eiLinkman: '董秘',
  //         eiContactPhone: '15017587668',
  //         eiAddress: '广州经济技术开发区东区联广路263号',
  //         eiMainBusiness:
  //           '汽车用车窗电机、前后雨刮电机、小型电机、前后雨刮总成、玻璃清洗器系统及喇叭等电装品和相关零部件（国家限制产品除外），销售本公司产品及提供售后服务。',
  //         collected: 1,
  //       },
  //       '2': {
  //         enterpriseId: 2,
  //         eiName: '科城爱高智慧能源科技（广州）有限公司',
  //         eiAbbreviation: '科城爱高公司',
  //         eiCode: 'MA5CLGAQ-1',
  //         eiCreateTime: '2019-01-24',
  //         eiType: '其他有限责任公司',
  //         eiIndustry: '管道和设备安装',
  //         eiCapital: 800,
  //         eiLegalPerson: '朱新华',
  //         eiForms: 'UNRATED_NORMAL',
  //         eiStockRight: 25.0,
  //         eiContactName: '陈小玲',
  //         eiContactPhone: '13711427415',
  //         eiAddress: '广州市黄埔区科学大道111号主楼301-1房主楼301-2房',
  //         eiMainBusiness:
  //           '科城爱高智慧能源科技（广州）有限公司是一家以暖通空调通风设备销售、医药工业厂房净化空调深化设计施工、机电安装、节能改造、暖通电力运维、空调维护保养服务及中央空调系统能效审计、能效咨询、高效机房能源管理等业务为一体的建筑机电综合服务高新技术企业，致力于为客户提供建筑暖通空调通风系统整体解决方案。',
  //         collected: 0,
  //       },
  //     };

  //     return resultSuccess(voMap[id] || voMap['1']);
  //   },
  // },

  // 获取股东列表（OpenAPI：GET /asset/enterprise-profile-shareholder-info/getList · EnterpriseProfileShareholderInfoVO[]）
  // {
  //   url: '/api/asset/enterprise-profile-shareholder-info/getList',
  //   timeout: 200,
  //   method: 'get',
  //   response: ({ query }) => {
  //     const enterpriseId = String(query.enterpriseId ?? '');

  //     // 股东数据映射（根据企业ID返回对应数据；字段与 OpenAPI VO 对齐，含契约外 directors / directorsRowSpan 供前端展示）
  //     const shareholderMap: Record<string, any[]> = {
  //       // 广州三叶电机有限公司
  //       '1': [
  //         {
  //           id: 101,
  //           enterpriseId: 1,
  //           shareholderType: 'interior',
  //           shareholderName: '科学城（广州）投资集团有限公司',
  //           capital: 278.54,
  //           registeredCapitalUnit: '万美元',
  //           stockRight: 7.33,
  //           directors: [
  //             { name: '蔡明山', role: '董事', isLegalPerson: false, isOurs: true },
  //             { name: '刘江哲', role: '监事', isLegalPerson: false, isOurs: true },
  //             { name: '冒徽', role: '监事', isLegalPerson: false, isOurs: true },
  //           ],
  //         },
  //         {
  //           id: 102,
  //           enterpriseId: 1,
  //           shareholderType: 'external',
  //           shareholderName: '株式会社三叶',
  //           capital: 1583.46,
  //           registeredCapitalUnit: '万美元',
  //           stockRight: 41.67,
  //           directorsRowSpan: 3,
  //           directors: [
  //             { name: 'KANOMATA HIROAKI（鹿股裕明）', role: '董事长', isLegalPerson: true },
  //             { name: '陈泳佚', role: '副董事长', isLegalPerson: false },
  //             { name: 'KO ISEI（顾伟成）', role: '董事', isLegalPerson: false },
  //             { name: 'MIZUNO SATOSHI（水野聪）', role: '董事', isLegalPerson: false },
  //             { name: 'SAKUMA YOSHIYUKI（佐久间善幸）', role: '董事', isLegalPerson: false },
  //             { name: '许华正', role: '董事', isLegalPerson: false },
  //             { name: 'IWANAGA TAKESHI（岩永健）', role: '董事', isLegalPerson: false },
  //             { name: 'KOMIYA HIDEAKI（小宫英彰）', role: '董事', isLegalPerson: false },
  //             { name: '武信幸（TAKE NOBUYUKI）', role: '监事', isLegalPerson: false },
  //             { name: '冷冰', role: '监事', isLegalPerson: false },
  //             { name: '陈小玲', role: '监事', isLegalPerson: false },
  //             { name: 'KO ISEI（顾伟成）', role: '高管', isLegalPerson: false },
  //           ],
  //         },
  //         {
  //           id: 103,
  //           enterpriseId: 1,
  //           shareholderType: 'external',
  //           shareholderName: '三叶电机（香港）有限公司',
  //           capital: 950,
  //           registeredCapitalUnit: '万美元',
  //           stockRight: 25,
  //           directorsRowSpan: 0,
  //           directors: [],
  //         },
  //         {
  //           id: 104,
  //           enterpriseId: 1,
  //           shareholderType: 'external',
  //           shareholderName: '广汽零部件有限公司',
  //           capital: 988,
  //           registeredCapitalUnit: '万美元',
  //           stockRight: 26,
  //           directorsRowSpan: 0,
  //           directors: [],
  //         },
  //       ],
  //       // 科城爱高智慧能源科技（广州）有限公司
  //       '2': [
  //         {
  //           id: 201,
  //           enterpriseId: 2,
  //           shareholderType: 'interior',
  //           shareholderName: '科学城（广州）投资集团有限公司',
  //           capital: 200,
  //           registeredCapitalUnit: '万人民币',
  //           stockRight: 25.0,
  //           directors: [
  //             { name: '刘江哲', role: '监事', isLegalPerson: false, isOurs: true },
  //             { name: '冒徽', role: '监事', isLegalPerson: false, isOurs: true },
  //             { name: '黎燕珊', role: '高管', isLegalPerson: false, isOurs: true },
  //             { name: '蔡明山', role: '高管', isLegalPerson: false, isOurs: true },
  //           ],
  //         },
  //         {
  //           id: 202,
  //           enterpriseId: 2,
  //           shareholderType: 'external',
  //           shareholderName: '广州爱高制冷设备有限公司',
  //           capital: 600,
  //           registeredCapitalUnit: '万人民币',
  //           stockRight: 75.0,
  //           directors: [
  //             { name: '朱新华', role: '董事', isLegalPerson: true },
  //             { name: '陈小玲', role: '监事', isLegalPerson: false },
  //             { name: '朱新华', role: '高管', isLegalPerson: true },
  //           ],
  //         },
  //       ],
  //     };

  //     return resultSuccess(shareholderMap[enterpriseId] || shareholderMap['1']);
  //   },
  // },

  // // 获取股东变更历史（OpenAPI：GET /asset/enterprise-shareholder-change · getListPage_16）
  // {
  //   url: '/api/asset/enterprise-shareholder-change',
  //   timeout: 300,
  //   method: 'get',
  //   response: ({ query }) => {
  //     const enterpriseIdRaw = query.enterpriseId;
  //     if (enterpriseIdRaw == null || enterpriseIdRaw === '') {
  //       return resultSuccess({ records: [], total: 0, current: 1, size: 10 });
  //     }
  //     const enterpriseId = String(enterpriseIdRaw);
  //     const page = Number(query.current) || 1;
  //     const pageSize = Number(query.size) || 10;

  //     const changeHistoryMap: Record<string, any[]> = {
  //       '1': [
  //         {
  //           id: '1',
  //           changeDate: '2026-02-03',
  //           changeType: '主要人员变更',
  //           beforeChange: '许华正',
  //           afterChange: '岳泰',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //         {
  //           id: '2',
  //           changeDate: '2025-05-09',
  //           changeType: '主要人员变更',
  //           beforeChange:
  //             '史志强、KOMIYAHIDEAKI、HINOSADAMI（日野贞实）、IWANAGATAKESHI、MIZUNOSATOSHI、SAKUMAYOSHIYUKI',
  //           afterChange: '鹿股裕明、蔡明山',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //         {
  //           id: '3',
  //           changeDate: '2025-05-09',
  //           changeType: '主要人员变更',
  //           beforeChange: 'KOISEI（顾伟成）',
  //           afterChange: 'MIZUNOSATOSHI（水野聪）',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //         {
  //           id: '4',
  //           changeDate: '2024-07-17',
  //           changeType: '主要人员变更',
  //           beforeChange: '-',
  //           afterChange: '冷冰、武信幸（TAKENOBUYUKI）',
  //           isExit: false,
  //           isAdd: true,
  //         },
  //         {
  //           id: '5',
  //           changeDate: '2024-04-29',
  //           changeType: '主要人员变更',
  //           beforeChange: 'NEGISHI MASAYUKI（根岸正幸）',
  //           afterChange: 'MIZUNO SATOSHI（水野聪）',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //         {
  //           id: '6',
  //           changeDate: '2023-05-31',
  //           changeType: '主要人员变更',
  //           beforeChange: '黄剑波',
  //           afterChange: '许华正',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //       ],
  //       '2': [
  //         {
  //           id: '1',
  //           changeDate: '2025-06-13',
  //           changeType: '主要人员变更',
  //           beforeChange: '何媛媛',
  //           afterChange: '刘江哲',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //         {
  //           id: '2',
  //           changeDate: '2022-03-07',
  //           changeType: '主要人员变更',
  //           beforeChange: '于海建、罗志雄',
  //           afterChange: '陈小玲、冒徽',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //         {
  //           id: '3',
  //           changeDate: '2019-12-13',
  //           changeType: '主要人员变更',
  //           beforeChange: '张曼璐',
  //           afterChange: '何媛媛',
  //           isExit: true,
  //           isAdd: true,
  //         },
  //       ],
  //     };

  //     const list = changeHistoryMap[enterpriseId] ?? [];
  //     const slice = list.slice((page - 1) * pageSize, page * pageSize);
  //     const enterpriseIdNum = Number(enterpriseId);
  //     const records = slice.map((row: Record<string, unknown>) => ({
  //       id: Number(row.id) || row.id,
  //       enterpriseId: Number.isFinite(enterpriseIdNum) ? enterpriseIdNum : enterpriseId,
  //       eshDate: row.changeDate,
  //       eshBefore: row.beforeChange,
  //       eshAfter: row.afterChange,
  //       changeItem: row.changeType,
  //       disabled: '0',
  //       isExit: row.isExit,
  //       isAdd: row.isAdd,
  //     }));
  //     return resultSuccess({
  //       records,
  //       total: list.length,
  //       current: page,
  //       size: pageSize,
  //     });
  //   },
  // },

  // 获取季度选项
  {
    url: '/api/enterprise-archive/getQuarterOptions',
    timeout: 100,
    method: 'get',
    response: () => {
      return resultSuccess([
        { label: '2024年Q4', value: '2024Q4', year: 2024, quarter: 4 },
        { label: '2024年Q3', value: '2024Q3', year: 2024, quarter: 3 },
        { label: '2024年Q2', value: '2024Q2', year: 2024, quarter: 2 },
        { label: '2024年Q1', value: '2024Q1', year: 2024, quarter: 1 },
        { label: '2023年Q4', value: '2023Q4', year: 2023, quarter: 4 },
        { label: '2023年Q3', value: '2023Q3', year: 2023, quarter: 3 },
      ]);
    },
  },

  // // 获取年限选项（OpenAPI: GET /asset/enterprise-meeting/year-options?enterpriseId=）
  // {
  //   url: '/api/asset/enterprise-meeting/year-options',
  //   timeout: 100,
  //   method: 'get',
  //   response: () => {
  //     const currentYear = new Date().getFullYear();
  //     return resultSuccess([
  //       { label: `${currentYear}年`, value: String(currentYear) },
  //       { label: `${currentYear - 1}年`, value: String(currentYear - 1) },
  //       { label: `${currentYear - 2}年`, value: String(currentYear - 2) },
  //       { label: `${currentYear - 3}年`, value: String(currentYear - 3) },
  //     ]);
  //   },
  // },

  // 获取当期经营信息
  {
    url: '/api/enterprise-archive/getOperatingInfo',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      const { quarter } = query;
      const year = quarter ? parseInt(quarter.substring(0, 4)) : 2024;
      const q = quarter ? parseInt(quarter.substring(5)) : 4;
      return resultSuccess({
        quarter: `Q${q}`,
        year,
        revenue: 125680,
        revenueChange: 12.5,
        netProfit: 18520,
        netProfitChange: -3.2, // 修改为负值以测试下跌红色显示
        deductedNetProfit: 17890,
        deductedNetProfitChange: 7.8,
        roe: 15.6,
        roeChange: -0.8, // 修改为负值以测试下跌红色显示
        debtRatio: 45.2,
        debtRatioChange: 2.1, // 修改为正值（资产负债率上升是不好的）
        cashBalance: 35680,
        changeTypeLabels: {
          revenue: '同比',
          netProfit: '同比',
          deductedNetProfit: '同比',
          roe: '摊薄后',
          debtRatio: '较年初',
          cashBalance: `截至${year}年Q${q}季度`,
        },
      });
    },
  },

  // 获取经营趋势数据
  {
    url: '/api/enterprise-archive/getOperatingTrend',
    timeout: 300,
    method: 'get',
    response: () => {
      return resultSuccess({
        quarters: ['2023Q1', '2023Q2', '2023Q3', '2023Q4', '2024Q1', '2024Q2', '2024Q3', '2024Q4'],
        revenue: [98500, 105200, 112300, 118900, 108600, 115800, 120500, 125680],
        netProfit: [14200, 15600, 16800, 17100, 15800, 16900, 17600, 18520],
        cashBalance: [28500, 30200, 32100, 33500, 31200, 33800, 34900, 35680],
        debtRatio: [48.5, 47.8, 47.2, 46.5, 46.8, 46.1, 45.6, 45.2],
      });
    },
  },

  // 获取常用指标数据
  {
    url: '/api/enterprise-archive/getCommonIndicators',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      const { type } = query;
      const quarters = [
        '2023Q1',
        '2023Q2',
        '2023Q3',
        '2023Q4',
        '2024Q1',
        '2024Q2',
        '2024Q3',
        '2024Q4',
      ];
      let values: number[] = [];
      if (type === 'netProfitToParent') {
        values = [12800, 14100, 15200, 15500, 14300, 15300, 15900, 16700];
      } else if (type === 'revenue') {
        values = [98500, 105200, 112300, 118900, 108600, 115800, 120500, 125680];
      } else if (type === 'netProfit') {
        values = [14200, 15600, 16800, 17100, 15800, 16900, 17600, 18520];
      } else if (type === 'roe') {
        values = [14.2, 14.8, 15.1, 15.3, 15.0, 15.4, 15.5, 15.6];
      }
      return resultSuccess({ type, quarters, values });
    },
  },

  // 获取历史评级
  {
    url: '/api/enterprise-archive/getHistoricalRatings',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess([
        {
          id: '1',
          name: '年度信用评级',
          level: 'AAA',
          levelName: '优秀级',
          score: 95,
          ratingDate: '2024-03-15',
          ratingAgency: '中诚信国际',
          organization: '中诚信',
        },
        {
          id: '2',
          name: '季度风险评估',
          level: 'AA+',
          levelName: '安全级',
          score: 88,
          ratingDate: '2024-01-20',
          ratingAgency: '联合资信',
          organization: '联合资信',
        },
        {
          id: '3',
          name: '年度信用评级',
          level: 'AA+',
          levelName: '发展级',
          score: 82,
          ratingDate: '2023-03-18',
          ratingAgency: '中诚信国际',
          organization: '中诚信',
        },
      ]);
    },
  },

  // 获取财务报表列表
  {
    url: '/api/enterprise-archive/getFinancialReports',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess([
        { id: '1', name: '2024年第三季度财务报表', uploadDate: '2024-10-15', uploader: '李明辉' },
        { id: '2', name: '2024年半年度财务报表', uploadDate: '2024-07-20', uploader: '李明辉' },
        { id: '3', name: '2024年第一季度财务报表', uploadDate: '2024-04-18', uploader: '王建国' },
        { id: '4', name: '2023年年度财务报表', uploadDate: '2024-03-15', uploader: '李明辉' },
      ]);
    },
  },

  // // 三会事项主表列表（OpenAPI VO）
  // {
  //   url: '/api/asset/enterprise-meeting/getList',
  //   timeout: 300,
  //   method: 'get',
  //   response: ({ query }) => {
  //     const enterpriseId = query.enterpriseId != null ? Number(query.enterpriseId) : undefined;
  //     const idFilter = query.id != null ? Number(query.id) : undefined;
  //     const emType = query.emType as string | undefined;
  //     const emDateStart = query.emDateStart as string | undefined;
  //     const emDateEnd = query.emDateEnd as string | undefined;
  //     const emSubject = query.emSubject as string | undefined;

  //     const allMain = [
  //       {
  //         id: 1,
  //         enterpriseId: 1,
  //         emSubject: '第一届第五次董事会',
  //         emDate: '2026-01-15T10:00:00',
  //         emType: '董事会',
  //         emPerson:
  //           '张伟强,李明辉,王建国,陈志远,刘德华,赵小龙,钱小华,孙丽,周建华,吴志强,郑小梅,孙大伟',
  //         emMeetMaterial: '关于公司2025年度工作总结及2026年度工作计划的议案等材料',
  //         disabled: '0',
  //       },
  //       {
  //         id: 2,
  //         enterpriseId: 1,
  //         emSubject: '第一届第三次监事会',
  //         emDate: '2026-01-10T10:00:00',
  //         emType: '监事会',
  //         emPerson: '刘德华,陈晓燕,王小红,李娜,张伟,周强,吴芳,郑志强,赵明,钱小华',
  //         emMeetMaterial: '关于公司2025年第四季度监督报告的议案',
  //         disabled: '0',
  //       },
  //       {
  //         id: 3,
  //         enterpriseId: 1,
  //         emSubject: '2026年第一次临时股东会',
  //         emDate: '2026-01-05T10:00:00',
  //         emType: '股东会',
  //         emPerson:
  //           '科学城投资集团代表,广州科技创新投资代表,张伟强,李明辉,王建国,陈志远,刘德华,赵小龙,钱小华,孙丽,周建华,吴志强',
  //         emMeetMaterial: '关于修改公司章程的议案',
  //         disabled: '0',
  //       },
  //       {
  //         id: 4,
  //         enterpriseId: 1,
  //         emSubject: '第一届第四次董事会',
  //         emDate: '2026-01-02T10:00:00',
  //         emType: '董事会',
  //         emPerson: '张伟强,李明辉,王建国,陈志远,刘德华,赵小龙,钱小华,孙丽',
  //         emMeetMaterial: '关于2025年度工作报告的议案',
  //         disabled: '0',
  //       },
  //     ];

  //     let list = [...allMain];
  //     if (enterpriseId != null && !Number.isNaN(enterpriseId)) {
  //       list = list.filter((r) => r.enterpriseId === enterpriseId);
  //     }
  //     if (idFilter != null && !Number.isNaN(idFilter)) {
  //       list = list.filter((r) => r.id === idFilter);
  //     }
  //     if (emType) {
  //       list = list.filter((r) => r.emType === emType);
  //     }
  //     if (emDateStart && emDateEnd) {
  //       const t0 = new Date(emDateStart).getTime();
  //       const t1 = new Date(emDateEnd).getTime();
  //       list = list.filter((r) => {
  //         const t = new Date(r.emDate).getTime();
  //         return t >= t0 && t <= t1;
  //       });
  //     }
  //     if (emSubject?.trim()) {
  //       const k = emSubject.trim().toLowerCase();
  //       list = list.filter((r) => (r.emSubject ?? '').toLowerCase().includes(k));
  //     }

  //     return resultSuccess(list);
  //   },
  // },

  // // 三会事项-审议事项子表列表（OpenAPI VO）
  // {
  //   url: '/api/asset/enterprise-meeting-item/getList',
  //   timeout: 200,
  //   method: 'get',
  //   response: ({ query }) => {
  //     const parentId = query.parentId != null ? Number(query.parentId) : undefined;
  //     const allItems = [
  //       {
  //         id: 101,
  //         parentId: 1,
  //         enterpriseId: 1,
  //         emItemName: '关于公司2025年度工作总结及2026年度工作计划的议案',
  //         emItemDetail:
  //           '审议通过公司2025年度工作总结，肯定了公司在数字化转型方面取得的成绩，同意2026年度工作计划和预算安排。',
  //         emSubmitter: '张伟强',
  //         emResult: '6人同意，0人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 102,
  //         parentId: 1,
  //         enterpriseId: 1,
  //         emItemName: '关于调整公司组织架构的议案',
  //         emItemDetail:
  //           '为适应公司业务发展需要，拟对公司组织架构进行调整，新设数据中台部门，撤销原信息化部门。',
  //         emSubmitter: '李明辉',
  //         emResult: '5人同意，1人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 103,
  //         parentId: 1,
  //         enterpriseId: 1,
  //         emItemName: '关于增加注册资本的议案',
  //         emItemDetail:
  //           '为增强公司资本实力，拟将注册资本由8000万元增至1亿元，由原股东按原持股比例认缴。',
  //         emSubmitter: '王建国',
  //         emResult: '6人同意，0人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 104,
  //         parentId: 1,
  //         enterpriseId: 1,
  //         emItemName: '关于开展新业务领域的议案',
  //         emItemDetail:
  //           '为拓展公司业务范围，拟开展人工智能、大数据等新兴技术领域的业务探索和投资布局。',
  //         emSubmitter: '陈志远',
  //         emResult: '5人同意，1人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 201,
  //         parentId: 2,
  //         enterpriseId: 1,
  //         emItemName: '关于公司2025年第四季度监督报告的议案',
  //         emItemDetail: '审议通过公司2025年第四季度监督报告，公司整体运营规范，无重大违规事项。',
  //         emSubmitter: '刘德华',
  //         emResult: '5人同意，0人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 202,
  //         parentId: 2,
  //         enterpriseId: 1,
  //         emItemName: '关于内部审计工作计划的议案',
  //         emItemDetail: '审议通过2026年度内部审计工作计划，重点关注财务管理、合规运营等领域。',
  //         emSubmitter: '陈晓燕',
  //         emResult: '5人同意，0人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 301,
  //         parentId: 3,
  //         enterpriseId: 1,
  //         emItemName: '关于修改公司章程的议案',
  //         emItemDetail:
  //           '根据公司发展需要，对公司章程部分条款进行修订，主要涉及股东权利义务、决策程序等内容。',
  //         emSubmitter: '张伟强',
  //         emResult: '8人同意，0人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 302,
  //         parentId: 3,
  //         enterpriseId: 1,
  //         emItemName: '关于选举新任董事的议案',
  //         emItemDetail: '选举周建华先生为公司董事，任期三年。',
  //         emSubmitter: '李明辉',
  //         emResult: '7人同意，1人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 401,
  //         parentId: 4,
  //         enterpriseId: 1,
  //         emItemName: '关于2025年度工作报告的议案',
  //         emItemDetail:
  //           '审议通过2025年度工作报告，公司全年实现营业收入125,680万元，净利润18,520万元。',
  //         emSubmitter: '张伟强',
  //         emResult: '6人同意，0人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 402,
  //         parentId: 4,
  //         enterpriseId: 1,
  //         emItemName: '关于2026年度预算的议案',
  //         emItemDetail: '审议通过2026年度预算方案，计划营业收入增长15%，净利润增长10%。',
  //         emSubmitter: '李明辉',
  //         emResult: '6人同意，0人反对',
  //         disabled: '0',
  //       },
  //       {
  //         id: 403,
  //         parentId: 4,
  //         enterpriseId: 1,
  //         emItemName: '关于重大投资项目的议案',
  //         emItemDetail: '审议通过关于投资建设数字产业园二期项目的方案，计划总投资5亿元。',
  //         emSubmitter: '王建国',
  //         emResult: '5人同意，1人反对',
  //         disabled: '0',
  //       },
  //     ];
  //     let list = [...allItems];
  //     if (parentId != null && !Number.isNaN(parentId)) {
  //       list = list.filter((r) => r.parentId === parentId);
  //     }
  //     return resultSuccess(list);
  //   },
  // },

  // 获取文档分类
  // {
  //   url: '/api/enterprise-archive/getDocumentCategories',
  //   timeout: 200,
  //   method: 'get',
  //   response: () => {
  //     return resultSuccess([
  //       { id: 'all', name: '全部文件' },
  //       {
  //         id: 'internal',
  //         name: '集团内部决策事项',
  //         children: [
  //           { id: 'board', name: '集团董事会' },
  //           {
  //             id: 'special',
  //             name: '专题及风险会',
  //             children: [
  //               { id: 'material', name: '会议材料' },
  //               { id: 'record', name: '会议记录' },
  //               { id: 'summary', name: '会议纪要' },
  //               { id: 'media', name: '会议相关照片、录音、录像等' },
  //             ],
  //           },
  //           { id: 'oa', name: '集团OA呈批' },
  //           { id: 'todo', name: '待完成事项' },
  //         ],
  //       },
  //       { id: 'other', name: '其他' },
  //     ]);
  //   },
  // },

  // 获取文档列表
  // {
  //   url: '/api/enterprise-archive/getDocumentList',
  //   timeout: 300,
  //   method: 'get',
  //   response: ({ query }) => {
  //     const { categoryId, keyword } = query;
  //     let list = [
  //       {
  //         id: '1',
  //         name: '2024年第三季度财务报表.pdf',
  //         fileType: 'pdf',
  //         size: 2458624,
  //         modifyTime: '2024-10-15 10:30:00',
  //         url: '/files/report1.pdf',
  //         categoryId: 'board',
  //       },
  //       {
  //         id: '2',
  //         name: '公司章程修订版.docx',
  //         fileType: 'docx',
  //         size: 156800,
  //         modifyTime: '2024-09-20 14:20:00',
  //         url: '/files/charter.docx',
  //         categoryId: 'board',
  //       },
  //       {
  //         id: '3',
  //         name: '第一届第五次董事会会议纪要.doc',
  //         fileType: 'doc',
  //         size: 89600,
  //         modifyTime: '2024-06-16 09:00:00',
  //         url: '/files/meeting.doc',
  //         categoryId: 'summary',
  //       },
  //       {
  //         id: '4',
  //         name: '2024年度预算表.xlsx',
  //         fileType: 'xlsx',
  //         size: 358400,
  //         modifyTime: '2024-03-20 11:15:00',
  //         url: '/files/budget.xlsx',
  //         categoryId: 'material',
  //       },
  //       {
  //         id: '5',
  //         name: '组织架构图.png',
  //         fileType: 'png',
  //         size: 512000,
  //         modifyTime: '2024-06-18 16:40:00',
  //         url: '/files/org.png',
  //         categoryId: 'other',
  //       },
  //       {
  //         id: '6',
  //         name: '培训视频.mp4',
  //         fileType: 'mp4',
  //         size: 52428800,
  //         modifyTime: '2024-05-10 08:30:00',
  //         url: '/files/training.mp4',
  //         categoryId: 'media',
  //       },
  //       {
  //         id: '7',
  //         name: '项目说明.txt',
  //         fileType: 'txt',
  //         size: 10240,
  //         modifyTime: '2024-04-05 15:25:00',
  //         url: '/files/readme.txt',
  //         categoryId: 'other',
  //       },
  //     ];

  //     if (categoryId && categoryId !== 'all') {
  //       list = list.filter((item) => item.categoryId === categoryId);
  //     }
  //     if (keyword) {
  //       const lowerKeyword = keyword.toLowerCase();
  //       list = list.filter((item) => item.name.toLowerCase().includes(lowerKeyword));
  //     }

  //     return resultSuccess(list);
  //   },
  // },

  // AI生成内容
  {
    url: '/api/enterprise-archive/generateAIContent',
    timeout: 2000,
    method: 'post',
    response: ({ body }) => {
      const { type } = body;
      let content = '';
      if (type === 'operating') {
        content =
          '本季度公司经营状况良好，营业收入同比增长12.5%，达到125,680万元。净利润18,520万元，同比增长8.3%。公司持续优化业务结构，数字科技板块贡献了主要增量。资产负债率较年初下降2.1个百分点至45.2%，财务状况稳健。现金余额充裕，为35,680万元，能够支撑公司未来发展需求。';
      } else if (type === 'analysis' || type === 'financial_analysis') {
        content =
          '公司整体财务状况健康，盈利能力持续增强。本季度营业收入和净利润均实现稳健增长，毛利率保持在合理水平。建议关注应收账款周转率的改善，加强现金流管理。资产负债率控制得当，财务杠杆处于安全区间。';
      } else if (type === 'rating_reason') {
        content =
          '公司主营业务稳定，市场竞争力强，管理团队经验丰富，给予AAA评级。建议保持现有战略方向，适度扩大投资规模。公司在行业内具有较强的品牌影响力和市场份额，抗风险能力较强。';
      }
      return resultSuccess({ content });
    },
  },

  // ============== 新建企业档案相关接口 ==============

  // 获取新建页面基本信息
  {
    url: '/api/enterprise-archive/getCreateBaseInfo',
    timeout: 300,
    method: 'get',
    response: () => {
      return resultSuccess({
        reportPerson: '李昂',
        reportDepartment: '资产经营管理部',
        reportDate: '2026-03-06',
        reportUnit: '科学城（广州）投资集团有限公司',
      });
    },
  },

  // 七牛云上传（与线上一致：`data` 为文件 URL 字符串）
  // {
  //   url: '/api/asset/qiniu/upload',
  //   timeout: 500,
  //   method: 'post',
  //   response: () => {
  //     return {
  //       code: 0,
  //       errorCode: 'OK',
  //       success: true,
  //       msg: 'OK',
  //       data: `https://mock-cdn.example.com/qiniu/mock-upload-${Date.now()}.png`,
  //       requestId: 'mock-request-id',
  //     };
  //   },
  // },

  // // 搜索上级公司
  // {
  //   url: '/api/asset/enterprise-profile/options',
  //   timeout: 300,
  //   method: 'get',
  //   response: ({ query }) => {
  //     const keyword = (query.keyword || '').toLowerCase();
  //     const current = Number(query.current || 1);
  //     const size = Math.min(Number(query.size || 20), 100);
  //     const templateCompanies = [
  //       {
  //         id: 'QY2026003',
  //         name: '广州市天鹿农牧经济发展有限公司',
  //         level: 3,
  //         creditCode: '91440101231239203P',
  //         companyType: '',
  //         establishDate: '',
  //       },
  //       {
  //         id: 'QY2026002',
  //         name: '广州黄陂投资有限公司',
  //         level: 3,
  //         creditCode: '91440101190461536J',
  //         companyType: '',
  //         establishDate: '',
  //       },
  //       {
  //         id: 'QY2026001',
  //         name: '广州科城农业科技发展有限公司',
  //         level: 3,
  //         creditCode: '91440101MA5CBEJ22C',
  //         companyType: '',
  //         establishDate: '',
  //       },
  //       {
  //         id: 'QY2025027',
  //         name: '广东恒诚家私有限公司',
  //         level: 3,
  //         creditCode: '91441800MA52M23R31',
  //         companyType: '有限责任公司',
  //         establishDate: '2018-12-11',
  //       },
  //       {
  //         id: 'QY2025026',
  //         name: '广州科泽运营管理有限公司',
  //         level: 3,
  //         creditCode: '91440112MAKOUGM94T',
  //         companyType: '有限责任公司',
  //         establishDate: '2025-11-03',
  //       },
  //       {
  //         id: 'QY2025025',
  //         name: '广州科轩运营管理有限公司',
  //         level: 3,
  //         creditCode: '91440112MAK07AA10H',
  //         companyType: '有限责任公司',
  //         establishDate: '2025-11-03',
  //       },
  //       {
  //         id: 'QY2025024',
  //         name: '广州科岭投资开发有限公司',
  //         level: 3,
  //         creditCode: '91440112MADNX8WL9N',
  //         companyType: '有限责任公司',
  //         establishDate: '2024-07-05',
  //       },
  //     ];
  //     const MOCK_TOTAL = 200;
  //     const allCompanies = Array.from({ length: MOCK_TOTAL }, (_, i) => ({
  //       ...templateCompanies[i % templateCompanies.length],
  //     }));
  //     const filtered = allCompanies.filter(
  //       (c) =>
  //         !keyword ||
  //         c.name.toLowerCase().includes(keyword) ||
  //         (c.creditCode && c.creditCode.toLowerCase().includes(keyword)),
  //     );
  //     const total = filtered.length;
  //     const start = (current - 1) * size;
  //     // 每条唯一 enterpriseId，避免前端按 value 去重时把「加载更多」的重复模板折叠成几条
  //     const records = filtered.slice(start, start + size).map((item, idx) => ({
  //       enterpriseId: 1000000 + start + idx,
  //       eiName: item.name,
  //       eiManagementLevel: String(item.level),
  //       eiUnifiedCreditCode: item.creditCode,
  //       eiType: item.companyType,
  //       eiCreateTime: item.establishDate,
  //     }));
  //     return resultSuccess({
  //       records,
  //       total,
  //       current,
  //       size,
  //     });
  //   },
  // },

  // 获取公司体系选项
  {
    url: '/api/enterprise-archive/getCompanySystemOptions',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      const keyword = (query.keyword || '').toLowerCase();
      const options = [
        { index: 1, name: '其他' },
        { index: 2, name: '香港投资公司' },
        { index: 3, name: '融资租赁公司' },
        { index: 4, name: '科航公司' },
        { index: 5, name: '科润公司' },
        { index: 6, name: '绿美产业公司' },
        { index: 7, name: '科匀公司' },
        { index: 8, name: '建创公司' },
        { index: 9, name: '铜业公司' },
        { index: 10, name: '峻森公司' },
        { index: 11, name: '科德宏德' },
        { index: 12, name: '壹号基金' },
      ];
      if (!keyword) return resultSuccess(options);
      return resultSuccess(options.filter((o) => o.name.toLowerCase().includes(keyword)));
    },
  },

  // 获取集团主业选项
  {
    url: '/api/enterprise-archive/getGroupMainBusinessOptions',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      const keyword = (query.keyword || '').toLowerCase();
      const options = [
        { index: 1, name: '与产城综合体相关的更新改造、建设施工、投资运营' },
        { index: 2, name: '以新一代信息技术产业为主的战略性新兴产业投资' },
        { index: 3, name: '非主业' },
        { index: 4, name: '先进制造及相关服务' },
        { index: 5, name: '环保水务相关产业投资运营' },
        { index: 6, name: '数字经济等战略性新兴产业投资运营' },
        { index: 7, name: '以科学城片区为主的产城综合体投资开发建设以及建筑业相关服务' },
      ];
      if (!keyword) return resultSuccess(options);
      return resultSuccess(options.filter((o) => o.name.toLowerCase().includes(keyword)));
    },
  },

  // 获取最近联系人
  {
    url: '/api/enterprise-archive/getRecentContacts',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess([
        {
          id: 'P001',
          name: '李昂',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P002',
          name: '刘尧古月',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
      ]);
    },
  },

  // 获取组织架构树
  {
    url: '/api/enterprise-archive/getOrganizationTree',
    timeout: 300,
    method: 'get',
    response: () => {
      return resultSuccess([
        {
          id: 'org-1',
          name: '行政组织',
          type: 'department',
          parentId: '',
          children: [
            {
              id: 'org-2',
              name: '科学城（广州）投资集团有限公司',
              type: 'department',
              parentId: 'org-1',
              children: [
                {
                  id: 'org-3',
                  name: '集团本部',
                  type: 'department',
                  parentId: 'org-2',
                  children: [
                    {
                      id: 'org-4',
                      name: '资产经营管理部',
                      type: 'department',
                      parentId: 'org-3',
                      children: [],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ]);
    },
  },

  // 获取部门下人员列表（包含所有子孙部门的成员）
  {
    url: '/api/enterprise-archive/getDepartmentMembers',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      const org4Members = [
        {
          id: 'P003',
          name: '陈金旅',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P004',
          name: '谢冬兰',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P001',
          name: '李昂',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P005',
          name: '颜伟壕',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P006',
          name: '张雅',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P007',
          name: '黄丹纯',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P008',
          name: '洪健辉',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P009',
          name: '陈晓安',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P010',
          name: '于继庆',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P011',
          name: '陶绎甦',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P012',
          name: '郭耀阳',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P013',
          name: '杨杰燊',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P002',
          name: '刘尧古月',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
        {
          id: 'P014',
          name: '柯小培',
          orgPath: '科学城（广州）投资集团有限公司/集团本部/资产经营管理部',
        },
      ];

      // org-4 的所有上级节点都包含 org-4 的成员（子集下穿）
      const ancestorIds = new Set(['org-1', 'org-2', 'org-3', 'org-4']);
      const departmentId = query.departmentId;
      if (ancestorIds.has(departmentId)) {
        return resultSuccess(org4Members);
      }
      return resultSuccess([]);
    },
  },
] as MockMethod[];
