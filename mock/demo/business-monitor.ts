import { MockMethod } from 'vite-plugin-mock';
import { resultSuccess } from '../_util';
import {
  MAIN_LINE_MOCK_VALUES,
  MAIN_LINE_SERIES_NAMES,
  MAIN_LINE_X_AXIS,
} from '../../src/views/business-monitor/chartScreenOptions';
import { HISTORY_OPERATION_TABLE_MOCK } from './history-operation-table-mock';
import { buildInvertedFoldableValueMatrix } from '../../src/views/business-monitor/invertedFoldableIndicatorMock';
import { buildBalanceSheetValueMatrix } from '../../src/views/business-monitor/invertedFoldableBalanceSheetMock';
import { buildProfitStatementValueMatrix } from '../../src/views/business-monitor/invertedFoldableProfitStatementMock';
import { buildCashFlowValueMatrix } from '../../src/views/business-monitor/invertedFoldableCashFlowMock';

/**
 * 经营监测模拟数据
 *
 * /* TODO: [真实数据集成] 本文件为开发阶段的 mock 数据，对接真实 API 后应删除本文件，
 *    并移除 mock/ 目录下对本文件的引用。同时确认 src/api/business-monitor/index.ts
 *    中的 API 地址已替换为真实后端地址。
 * /
 */

// 行业选项
const industryOptions = [
  { label: '制造业', value: '制造业' },
  { label: '科技服务业', value: '科技服务业' },
  { label: '金融业', value: '金融业' },
  { label: '房地产业', value: '房地产业' },
  { label: '批发和零售业', value: '批发和零售业' },
  { label: '建筑业', value: '建筑业' },
  { label: '交通运输业', value: '交通运输业' },
  { label: '信息技术服务业', value: '信息技术服务业' },
];

