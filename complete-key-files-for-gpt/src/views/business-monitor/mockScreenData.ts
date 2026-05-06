/**
 * 经营监测首屏 — 纯前端 mock（不接接口）
 */

import type { BusinessMonitorListItem } from '@/api/business-monitor/model';

/** 营收/利润排名表行（较上月：上升红、下降绿） */
export interface MonitorRankingRow {
  id: string;
  rank: number;
  name: string;
  changeRank: number;
  changeDirection: 'up' | 'down';
  amount: number;
}

export const mockBusinessMonitorScreen = {
  meta: {
    breadcrumbParent: '企业经营分析',
    breadcrumbCurrent: '集团经营监测',
    groupName: '科学城（广州）投资集团有限公司',
    periodLabel: '2025年12月',
    dateRangeLabel: '2021/06 - 2026/01',
    compareMonthLabel: '2025年11月',
    assetNewCount: 29,
    assetExitCount: 147,
    donutCenterCount: 408,
  },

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

  assetDonut: {
    segments: [
      { color: '#0052D9', dash: '22 100', offset: 0 },
      { color: '#BDC8D3', dash: '26 100', offset: -22 },
      { color: '#0091FF', dash: '42 100', offset: -48 },
    ],
    legend: [
      /* 与 segments 色值一致；勿用 Tailwind 类名字符串，否则 JIT 不会生成对应样式 */
      { label: '全资公司', color: '#0052D9', count: 92 },
      { label: '控股公司', color: '#BDC8D3', count: 106 },
      { label: '参股公司', color: '#0091FF', count: 172 },
    ],
    footnote: '(含存续经营及清理中企业)',
  },

  roseLabels: [
    { color: '#3FA9FF', text: '国际贸易' },
    { color: '#36CBCB', text: '环保水务' },
    { color: '#4ECB73', text: '数字经济' },
    { color: '#FBD437', text: '先进制造' },
    { color: '#F2637B', text: '产城融合' },
    { color: '#975FE4', text: '信息技术' },
  ],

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

  /** 排名 mock：空表（0 行） */
  revenueRanking: [] satisfies MonitorRankingRow[],

  profitRanking: [] satisfies MonitorRankingRow[],

  /** 季度维度排名（mock，与月份数据区分展示） */
  revenueRankingQuarter: [] satisfies MonitorRankingRow[],

  profitRankingQuarter: [] satisfies MonitorRankingRow[],

  /** 投资企业表 mock 总条数：0（空表） */
  investmentTotal: 0,
  investmentPageSize: 6,
};

/** 投资企业概况 — 分页 total 与 mock 中 investmentTotal 一致 */
export type InvestmentEnterpriseRow = BusinessMonitorListItem;

const investmentSeedRows: InvestmentEnterpriseRow[] = [
  {
    id: 'inv-1',
    name: '广州科城光电科技有限公司',
    monitorLevel: 'normal',
    shareRatio: '7.33%',
    industry: '制造业',
    paidIn: '1000万美元',
    regCapital: '1000万美元',
    status: '正常经营',
    totalAssets: '78293',
    debtRatio: '12',
    revenue: '5524',
    netProfit: '455',
    isFavorite: true,
  },
  {
    id: 'inv-2',
    name: '广州某某科技控股有限公司',
    monitorLevel: 'focus',
    shareRatio: '100%',
    industry: '服务业',
    paidIn: '1000万美元',
    regCapital: '1000万美元',
    status: '重组中',
    totalAssets: '12310',
    debtRatio: '2200',
    revenue: '1320',
    netProfit: '22115',
    isFavorite: true,
  },
  {
    id: 'inv-3',
    name: '百信统一有限公司',
    monitorLevel: 'normal',
    shareRatio: '85%',
    industry: 'XXXX',
    paidIn: '100000元',
    regCapital: 'XXXX',
    status: '存续',
    totalAssets: '1800',
    debtRatio: '400',
    revenue: '2740',
    netProfit: '8601',
    isFavorite: false,
  },
  {
    id: 'inv-4',
    name: '某某某控股(广州)投资管理有限公司',
    monitorLevel: 'normal',
    shareRatio: '100%',
    industry: 'XXXX',
    paidIn: '100000元',
    regCapital: '123.71万元',
    status: '正常运作',
    totalAssets: '51448',
    debtRatio: '-',
    revenue: '2486',
    netProfit: '6127',
    isFavorite: false,
  },
  {
    id: 'inv-5',
    name: 'XXXXXXXX有限公司',
    monitorLevel: 'focus',
    shareRatio: '70%',
    industry: 'XXXX',
    paidIn: '100000元',
    regCapital: 'XXXX',
    status: 'XXXX',
    totalAssets: 'XXXX',
    debtRatio: 'XXXX',
    revenue: 'XXXX',
    netProfit: 'XXXX',
    isFavorite: false,
  },
  {
    id: 'inv-6',
    name: 'XXXXXXXX有限公司',
    monitorLevel: 'focus',
    shareRatio: '30%',
    industry: 'XXXX',
    paidIn: '100000元',
    regCapital: 'XXXX',
    status: '注销',
    totalAssets: 'XXXX',
    debtRatio: 'XXXX',
    revenue: 'XXXX',
    netProfit: 'XXXX',
    isFavorite: false,
  },
];

/** 生成 100 条可分页数据（前 6 条与稿一致，其余循环占位） */
export function buildInvestmentEnterpriseList(): InvestmentEnterpriseRow[] {
  const out: InvestmentEnterpriseRow[] = [];
  for (let i = 0; i < mockBusinessMonitorScreen.investmentTotal; i++) {
    const seed =
      i < investmentSeedRows.length
        ? investmentSeedRows[i]!
        : investmentSeedRows[i % investmentSeedRows.length]!;
    out.push({
      ...seed,
      id: `inv-${i + 1}`,
      name: i < investmentSeedRows.length ? seed.name : `示例企业 ${i + 1}`,
    });
  }
  return out;
}

export type ScreenKpiItem = (typeof mockBusinessMonitorScreen.kpis)[number];