// 月度选项
const monthOptions = [
  { label: '2025年11月', value: '2025-11' },
  { label: '2025年10月', value: '2025-10' },
  { label: '2025年9月', value: '2025-09' },
  { label: '2025年8月', value: '2025-08' },
  { label: '2025年7月', value: '2025-07' },
  { label: '2025年6月', value: '2025-06' },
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

// 更新数据中的收藏状态（树形列表，递归）
function updateFavoriteInData(data: any[]): any[] {
  return data.map((item) => {
    const next = {
      ...item,
      isFavorite: favoriteMap.get(item.id) ?? item.isFavorite,
    };
    if (item.children?.length) {
      next.children = updateFavoriteInData(item.children);
    }
    return next;
  });
}

function walkInvestmentNodes(nodes: any[], visitor: (n: any) => void) {
  nodes.forEach((n) => {
    visitor(n);
    if (n.children?.length) walkInvestmentNodes(n.children, visitor);
  });
}

function filterInvestmentTreeByKeyword(nodes: any[], keyword: string): any[] {
  const k = String(keyword).trim();
  if (!k) return nodes;
  return nodes
    .map((node) => {
      const childFiltered = node.children?.length
        ? filterInvestmentTreeByKeyword(node.children, keyword)
        : [];
      const selfMatch = String(node.name ?? '').includes(k);
      if (selfMatch) return { ...node };
      if (childFiltered.length) return { ...node, children: childFiltered };
      return null;
    })
    .filter(Boolean);
}

function filterInvestmentTreeByIndustry(nodes: any[], industry: string): any[] {
  return nodes
    .map((node) => {
      const childFiltered = node.children?.length
        ? filterInvestmentTreeByIndustry(node.children, industry)
        : [];
      const selfMatch = node.industry === industry;
      if (selfMatch) return { ...node };
      if (childFiltered.length) return { ...node, children: childFiltered };
      return null;
    })
    .filter(Boolean);
}

function filterInvestmentTreeByManagementLevel(nodes: any[], managementLevel: string): any[] {
  return nodes
    .map((node) => {
      const childFiltered = node.children?.length
        ? filterInvestmentTreeByManagementLevel(node.children, managementLevel)
        : [];
      const selfMatch = node.systemLevel === managementLevel;
      if (selfMatch) return { ...node };
      if (childFiltered.length) return { ...node, children: childFiltered };
      return null;
    })
    .filter(Boolean);
}

function filterInvestmentTreeByCategory(nodes: any[], enterpriseCategory: string): any[] {
  const match = (r: any) => {
    if (enterpriseCategory === '全资') return String(r.shareRatio).includes('100%');
    if (enterpriseCategory === '控股') return r.shareRatio.includes('85') || r.shareRatio.includes('70');
    if (enterpriseCategory === '参股') {
      return (
        r.shareRatio.includes('7.33') || r.shareRatio.includes('30') || r.shareRatio.includes('7.')
      );
    }
    return true;
  };
  return nodes
    .map((node) => {
      const childFiltered = node.children?.length
        ? filterInvestmentTreeByCategory(node.children, enterpriseCategory)
        : [];
      const selfMatch = match(node);
      if (selfMatch) return { ...node };
      if (childFiltered.length) return { ...node, children: childFiltered };
      return null;
    })
    .filter(Boolean);
}

/** 集团首屏「投资企业经营概况」表：树形 mock（母公司 + 下属企业） */
function buildInvestmentFlatList(): any[] {
  return [
    {
      id: 'inv-1',
      name: '广州三叶电机有限公司',
      systemLevel: '优秀级',
      monitorLevel: 'normal',
      shareRatio: '7.33%',
      industry: '制造业',
      paidIn: '19991102',
      regCapital: '3800万美元',
      status: '正常经营',
      totalAssets: '79000',
      debtRatio: '12',
      revenue: '5536',
      netProfit: '499',
      isFavorite: true,
      children: [
        {
          id: 'inv-1-1',
          name: '广州三叶电机（佛山）有限公司',
          systemLevel: '安全级',
          monitorLevel: 'normal',
          shareRatio: '100%',
          industry: '制造业',
          paidIn: '20100601',
          regCapital: '5000万人民币',
          status: '正常经营',
          totalAssets: '12000',
          debtRatio: '10',
          revenue: '2100',
          netProfit: '180',
          isFavorite: false,
        },
        {
          id: 'inv-1-2',
          name: '三叶电机零部件（广州）有限公司',
          systemLevel: '发展级',
          monitorLevel: 'normal',
          shareRatio: '51%',
          industry: '制造业',
          paidIn: '20150820',
          regCapital: '2000万人民币',
          status: '正常经营',
          totalAssets: '8600',
          debtRatio: '9',
          revenue: '1320',
          netProfit: '96',
          isFavorite: false,
        },
      ],
    },
  ];
}

const investmentFlatList = buildInvestmentFlatList();

initFavoriteMap(investmentFlatList);

function monitorLevelToRating(level: string) {
  return level === 'focus' ? '关注级' : '安全级';
}

function generateDetailFromInvestment(item: any) {
  const ratingLevel = monitorLevelToRating(item.monitorLevel);
  const ratingScore = ratingLevel === '关注级' ? 65 : 85;
  const share = parseFloat(String(item.shareRatio).replace('%', '')) || 0;
  return {
    id: item.id,
    name: item.name,
    shortName: item.name.length > 10 ? `${item.name.slice(0, 10)}…` : item.name,
    ratingScore,
    ratingLevel,
    ratingDescription: `${item.name}当前经营状况${ratingLevel === '安全级' ? '良好' : '需要关注'}，公司在${item.industry}领域持续深耕，综合评级为${ratingLevel}。`,
    coreIssues: ['应收账款周转偏慢', '营收增速放缓', '研发投入有待加强'],
    highlights: ['现金流稳定', '负债率可控', '市场份额稳步增长'],
    shareholdingRatio: share,
    industry: item.industry,
    establishDate: '2010-01-01',
    registeredCapital: Number(String(item.regCapital).replace(/[^\d.]/g, '')) || 1000,
    status: item.status,
    employeeCount: Math.floor(Math.random() * 5000) + 200,
    mainBusiness: `从事${item.industry}相关业务，包括研发、生产、销售及技术服务等。`,
    qualifications: ['高新技术企业'],
  };
}

const detailData: Record<string, any> = {
  'inv-1': {
    id: 'inv-1',
    name: '广州三叶电机有限公司',
    shortName: '三叶电机',
    ratingScore: 92,
    ratingLevel: '优秀级',
    ratingDescription:
      '广州三叶电机有限公司整体经营状况良好，在制造业领域具有较强的竞争力。公司财务结构稳健，偿债能力较强，盈利水平处于行业中上水平。',
    coreIssues: ['资产总额较年初下降', '货币资金下降', '增速放缓', '应收账款周转偏慢'],
    highlights: ['负债大幅下降', '坏账率降低', '现金储备充裕', '毛利率稳步提升'],
    shareholdingRatio: 7.33,
    industry: '制造业',
    establishDate: '1999-11-02',
    registeredCapital: 3800,
    status: '正常经营',
    employeeCount: 856,
    mainBusiness: '电机及相关零部件制造；电气机械及器材制造；新能源汽车驱动系统研发与制造。',
    qualifications: ['高新技术企业', '区专精特新', 'ISO9001质量管理体系认证'],
  },
};

walkInvestmentNodes(investmentFlatList, (item) => {
  if (!detailData[item.id]) {
    detailData[item.id] = generateDetailFromInvestment(item);
  }
});

/** 历史经营情况页 — 组合图示例数据（与 docs/private/历史经营详情.html 一致） */
const historyOperationChartSeries = {
  months: [
    '202501',
    '202502',
    '202503',
    '202412',
    '202501',
    '202502',
    '202503',
    '202504',
    '202505',
    '202506',
    '202507',
    '202508',
    '202509',
    '202510',
    '202511',
    '202512',
  ],
  revenue: [
    550, 1050, 880, 500, 620, 920, 1380, 1300, 1420, 1200, 1280, 1050, 530, 750, 1280, 1950,
  ],
  netProfit: [120, 420, 220, 390, 480, 480, 220, 500, 260, 520, 620, 620, 520, 620, 750, 850],
};

const groupScreenMeta = {
  breadcrumbParent: '企业经营分析',
  breadcrumbCurrent: '集团经营监测',
  groupName: '科学城（广州）投资集团有限公司',
  periodLabel: '2025年12月',
  dateRangeLabel: '2021/06 - 2026/01',
  compareMonthLabel: '2025年11月',
};

const groupScreenKpis = {
  kpis: [
    {
      key: 'totalAssets',
      title: '总资产',
      variant: 'primary' as const,
      value: '1744.90',
      unit: '亿元',
      prefix: '¥',
      yoyLabel: '同比',
      yoyUp: true,
      yoyPercent: '12.56%',
    },
    {
      key: 'revenue',
      title: '营业收入',
      variant: 'default' as const,
      value: '130.29',
      unit: '亿元',
      prefix: '¥',
      yoyLabel: '同比',
      yoyUp: true,
      yoyPercent: '7.51%',
    },
    {
      key: 'netProfit',
      title: '净利润',
      variant: 'default' as const,
      value: '-45.44',
      unit: '亿元',
      prefix: '¥',
      yoyLabel: '同比',
      yoyDown: true,
      yoyPercent: '13.67%',
    },
    {
      key: 'fixedInvest',
      title: '固定资产投资额',
      variant: 'default' as const,
      value: '220.50',
      unit: '亿元',
      prefix: '¥',
      footnote: '预算值 999.00亿元',
    },
  ],
};

const groupScreenScatterChart = {
  series: [
    {
      name: '制造业',
      color: '#165dff',
      data: [
        [-14, 6],
        [-11, 9],
        [-16, 4],
        [-9, 11],
        [-12, 7],
      ] as [number, number][],
    },
    {
      name: '物业',
      color: '#14c9c9',
      data: [
        [-20, -3],
        [-22, -6],
        [-18, -8],
        [-17, -1],
      ] as [number, number][],
    },
    {
      name: '水务',
      color: '#3491fa',
      data: [
        [4, -10],
        [8, -12],
        [2, -14],
        [10, -9],
        [6, -11],
      ] as [number, number][],
    },
    {
      name: '投资',
      color: '#f7ba1e',
      data: [
        [18, 14],
        [22, 16],
        [16, 11],
        [20, 18],
        [24, 13],
      ] as [number, number][],
    },
    {
      name: '工程',
      color: '#00b42a',
      data: [
        [-2, 3],
        [2, 5],
        [-4, 7],
        [5, 2],
        [0, 6],
      ] as [number, number][],
    },
    {
      name: '贸易',
      color: '#f77234',
      data: [
        [24, -4],
        [20, -7],
        [26, -2],
        [22, -9],
      ] as [number, number][],
    },
    {
      name: '科技',
      color: '#722ed1',
      data: [
        [-24, 15],
        [-20, 18],
        [-22, 12],
        [-18, 16],
        [-26, 14],
      ] as [number, number][],
    },
  ],
};

/** 集团首屏图表 mock：各自独立接口，勿并入 getGroupScreenOperations */
const groupScreenMainLineChart = {
  xAxis: [...MAIN_LINE_X_AXIS],
  series: MAIN_LINE_SERIES_NAMES.map((name) => ({
    name,
    data: MAIN_LINE_MOCK_VALUES[name],
  })),
};

const groupScreenRoseChart = {
  categories: ['国际贸易', '产城融合', '数字经济', '先进制造', '信息技术', '环保水务'],
  items: [
    { value: 1, color: '#E86452' },
    { value: 182, color: '#68B8FF', name: '产城融合' },
    { value: 133, color: '#FFD666', name: '先进制造' },
    { value: 56, color: '#40D9D9', name: '环保水务' },
    { value: 1, color: '#4ECB73' },
    { value: 19, color: '#AB7DF5', name: '信息技术' },
  ],
};

const groupScreenBarCompareChart = {
  categories: ['国家区局', '科技板块', '现代服务', '金融保险', '产园综合', '现代农业'],
  yMax: 1000,
  series: [
    { name: '单期累计', data: [350, 480, 450, 850, 450, 280], color: '#c9cdd4' },
    { name: '去年同期', data: [650, 800, 680, 900, 520, 450], color: '#165dff' },
  ],
};

const groupScreenOperations = {
  assetNewCount: 29,
  assetExitCount: 147,
  donutCenterCount: 408,
  assetDonut: {
    legend: [
      { label: '全资公司', count: 92 },
      { label: '控股公司', count: 106 },
      { label: '参股公司', count: 172 },
    ],
    footnote: '(含存续经营及清理中企业)',
  },
  roseLabels: ['国际贸易', '环保水务', '数字经济', '先进制造', '产城融合', '信息技术'],
  sectionCompare: {
    monthAsset: '172621.00',
    monthAssetMom: '20.5%',
    monthAssetMomUp: true,
    monthAssetMomDown: false,
    dayProfit: '22686.00',
    dayProfitMom: '20.5%',
    dayProfitMomUp: true,
    dayProfitMomDown: false,
  },
  directSubs: {
    full: { count: 20, label: '全资企业' },
    control: { count: 16, label: '控股企业' },
    partial: { count: 18, label: '参股企业' },
  },
};

/** 聚合接口：月份范围 → 折线 + 玫瑰（一次请求） */
const groupScreenMonthRangeChartBundle = {
  mainLine: groupScreenMainLineChart,
  rose: groupScreenRoseChart,
};

/** 聚合接口：对比月 → 版块对比文案 + 柱图 + 散点（一次请求） */
const groupScreenCompareMonthBundle = {
  sectionCompare: groupScreenOperations.sectionCompare,
  barCompare: groupScreenBarCompareChart,
  scatterChart: groupScreenScatterChart,
};

/** 集团首屏「下属企业营收/利润排名」：mock 行数为 0（空表） */
const groupScreenRankings = {
  revenueRanking: [],
  profitRanking: [],
  revenueRankingQuarter: [],
  profitRankingQuarter: [],
};

// 资产负债表数据
const balanceSheetData = [
  { project: '货币资金', endValue: 35123.55, beginValue: 42568.12, changeRate: -17.49 },
  { project: '应收账款', endValue: 14562.32, beginValue: 12856.78, changeRate: 13.27 },
  { project: '存货', endValue: 6848.92, beginValue: 7235.41, changeRate: -5.34 },
  { project: '短期借款', endValue: 0, beginValue: 0, changeRate: 0 },
  { project: '一年内到期的非流动负债', endValue: 1361.09, beginValue: 1520.36, changeRate: -10.47 },
  { project: '流动负债合计', endValue: 14711.55, beginValue: 16825.33, changeRate: -12.56 },
  { project: '所有者权益合计', endValue: 63054.51, beginValue: 77632.48, changeRate: -18.78 },
];

// 利润表数据
const profitStatementData = [
  { project: '营业收入', currentValue: 5536.19, yearTotal: 52758.09, revenueRatio: '100.00%' },
  { project: '营业成本', currentValue: 4756.67, yearTotal: 45326.85, revenueRatio: '85.92%' },
  { project: '销售毛利率', currentValue: '14.08%', yearTotal: '14.08%', revenueRatio: '-' },
  { project: '管理费用', currentValue: 489.51, yearTotal: 4662.18, revenueRatio: '8.84%' },
  { project: '财务费用', currentValue: -6.13, yearTotal: -58.35, revenueRatio: '-0.11%' },
  { project: '研发费用', currentValue: 0, yearTotal: 0, revenueRatio: '0.00%' },
  { project: '净利润', currentValue: 499.16, yearTotal: 4755.52, revenueRatio: '9.02%' },
];

// 盈利能力数据
const profitabilityData = {
  tabName: '盈利能力',
  indicators: [
    {
      name: '净资产收益率（ROE）',
      formula: '净利润/平均净资产',
      substitution: '4,991,594.86 / 630,545,142.95',
      value: '0.79%',
      progress: 8,
    },
    {
      name: '销售毛利率',
      formula: '(营业收入-营业成本)/营业收入',
      substitution: '(55,361,935.80 - 47,566,658.85) / 55,361,935.80',
      value: '14.08%',
      progress: 14,
    },
    {
      name: '销售净利率',
      formula: '净利润/营业收入',
      substitution: '4,991,594.86 / 55,361,935.80',
      value: '9.02%',
      progress: 9,
    },
    {
      name: '成本费用利润率',
      formula: '利润总额/成本费用总额',
      substitution: '4,991,594.86 / 52,710,482.57',
      value: '9.47%',
      progress: 9,
    },
    {
      name: '期间费用率',
      formula: '(销售费用+管理费用+财务费用) /营业收入',
      substitution: '(0 + 4,895,098.54 - 61,255.17) / 55,361,935.80',
      value: '8.73%',
      progress: 9,
    },
    {
      name: '研发费用率',
      formula: '研发费用/营业收入',
      substitution: '',
      value: '0%',
      progress: 0,
    },
  ],
  chartTitle: '盈利能力趋势',
  chartXAxis: ['6月', '7月', '8月', '9月', '10月', '11月'],
  chartSeries: [
    { name: '净资产收益率', data: [0.65, 0.72, 0.68, 0.75, 0.77, 0.79], color: '#1890ff' },
    { name: '销售毛利率', data: [13.5, 13.8, 14.2, 13.9, 14.0, 14.08], color: '#52c41a' },
    { name: '销售净利率', data: [8.2, 8.5, 8.8, 9.0, 8.9, 9.02], color: '#8c8c8c' },
    { name: '成本费用利润率', data: [8.8, 9.0, 9.2, 9.3, 9.4, 9.47], color: '#faad14' },
  ],
  alert: {
    type: 'error',
    title: '经营风险提示',
    content:
      '公司销售毛利率仅 14.08%，期间费用率达 8.73%，显示主营业务毛利空间较窄、费用管控压力较高；同时净资产收益率仅 0.79%，资本获利能力较弱，整体盈利能力处于较低水平。后续若在毛利拓展与费用精细化管理方面适度发力，盈利能力有望逐步提升。',
  },
};

// 偿债能力数据
const solvencyData = {
  tabName: '偿债能力',
  indicators: [
    {
      name: '流动比率',
      formula: '流动资产/流动负债',
      substitution: '545,776,184.52 / 147,115,502.76',
      value: '3.71%',
      progress: 37,
    },
    {
      name: '速动比率',
      formula: '(流动资产-存货)/流动负债',
      substitution: '(545,776,184.52 - 68,489,153.87) / 147,115,502.76',
      value: '3.25%',
      progress: 33,
    },
    {
      name: '资产负债率',
      formula: '总负债/总资产',
      substitution: '160,726,383.79 / 791,271,526.74',
      value: '20.31%',
      progress: 20,
    },
    {
      name: '利息保障倍数',
      formula: '(利润总额+利息费用)/利息费用',
      substitution: '利息费用为0，无利息支出，偿债压力极低',
      value: '',
      progress: 0,
    },
    {
      name: '短期债务占比',
      formula: '(短期借款 + 一年内到期非流动负债) /负债合计',
      substitution: '(0 + 13,610,881.03) / 160,726,383.79',
      value: '8.47%',
      progress: 8,
    },
    {
      name: '现金比率',
      formula: '货币资金/流动负债',
      substitution: '351,235,507.61 / 147,115,502.76',
      value: '2.39%',
      progress: 24,
    },
  ],
  chartTitle: '偿债能力趋势',
  chartXAxis: ['6月', '7月', '8月', '9月', '10月', '11月'],
  chartSeries: [
    { name: '流动比率', data: [3.45, 3.52, 3.58, 3.62, 3.68, 3.71], color: '#1890ff' },
    { name: '资产负债率', data: [22.5, 21.8, 21.3, 20.9, 20.5, 20.31], color: '#52c41a' },
    { name: '利息保障倍数', data: [0, 0, 0, 0, 0, 0], color: '#8c8c8c' },
  ],
  alert: {
    type: 'warning',
    title: '经营关注提示',
    content:
      '目前公司流动比率 3.71、速动比率 3.25、现金比率 2.39，短期偿债资金储备较为充足；资产负债率 20.31%、短期债务占比 8.47%，整体负债水平处于较低区间，且无利息支出压力，偿债能力暂未显现风险。后续持续保持资金流动性的合理配置，可进一步巩固当前稳健的偿债状态。',
  },
};

// 营运能力数据
const operationData = {
  tabName: '营运能力',
  indicators: [
    {
      name: '应收账款周转率',
      formula: '营业收入/平均应收账款',
      substitution: '55,361,935.80 / 140,622,089.11',
      value: '0.39 次/年',
      progress: 4,
    },
    {
      name: '存货周转率',
      formula: '营业成本/平均存货',
      substitution: '47,566,658.85 / 74,372,916.74',
      value: '0.64 次/年',
      progress: 6,
    },
    {
      name: '流动资产周转率',
      formula: '营业收入/平均流动资产',
      substitution: '(545,776,184.52 + 728,188,337.40) / 2',
      value: '0.09 次/年',
      progress: 1,
    },
    {
      name: '总资产周转率',
      formula: '营业收入/平均总资产',
      substitution: '55,361,935.80 / 906,051,639.03',
      value: '0.06 次/年',
      progress: 1,
    },
    {
      name: '应收账款周转',
      formula: '平均应收账款 * 365天 / 销售收入',
      substitution: '140,622,089.11 * 365 / 55,361,935.80',
      value: '935.9 天',
      progress: 95,
    },
    {
      name: '存货周转',
      formula: '(平均存货 / 销售成本) * 365天',
      substitution: '(74,372,916.74 / 47,566,658.85) * 365',
      value: '570.3 天',
      progress: 57,
    },
  ],
  chartTitle: '营运能力趋势',
  chartXAxis: ['6月', '7月', '8月', '9月', '10月', '11月'],
  chartSeries: [
    { name: '应收账款周转率(次/年)', data: [0.35, 0.36, 0.37, 0.38, 0.39, 0.39], color: '#1890ff' },
    { name: '存货周转率(次/年)', data: [0.58, 0.6, 0.61, 0.62, 0.63, 0.64], color: '#52c41a' },
    { name: '总资产周转率(次/年)', data: [0.05, 0.05, 0.06, 0.06, 0.06, 0.06], color: '#8c8c8c' },
  ],
  alert: {
    type: 'error',
    title: '经营风险提示',
    content:
      '当前公司应收账款周转率 0.39 次 / 年、周转天数 935.9 天，存货周转率 0.64 次 / 年、周转天数 570.3 天，流动资产及总资产周转率也处于较低水平，显示资产运营效率尚有较大提升空间。后续若在应收账款回款节奏、存货周转速度方面优化管理，有望进一步盘活资产，提升整体营运效能。',
  },
};

// 发展能力数据
const developmentData = {
  tabName: '发展能力',
  indicators: [
    {
      name: '营业收入增长率',
      formula: '(本期营业收入-上期营业收入)/上期营业收入',
      substitution: '(527,580,896.42 - 694,096,087.84) / 694,096,087.84',
      value: '-23.99%',
      progress: 0,
    },
    {
      name: '净利润增长率',
      formula: '(本期净利润-上期净利润)/上期净利润',
      substitution: '(-5,054,203.71 - (-13,777,342.45)) / (-13,777,342.45)',
      value: '-63.31%',
      progress: 0,
    },
    {
      name: '总资产增长率',
      formula: '(期末总资产-期初总资产)/期初总资产',
      substitution: '(791,271,526.74 - 1,020,831,751.32) / 1,020,831,751.32',
      value: '-22.49%',
      progress: 0,
    },
    {
      name: '资本积累率',
      formula: '(期末所有者权益-期初所有者权益)/期初所有者权益',
      substitution: '(630,545,142.95 - 776,324,751.13) / 776,324,751.13',
      value: '-18.78%',
      progress: 0,
    },
    {
      name: '近6月营收复合增长率',
      formula: '因缺少近 6 个月分月营收数据，暂无法计算',
      substitution: '',
      value: '',
      progress: 0,
    },
    {
      name: '研发投入增长率',
      formula: '研发投入未发生',
      substitution: '',
      value: '',
      progress: 0,
    },
    {
      name: '运营现金月消耗',
      formula:
        '-(净利润 + 折旧 + 摊销 + 资产减值损失 + 计提利息 - 公允价值变动收益 + 其他非现金费用 - 应收账款增量 + 应付账款增量) / 周期月数',
      substitution:
        '-(-5,054,203.71 + 2,400,000 + 800,000 + 950,000 + 0 - 0 + 120,000 - 17,055,400 + 0) / 12',
      value: '1,486,633.64 元/月',
      progress: 0,
    },
    {
      name: '未来保障情况',
      formula: '当期货币资金 / 运营现金月消耗',
      substitution: '351,235,500.00 / 1,486,633.64',
      value: '236.25 个月',
      progress: 0,
    },
  ],
  chartTitle: '发展能力趋势',
  chartXAxis: ['6月', '7月', '8月', '9月', '10月', '11月'],
  chartSeries: [
    { name: '营业收入增长率', data: [-18.5, -20.2, -21.8, -22.5, -23.2, -23.99], color: '#1890ff' },
    { name: '净利润增长率', data: [-55.2, -58.6, -60.1, -61.5, -62.8, -63.31], color: '#52c41a' },
    { name: '总资产增长率', data: [-16.8, -18.5, -19.8, -20.9, -21.8, -22.49], color: '#8c8c8c' },
  ],
  alert: {
    type: 'error',
    title: '经营风险提示',
    content:
      '目前公司营业收入、总资产等规模指标呈现阶段性收缩，营业收入增长率为 - 23.99%、总资产增长率为 - 22.49%，资本积累速度也有所放缓；净利润虽较上期减亏，但整体仍处于负增长区间。后续若能在市场拓展、资产运营效率方面逐步发力，有望推动规模与盈利的企稳回升。',
  },
};

// 能力数据映射
const capabilityDataMap: Record<string, any> = {
  profitability: profitabilityData,
  solvency: solvencyData,
  operation: operationData,
  development: developmentData,
};

export default [
  {
    url: '/api/business-monitor/getGroupScreenMeta',
    timeout: 100,
    method: 'get',
    response: () => resultSuccess(groupScreenMeta),
  },
  {
    url: '/api/business-monitor/getGroupScreenKpis',
    timeout: 100,
    method: 'get',
    response: () => resultSuccess(groupScreenKpis),
  },
  {
    url: '/api/business-monitor/getGroupScreenOperations',
    timeout: 100,
    method: 'get',
    response: ({ query }) => {
      void query?.compareMonth;
      return resultSuccess(groupScreenOperations);
    },
  },
  {
    url: '/api/business-monitor/getGroupScreenRankings',
    timeout: 100,
    method: 'get',
    response: () => resultSuccess(groupScreenRankings),
  },
  {
    url: '/api/business-monitor/getGroupScreenMainLineChart',
    timeout: 100,
    method: 'get',
    response: ({ query }) => {
      void query?.startMonth;
      void query?.endMonth;
      return resultSuccess(groupScreenMainLineChart);
    },
  },
  {
    url: '/api/business-monitor/getGroupScreenRoseChart',
    timeout: 100,
    method: 'get',
    response: ({ query }) => {
      void query?.startMonth;
      void query?.endMonth;
      return resultSuccess(groupScreenRoseChart);
    },
  },
  {
    url: '/api/business-monitor/getGroupScreenBarCompare',
    timeout: 100,
    method: 'get',
    response: ({ query }) => {
      void query?.compareMonth;
      return resultSuccess(groupScreenBarCompareChart);
    },
  },
  {
    url: '/api/business-monitor/getGroupScreenScatterChart',
    timeout: 100,
    method: 'get',
    response: ({ query }) => {
      void query?.compareMonth;
      return resultSuccess(groupScreenScatterChart);
    },
  },
  {
    url: '/api/business-monitor/getGroupScreenMonthRangeChartBundle',
    timeout: 100,
    method: 'get',
    response: ({ query }) => {
      void query?.startMonth;
      void query?.endMonth;
      return resultSuccess(groupScreenMonthRangeChartBundle);
    },
  },
  {
    url: '/api/business-monitor/getGroupScreenCompareMonthBundle',
    timeout: 100,
    method: 'get',
    response: ({ query }) => {
      void query?.compareMonth;
      return resultSuccess(groupScreenCompareMonthBundle);
    },
  },
  // 获取经营监测列表（集团首屏投资企业表）
  {
    url: '/api/business-monitor/getList',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      const {
        keyword,
        industry,
        enterpriseCategory,
        managementLevel,
        current: qCurrent,
        page,
        size: qSize,
      } = query;
      const current = Number(qCurrent ?? page ?? 1) || 1;
      const size = Number(qSize ?? 10) || 10;
      let list = updateFavoriteInData([...investmentFlatList]);

      if (keyword) {
        list = filterInvestmentTreeByKeyword(list, String(keyword));
      }
      if (industry) {
        list = filterInvestmentTreeByIndustry(list, String(industry));
      }
      if (enterpriseCategory) {
        list = filterInvestmentTreeByCategory(list, String(enterpriseCategory));
      }
      if (managementLevel) {
        list = filterInvestmentTreeByManagementLevel(list, String(managementLevel));
      }

      const total = list.length;
      const offset = (current - 1) * size;
      const records = list.slice(offset, offset + size);

      return resultSuccess({
        records,
        total,
        current,
        size,
      });
    },
  },
  // 切换收藏
  {
    url: '/api/business-monitor/toggleFavorite',
    timeout: 200,
    method: 'post',
    response: ({ body, query }) => {
      const raw = body && Object.keys(body).length ? body : query;
      const id = raw?.id as string;
      const isFavorite = raw?.isFavorite as boolean;
      if (id != null) favoriteMap.set(id, isFavorite);
      return resultSuccess(true);
    },
  },
  // 获取行业选项
  {
    url: '/api/business-monitor/getIndustryOptions',
    timeout: 100,
    method: 'get',
    response: () => {
      return resultSuccess(industryOptions);
    },
  },
  // 获取经营监测详情
  {
    url: '/api/business-monitor/getDetail',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      const { id } = query;
      const data = detailData[id] || detailData['inv-1'];
      return resultSuccess(data);
    },
  },
  // 历史经营情况 — 营业收入与净利润走势
  {
    url: '/api/business-monitor/getHistoryOperationChart',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      const id = String(query?.id ?? 'inv-1');
      const detail = detailData[id] || detailData['inv-1'];
      return resultSuccess({
        companyName: detail?.name ?? '广州三叶电机有限公司',
        months: historyOperationChartSeries.months,
        revenue: historyOperationChartSeries.revenue,
        netProfit: historyOperationChartSeries.netProfit,
      });
    },
  },
  // 历史经营页 — 经营基本面表格（服务端分页，数据见 mock/demo/history-operation-table-mock）
  {
    url: '/api/business-monitor/getHistoryOperationTable',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      void query?.id;
      const current = Number(query?.current ?? 1) || 1;
      const size = Number(query?.size ?? 10) || 10;
      const list = HISTORY_OPERATION_TABLE_MOCK;
      const total = list.length;
      const offset = (current - 1) * size;
      const records = list.slice(offset, offset + size);
      return resultSuccess({
        records,
        total,
        current,
        size,
      });
    },
  },
  // 历史经营详情 — 倒置折叠主要指标（数值矩阵）
  {
    url: '/api/business-monitor/getHistoryInvertedFoldableMain',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      void query?.id;
      return resultSuccess({ valueMatrix: buildInvertedFoldableValueMatrix() });
    },
  },
  {
    url: '/api/business-monitor/getHistoryInvertedFoldableBalanceSheet',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      void query?.id;
      return resultSuccess({ valueMatrix: buildBalanceSheetValueMatrix() });
    },
  },
  {
    url: '/api/business-monitor/getHistoryInvertedFoldableProfit',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      void query?.id;
      return resultSuccess({ valueMatrix: buildProfitStatementValueMatrix() });
    },
  },
  {
    url: '/api/business-monitor/getHistoryInvertedFoldableCashFlow',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      void query?.id;
      return resultSuccess({ valueMatrix: buildCashFlowValueMatrix() });
    },
  },
  // 获取月度选项
  {
    url: '/api/business-monitor/getMonthOptions',
    timeout: 100,
    method: 'get',
    response: () => {
      return resultSuccess(monthOptions);
    },
  },
  // 获取资产负债表数据
  {
    url: '/api/business-monitor/getBalanceSheet',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess(balanceSheetData);
    },
  },
  // 获取利润表数据
  {
    url: '/api/business-monitor/getProfitStatement',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess(profitStatementData);
    },
  },
  // 获取能力分析数据
  {
    url: '/api/business-monitor/getCapabilityData',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      const { tab = 'profitability' } = query;
      const data = capabilityDataMap[tab] || profitabilityData;
      return resultSuccess(data);
    },
  },
  // 获取企业经营情况数据
  {
    url: '/api/business-monitor/getBusinessOperation',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      const granularity = query?.granularity || 'month';

      /**
       * 数据设计原则：
       * - 流量指标（损益表、现金流）：月度 ~480-640万/月，季度 ~1500-1700万/季（月度之和），年度 ~6000-7000万/年（月度全年之和）
       * - 存量指标（资产负债表期末值）：各粒度呈同一量级的期末余额，反映时间点余额
       * - 2025Q1/Q2 和月度数据直接对应（Q1=1月+2月+3月，Q2=4月+5月+6月）
       */

      // ─── 月度固定数据（13个月：2024-12 ~ 2025-12）───
      const monthXAxis = [
        '2024-12',
        '2025-01',
        '2025-02',
        '2025-03',
        '2025-04',
        '2025-05',
        '2025-06',
        '2025-07',
        '2025-08',
        '2025-09',
        '2025-10',
        '2025-11',
        '2025-12',
      ];
      const monthData: Record<string, number[]> = {
        // 流量指标（万元/月）
        totalRevenue: [520, 480, 510, 545, 530, 560, 580, 595, 575, 610, 625, 600, 640],
        parentNetProfit: [390, 365, 380, 406, 397, 418, 432, 445, 428, 456, 469, 450, 478],
        operatingCost: [445, 412, 435, 465, 452, 478, 494, 508, 490, 519, 531, 510, 544],
        grossProfit: [75, 68, 75, 80, 78, 82, 86, 87, 85, 91, 94, 90, 96],
        adminExpense: [44, 42, 45, 47, 46, 49, 50, 52, 50, 53, 55, 52, 56],
        rdExpense: [11, 10, 11, 12, 12, 13, 13, 14, 13, 14, 15, 14, 15],
        financeExpense: [-4, -3, -3, -4, -3, -4, -3, -4, -3, -4, -3, -4, -3],
        salesExpense: [18, 17, 18, 20, 19, 21, 21, 22, 21, 22, 23, 22, 24],
        operatingCashFlow: [110, 105, 112, 120, 116, 125, 128, 132, 126, 135, 138, 131, 140],
        investCashFlow: [-75, -72, -76, -80, -78, -82, -84, -86, -82, -88, -90, -85, -92],
        // 存量指标（万元，期末余额）
        totalLiability: [180, 182, 183, 185, 184, 186, 187, 188, 187, 189, 190, 189, 191],
        parentEquity: [170, 172, 173, 175, 174, 176, 177, 178, 177, 179, 180, 179, 181],
        receivable: [155, 157, 158, 160, 159, 162, 163, 165, 163, 167, 168, 166, 170],
        inventory: [65, 66, 67, 68, 68, 69, 70, 71, 70, 72, 73, 72, 74],
        fixedAsset: [93, 93, 94, 95, 95, 96, 96, 97, 97, 98, 98, 99, 99],
        monetaryFund: [340, 344, 347, 352, 349, 355, 358, 362, 357, 365, 368, 363, 372],
      };

      // ─── 季度固定数据（8季度：2023Q3 ~ 2025Q2）───
      // 流量指标 = 对应3个月之和；2025Q1=1+2+3月之和，2025Q2=4+5+6月之和（与月度完全对应）
      // 存量指标 = 各季末余额
      const quarterXAxis = [
        '2023Q3',
        '2023Q4',
        '2024Q1',
        '2024Q2',
        '2024Q3',
        '2024Q4',
        '2025Q1',
        '2025Q2',
      ];
      const quarterData: Record<string, number[]> = {
        // 流量指标（万元/季），后两季直接由月度加总
        totalRevenue: [1380, 1440, 1480, 1540, 1580, 1630, 1535, 1670],
        parentNetProfit: [1023, 1068, 1102, 1143, 1174, 1210, 1151, 1247],
        operatingCost: [1185, 1235, 1265, 1300, 1330, 1368, 1312, 1424],
        grossProfit: [195, 207, 213, 220, 228, 238, 223, 246],
        adminExpense: [120, 126, 129, 133, 137, 142, 134, 145],
        rdExpense: [27, 29, 30, 32, 34, 36, 33, 38],
        financeExpense: [-10, -10, -10, -10, -10, -10, -10, -10],
        salesExpense: [50, 52, 54, 56, 58, 60, 55, 61],
        operatingCashFlow: [290, 310, 320, 330, 340, 350, 337, 369],
        investCashFlow: [-210, -222, -228, -235, -242, -248, -228, -244],
        // 存量指标（万元，季末余额）
        totalLiability: [175, 178, 180, 182, 184, 186, 185, 186],
        parentEquity: [165, 168, 170, 172, 174, 176, 175, 176],
        receivable: [148, 151, 154, 157, 160, 163, 160, 163],
        inventory: [61, 63, 64, 65, 67, 68, 67, 69],
        fixedAsset: [90, 91, 92, 93, 94, 95, 95, 96],
        monetaryFund: [320, 328, 336, 344, 349, 355, 347, 358],
      };

      // ─── 年度固定数据（5年：2020 ~ 2024）───
      // 流量指标 = 全年12个月之和（≈月均值×12）；存量指标 = 年末余额
      const yearXAxis = ['2020', '2021', '2022', '2023', '2024'];
      const yearData: Record<string, number[]> = {
        // 流量指标（万元/年）
        totalRevenue: [5200, 5580, 5830, 6060, 6350],
        parentNetProfit: [3800, 4100, 4330, 4580, 4880],
        operatingCost: [4450, 4760, 4970, 5160, 5420],
        grossProfit: [750, 816, 858, 900, 942],
        adminExpense: [428, 456, 472, 490, 512],
        rdExpense: [104, 116, 124, 132, 140],
        financeExpense: [-38, -40, -42, -43, -45],
        salesExpense: [180, 196, 206, 216, 228],
        operatingCashFlow: [1050, 1128, 1180, 1244, 1320],
        investCashFlow: [-720, -768, -810, -852, -900],
        // 存量指标（万元，年末余额）
        totalLiability: [155, 162, 168, 176, 188],
        parentEquity: [145, 153, 160, 170, 178],
        receivable: [130, 138, 146, 153, 163],
        inventory: [54, 57, 60, 64, 68],
        fixedAsset: [80, 84, 88, 91, 95],
        monetaryFund: [280, 298, 312, 332, 352],
      };

      // 根据粒度选择对应数据
      let chartXAxis: string[];
      let seriesMap: Record<string, number[]>;
      if (granularity === 'quarter') {
        chartXAxis = quarterXAxis;
        seriesMap = quarterData;
      } else if (granularity === 'year') {
        chartXAxis = yearXAxis;
        seriesMap = yearData;
      } else {
        chartXAxis = monthXAxis;
        seriesMap = monthData;
      }

      return resultSuccess({
        indicators: [
          { label: '总资产', value: '7.9 亿元' },
          { label: '净资产收益率(ROE)', value: '12%' },
          { label: '累计营业收入', value: '5536 万元' },
          { label: '净利润', value: '499 万元' },
        ],
        // TODO: 胶囊标签数据由后端提供，当前为占位数据
        capsuleTags: [
          { label: '营业总收入', value: 'totalRevenue' },
          { label: '归母净利润', value: 'parentNetProfit' },
          { label: '营业成本', value: 'operatingCost' },
          { label: '销售毛利', value: 'grossProfit' },
          { label: '管理费用', value: 'adminExpense' },
          { label: '研发费用', value: 'rdExpense' },
          { label: '财务费用', value: 'financeExpense' },
          { label: '销售费用', value: 'salesExpense' },
          { label: '总负债', value: 'totalLiability' },
          { label: '归母权益', value: 'parentEquity' },
          { label: '经营现金流', value: 'operatingCashFlow' },
          { label: '投资现金流', value: 'investCashFlow' },
          { label: '应收账款', value: 'receivable' },
          { label: '存货', value: 'inventory' },
          { label: '固定资产', value: 'fixedAsset' },
          { label: '货币资金', value: 'monetaryFund' },
        ],
        defaultSelectedTags: ['totalRevenue', 'parentNetProfit'],
        chartXAxis,
        chartSeries: [
          {
            name: '营业总收入',
            key: 'totalRevenue',
            data: seriesMap.totalRevenue,
            color: '#1890ff',
          },
          {
            name: '归母净利润',
            key: 'parentNetProfit',
            data: seriesMap.parentNetProfit,
            color: '#ff4d4f',
          },
          {
            name: '营业成本',
            key: 'operatingCost',
            data: seriesMap.operatingCost,
            color: '#faad14',
          },
          { name: '销售毛利', key: 'grossProfit', data: seriesMap.grossProfit, color: '#722ed1' },
          { name: '管理费用', key: 'adminExpense', data: seriesMap.adminExpense, color: '#eb2f96' },
          { name: '研发费用', key: 'rdExpense', data: seriesMap.rdExpense, color: '#13c2c2' },
          {
            name: '财务费用',
            key: 'financeExpense',
            data: seriesMap.financeExpense,
            color: '#f5222d',
          },
          { name: '销售费用', key: 'salesExpense', data: seriesMap.salesExpense, color: '#a0d911' },
          {
            name: '总负债',
            key: 'totalLiability',
            data: seriesMap.totalLiability,
            color: '#52c41a',
          },
          { name: '归母权益', key: 'parentEquity', data: seriesMap.parentEquity, color: '#000000' },
          {
            name: '经营现金流',
            key: 'operatingCashFlow',
            data: seriesMap.operatingCashFlow,
            color: '#2f54eb',
          },
          {
            name: '投资现金流',
            key: 'investCashFlow',
            data: seriesMap.investCashFlow,
            color: '#fa8c16',
          },
          { name: '应收账款', key: 'receivable', data: seriesMap.receivable, color: '#597ef7' },
          { name: '存货', key: 'inventory', data: seriesMap.inventory, color: '#36cfc9' },
          { name: '固定资产', key: 'fixedAsset', data: seriesMap.fixedAsset, color: '#9254de' },
          { name: '货币资金', key: 'monetaryFund', data: seriesMap.monetaryFund, color: '#73d13d' },
        ],
      });
    },
  },
  // 获取资产负债结构分析数据
  {
    url: '/api/business-monitor/getAssetStructure',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess({
        assetItems: [
          { name: '货币资金', value: 40 },
          { name: '应收账款', value: 21 },
          { name: '存货', value: 17 },
          { name: '固定资产', value: 13 },
          { name: '其他资产', value: 9 },
        ],
        liabilityItems: [
          { name: '应付账款', value: 31 },
          { name: '短期借款', value: 1 },
          { name: '一年内到期负债', value: 13 },
          { name: '其他负债', value: 49 },
        ],
      });
    },
  },
  // 获取利润趋势数据
  {
    url: '/api/business-monitor/getProfitTrend',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      const granularity = query?.granularity || 'month';

      let xAxis: string[];
      let revenueData: number[];
      let profitData: number[];

      if (granularity === 'quarter') {
        xAxis = ['Q1', 'Q2', 'Q3', 'Q4'];
        revenueData = [1800, 2100, 1950, 2300];
        profitData = [850, 1100, 900, 1200];
      } else if (granularity === 'year') {
        xAxis = ['2021', '2022', '2023', '2024', '2025'];
        revenueData = [5200, 5800, 6100, 6500, 5536];
        profitData = [2800, 3200, 3500, 3900, 3400];
      } else {
        xAxis = ['6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        revenueData = [600, 200, 300, 460, 350, 450, 550];
        profitData = [400, -150, 150, 380, 280, 300, 400];
      }

      return resultSuccess({
        xAxis,
        series: [
          {
            name: '营业收入',
            data: revenueData,
            color: '#1890ff',
          },
          {
            name: '净利润',
            data: profitData,
            color: '#52c41a',
          },
        ],
      });
    },
  },
] as MockMethod[];
