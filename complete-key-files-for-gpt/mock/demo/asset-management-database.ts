import { MockMethod } from 'vite-plugin-mock';

import { resultSuccess, formatLocalDate, formatLocalDateTime } from '../_util';

import financialStatementResult from './financial-statement-result.json';

/** 行业选项（与 data.ts 一致） */
const industryOptions = [
  'software',
  'realestate',
  'manufacturing',
  'finance',
  'construction',
  'wholesale',
  'transport',
  'other',
];

/** 公告类型选项（与 data.ts 一致） */
const noticeTypeOptions = ['annual', 'semiannual', 'q1', 'q3', 'other'];

/** 生成指定范围内的随机日期（本地时区） */
function randomDate(start: Date, end: Date): string {
  const t = start.getTime() + Math.random() * (end.getTime() - start.getTime());
  return formatLocalDate(new Date(t));
}

/** 财务数据列表模拟数据 */
function generateFinancialDataList(): any[] {
  const names = ['广州三叶电机有限公司', '科城爱高智慧能源科技(广州)有限公司'];

  const reportStart = new Date('2023-01-01');
  const reportEnd = new Date('2025-02-10');

  return names.map((name, index) => {
    const id = String(index + 1);
    const monetaryFunds = Math.floor(Math.random() * 50000) + 5000;
    const accountsReceivable = Math.floor(Math.random() * 30000) + 2000;
    const prepaidAccounts = Math.floor(Math.random() * 5000) + 500;
    const otherReceivables = Math.floor(Math.random() * 8000) + 500;
    const totalLiabilities = Math.floor(Math.random() * 100000) + 20000;
    const netAssets = Math.floor(Math.random() * 80000) + 30000;
    const totalAssets = totalLiabilities + netAssets;
    const operatingRevenue = Math.floor(Math.random() * 150000) + 30000;
    const administrativeExpenses = Math.floor(Math.random() * 15000) + 3000;
    const netProfit = Math.floor(Math.random() * 25000) + 2000;
    const industry = industryOptions[index % industryOptions.length];
    const noticeType = noticeTypeOptions[index % noticeTypeOptions.length];
    const reportDate = randomDate(reportStart, reportEnd);

    return {
      id,
      enterpriseName: name,
      industry,
      noticeType,
      reportDate,
      monetaryFunds,
      monetaryFundsYoy: (Math.random() * 40 - 10).toFixed(2),
      accountsReceivable,
      accountsReceivableYoy: (Math.random() * 30 - 5).toFixed(2),
      prepaidAccounts,
      prepaidAccountsYoy: (Math.random() * 25 - 5).toFixed(2),
      otherReceivables,
      otherReceivablesYoy: (Math.random() * 20 - 10).toFixed(2),
      totalLiabilities,
      netAssets,
      totalAssets,
      operatingRevenue,
      administrativeExpenses,
      netProfit,
      isFavorite: Math.random() > 0.6,
    };
  });
}

const financialDataList = generateFinancialDataList();

/** 收藏状态缓存：id -> isFavorite，与 enterprise-archive 一致 */
const favoriteMap = new Map<string, boolean>();

function applyFavoriteState(list: any[]): any[] {
  return list.map((item: any) => ({
    ...item,
    isFavorite: favoriteMap.has(item.id) ? favoriteMap.get(item.id) : item.isFavorite,
  }));
}

function initFavoriteMap() {
  financialDataList.forEach((item: any) => {
    if (!favoriteMap.has(item.id)) {
      favoriteMap.set(item.id, !!item.isFavorite);
    }
  });
}
initFavoriteMap();

// ========== 财报上传轮询 Mock 全局状态 ==========

/** Mock 任务存储：taskId -> { startTime, pollCount, stepDurations } */
const mockTaskStore = new Map<
  string,
  { startTime: number; pollCount: number; stepDurations: number[] }
>();

/** 生成每步随机时长（6000~12000ms） */
function genStepDurations(count: number): number[] {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 6000 + 6000));
}
/** 最近一次上传开始时间（用于生产模式 Mock 的兼容性回退，因 createProdMockServer 不向 handler 传递 url） */
let lastUploadStartTime = 0;

/** Mock 进度步骤模板 */
const mockProgressSteps = [
  { key: 'upload', label: '上传文件', status: 'pending' as const },
  { key: 'parse', label: '解析文件内容', status: 'pending' as const },
  { key: 'recognize', label: 'AI/OCR 识别', status: 'pending' as const },
  { key: 'map', label: '智能字段映射', status: 'pending' as const },
  { key: 'output', label: '输出结果', status: 'pending' as const },
];

// ========== 预生成的资产负债表、报告详情、编辑历史数据 ==========

/** 资产负债表列表：按 id 存储，每个 id 对应 5 个报告期 */
const balanceSheetListById = new Map<string, any[]>();

/** 利润表列表：按 id 存储，每个 id 对应 5 个报告期 */
const incomeStatementListById = new Map<string, any[]>();

/** 现金流量表列表：按 id 存储，每个 id 对应 5 个报告期 */
const cashFlowStatementListById = new Map<string, any[]>();

/** 报告详情：按 reportId 存储 */
const reportDetailByReportId = new Map<string, any>();

/** 编辑历史：按 reportId 存储 */
const editHistoryByReportId = new Map<string, any[]>();

function initBalanceSheetAndReportData() {
  const reportPeriods = ['2024-09-30', '2024-06-30', '2024-03-31', '2023-12-31', '2023-09-30'];

  // 为每个财务数据 id (1-10) 预生成资产负债表列表
  for (let id = 1; id <= 10; id++) {
    const items = reportPeriods.map((reportPeriod, index) => {
      const totalAssets = 150000000 + id * 30000000 + index * 5000000;
      const totalLiabilities = Math.floor(totalAssets * (0.35 + index * 0.05));
      const totalShareholdersEquity = totalAssets - totalLiabilities;
      const debtToAssetRatio = Number(((totalLiabilities / totalAssets) * 100).toFixed(2));
      const reportDate = formatLocalDate(
        new Date(new Date(reportPeriod).getTime() + (index + 1) * 15 * 24 * 60 * 60 * 1000),
      );

      return {
        id: `${id}-bs-${index + 1}`,
        reportPeriod,
        totalAssets,
        totalAssetsYoy: 5.2 + index * 2.1,
        fixedAssets: 25000000 + id * 2000000 + index * 1000000,
        monetaryFunds: 18000000 + id * 1500000 + index * 500000,
        monetaryFundsYoy: 3.8 + index * 1.5,
        accountsReceivable: 12000000 + id * 1000000 + index * 800000,
        accountsReceivableYoy: -2.1 + index * 1.2,
        inventory: 8000000 + id * 800000 + index * 500000,
        inventoryYoy: 4.5 + index * 0.8,
        totalLiabilities,
        totalLiabilitiesYoy: 8.3 + index * 1.5,
        accountsPayable: 10000000 + id * 800000 + index * 600000,
        accountsPayableYoy: 6.2 + index * 0.9,
        advancesFromCustomers: 5000000 + id * 400000 + index * 200000,
        advancesFromCustomersYoy: 12.1 + index * 0.5,
        totalShareholdersEquity,
        totalShareholdersEquityYoy: -1.5 + index * 2.0,
        debtToAssetRatio,
        reportDate,
      };
    });
    balanceSheetListById.set(String(id), items);

    // 为每个 reportId 预生成报告详情和编辑历史
    items.forEach((item, idx) => {
      const reportId = item.id;
      const reportDetail = {
        editCount: 3 + idx + id,
        lastEditTime: `2025-01-${10 + idx} 14:${20 + idx}:00`,
        lastEditPerson: ['张三', '李四', '王五', '赵六', '钱七'][id % 5],
        lastEditSummary: ['修正期末金额', '补充年初数据', '核对行次与项目名', '更新财务报表列表'][
          idx % 4
        ],
        lastEditVersion: `V${id}${idx}AB2C3`,
        filePath: 'https://img.kevinpetertech.com/image/20260228/科城爱高财务报表202511.pdf',
        financialReportList: [
          {
            rowIndex: 1,
            itemName: '流动资产',
            periodEndAmount: 85000000 + id * 5000000,
            beginningAmount: 72000000 + id * 4000000,
          },
          {
            rowIndex: 2,
            itemName: '货币资金',
            periodEndAmount: 18000000 + id * 1500000,
            beginningAmount: 15200000 + id * 1200000,
          },
          {
            rowIndex: 3,
            itemName: '应收账款',
            periodEndAmount: 12000000 + id * 1000000,
            beginningAmount: 9800000 + id * 800000,
          },
          {
            rowIndex: 4,
            itemName: '存货',
            periodEndAmount: 8000000 + id * 800000,
            beginningAmount: 6500000 + id * 600000,
          },
          {
            rowIndex: 5,
            itemName: '非流动资产',
            periodEndAmount: 95000000 + id * 6000000,
            beginningAmount: 81000000 + id * 5000000,
          },
          {
            rowIndex: 6,
            itemName: '固定资产',
            periodEndAmount: 25000000 + id * 2000000,
            beginningAmount: 21800000 + id * 1800000,
          },
          {
            rowIndex: 7,
            itemName: '资产总计',
            periodEndAmount: 180000000 + id * 11000000,
            beginningAmount: 153000000 + id * 9000000,
          },
          {
            rowIndex: 8,
            itemName: '流动负债',
            periodEndAmount: 42000000 + id * 3000000,
            beginningAmount: 36500000 + id * 2500000,
          },
          {
            rowIndex: 9,
            itemName: '非流动负债',
            periodEndAmount: 21000000 + id * 1500000,
            beginningAmount: 18800000 + id * 1200000,
          },
          {
            rowIndex: 10,
            itemName: '负债合计',
            periodEndAmount: 63000000 + id * 4500000,
            beginningAmount: 55300000 + id * 3700000,
          },
          {
            rowIndex: 11,
            itemName: '所有者权益合计',
            periodEndAmount: 117000000 + id * 6500000,
            beginningAmount: 97700000 + id * 5300000,
          },
        ],
      };
      reportDetailByReportId.set(reportId, reportDetail);

      const editHistoryItems = [
        {
          version: 'v1ab2c3d',
          summary: '调整交易性金融资产、存货跌价损失等59项[AI生成]',
          editor: '松林',
          editTime: '2025-12-24 11:23',
          modificationStats: '59/59',
        },
        {
          version: 'v2ef4g5h',
          summary: '修正期末金额与年初数据[AI生成]',
          editor: '张三',
          editTime: '2025-12-21 08:23',
          modificationStats: '1/1',
        },
        {
          version: 'v3ij6k7l',
          summary: '补充财务报表项目[AI生成]',
          editor: '李四',
          editTime: '2025-12-20 11:23',
          modificationStats: '1/1',
        },
        {
          version: 'v4mn8o9p',
          summary: '调整交易性金融资产、存货跌价损失等59项[AI生成]',
          editor: '松林',
          editTime: '2025-12-12 08:23',
          modificationStats: '1/1',
        },
        {
          version: 'v5qr0s1t',
          summary: '修正期末金额与年初数据[AI生成]',
          editor: '张三',
          editTime: '2025-12-12 11:23',
          modificationStats: '1/1',
        },
      ];
      editHistoryByReportId.set(reportId, editHistoryItems);
    });
  }

  /** 利润表项目名称列表（按用户提供的顺序） */
  const incomeStatementItemNames = [
    '营业总收入',
    '营业总成本',
    '营业成本本期金额',
    '营业税金及附加',
    '销售费用',
    '管理费用',
    '研发费用本期金额',
    '财务费用',
    '其中：利息费用本期金额',
    '利息收入本期金额',
    '资产减值损失本期金额',
    '加：其他收益本期金额',
    '投资收益',
    '对联营企业和合营企业的投资收益',
    '公允价值变动收益（损失以"-"号填列）本期金额',
    '资产处置收益（损失以"-"号填列）本期金额',
    '营业利润',
    '营业外收入',
    '营业外支出',
    '利润总额',
    '所得税费用',
    '净利润',
    '归属于母公司所有者的净利润本期金额',
    '少数股东损益本期金额',
    '其他综合收益的税后净额本期金额',
    '不能重分类进损益的其他综合收益本期金额',
    '重新计算设定受益计划变动额本期金额',
    '权益法下不能转损益的其他综合收益本期金额',
    '......本期金额',
    '将重分类进损益的其他综合收益本期金额',
    '权益法下可转损益的其他综合收益本期金额',
    '可供出售金融资产公允价值变动损益本期金额',
    '持有至到期投资重分类为可供出售金融资产损益本期金额',
    '现金流量套期损益的有效部门本期金额',
    '外币财务报表折算差额本期金额',
    '......本期金额C39',
    '综合收益总额本期金额',
    '基本每股收益',
    '稀释每股收益',
    '营业总收入本年累计金额',
    '减：营业成本本年累计金额',
    '营业成本本年累计金额',
    '税金及附加本年累计金额',
    '销售费用本年累计金额',
    '管理费用本年累计金额',
    '研发费用本年累计金额',
    '财务费用本年累计金额',
    '其中：利息费用本年累计金额',
    '利息收入本年累计金额',
    '资产减值损失本年累计金额',
    '加：其他收益本年累计金额',
    '投资收益（损失以"-"号填列）本年累计金额',
    '其中：对联营企业和合营企业的投资收益本年累计金额',
    '公允价值变动收益（损失以"-"号填列）本年累计金额',
    '资产处置收益（损失以"-"号填列）本年累计金额',
    '营业利润（亏损以"-"号填列）本年累计金额',
    '加：营业外收入本年累计金额',
    '减：营业外支出本年累计金额',
    '利润总额（亏损总额以"-"号填列）本年累计金额',
    '减：所得税费用本年累计金额',
    '净利润（净亏损以"-"号填列）本年累计金额',
    '归属于母公司所有者的净利润本年累计金额',
    '少数股东损益本年累计金额',
    '其他综合收益的税后净额本年累计金额',
    '不能重分类进损益的其他综合收益本年累计金额',
    '重新计算设定受益计划变动额本年累计金额',
    '权益法下不能转损益的其他综合收益本年累计金额',
    '......本年累计金额',
    '将重分类进损益的其他综合收益本年累计金额',
    '权益法下可转损益的其他综合收益本年累计金额',
    '可供出售金融资产公允价值变动损益本年累计金额',
    '持有至到期投资重分类为可供出售金融资产损益本年累计金额',
    '现金流量套期损益的有效部门本年累计金额',
    '外币财务报表折算差额本年累计金额',
    '......本年累计金额D39',
    '综合收益总额本年累计金额',
    '基本每股收益本年累计金额',
    '稀释每股收益本年累计金额',
    '营业总收入上期金额',
    '营业收入上期金额',
    '营业成本上期金额',
    '营业税金及附加上期金额',
    '销售费用上期金额',
    '管理费用上期金额',
    '研发费用上期金额',
    '财务费用上期金额',
    '其中：利息费用上期金额',
    '利息收入上期金额',
    '资产减值损失上期金额',
    '加：其他收益上期金额',
    '投资收益上期金额',
    '对联营企业和合营企业的投资收益上期金额',
    '公允价值变动收益（损失以"-"号填列）上期金额',
    '资产处置收益（损失以"-"号填列）上期金额',
    '营业利润上期金额',
    '营业外收入上期金额',
    '营业外支出上期金额',
    '利润总额上期金额',
    '所得税费用上期金额',
    '净利润上期金额',
    '归属于母公司所有者的净利润上期金额',
    '少数股东损益上期金额',
    '其他综合收益的税后净额上期金额',
    '不能重分类进损益的其他综合收益上期金额',
    '重新计算设定受益计划变动额上期金额',
    '权益法下不能转损益的其他综合收益上期金额',
    '......上期金额',
    '将重分类进损益的其他综合收益上期金额',
    '权益法下可转损益的其他综合收益上期金额',
    '可供出售金融资产公允价值变动损益上期金额',
    '持有至到期投资重分类为可供出售金融资产损益上期金额',
    '现金流量套期损益的有效部门上期金额',
    '外币财务报表折算差额上期金额',
    '......上期金额D39',
    '综合收益总额上期金额',
    '基本每股收益',
    '稀释每股收益',
  ];

  /** 生成利润表 financialReportList（itemName 使用列表，金额随机） */
  function generateIncomeStatementFinancialReportList(
    id: number,
    index: number,
    operatingRevenue: number,
    _earningsPerShare: number,
  ): { rowIndex: number; itemName: string; periodEndAmount: number; beginningAmount: number }[] {
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    const randDecimal = (min: number, max: number, decimals = 2) =>
      Number((min + Math.random() * (max - min)).toFixed(decimals));
    const base = operatingRevenue * 0.001;
    return incomeStatementItemNames.map((itemName, i) => {
      const isEps = itemName.includes('每股收益');
      const periodEnd = isEps
        ? randDecimal(0.1, 2.5, 4)
        : rand(Math.floor(base * 0.01), Math.floor(base * 100));
      const beginning = isEps
        ? randDecimal(periodEnd * 0.8, periodEnd * 1.1, 4)
        : rand(Math.floor(periodEnd * 0.7), Math.floor(periodEnd * 1.2));
      return {
        rowIndex: i + 1,
        itemName,
        periodEndAmount: periodEnd,
        beginningAmount: beginning,
      };
    });
  }

  // 为每个财务数据 id (1-10) 预生成利润表列表
  for (let id = 1; id <= 10; id++) {
    const items = reportPeriods.map((reportPeriod, index) => {
      const operatingRevenue = 80000000 + id * 8000000 + index * 3000000;
      const operatingCost = Math.floor(operatingRevenue * (0.55 + index * 0.02));
      const grossProfit = operatingRevenue - operatingCost;
      const grossProfitMargin = Number(((grossProfit / operatingRevenue) * 100).toFixed(2));
      const salesExpenses = Math.floor(operatingRevenue * 0.08) + id * 100000;
      const administrativeExpenses = Math.floor(operatingRevenue * 0.06) + id * 80000;
      const rdExpenses = Math.floor(operatingRevenue * 0.05) + id * 60000;
      const financialExpenses = (id % 3 === 0 ? 1 : -1) * (500000 + id * 50000);
      const fourFeeTotal = salesExpenses + administrativeExpenses + rdExpenses + financialExpenses;
      const expenseRatio = Number(((fourFeeTotal / operatingRevenue) * 100).toFixed(2));
      const netProfit = grossProfit - fourFeeTotal + id * 200000;
      const netProfitMargin = Number(((netProfit / operatingRevenue) * 100).toFixed(2));
      const deductedNetProfit = netProfit * (0.92 + Math.random() * 0.08);
      const netProfitAttributableToParent = netProfit * (0.95 + Math.random() * 0.05);
      const totalShares = 100000000 + id * 5000000;
      const earningsPerShare = Number((netProfitAttributableToParent / totalShares).toFixed(4));

      const item = {
        id: `${id}-is-${index + 1}`,
        reportPeriod,
        operatingRevenue,
        grossProfitMargin,
        netProfitMargin,
        deductedNetProfit: Math.round(deductedNetProfit),
        salesExpenses,
        administrativeExpenses,
        rdExpenses,
        financialExpenses,
        expenseRatio,
        netProfitAttributableToParent: Math.round(netProfitAttributableToParent),
        earningsPerShare,
      };
      // 利润表报告详情
      const incomeReportDetail = {
        editCount: 2 + index + id,
        lastEditTime: `2025-01-${12 + index} 10:${30 + index}:00`,
        lastEditPerson: ['张三', '李四', '王五'][id % 3],
        lastEditSummary: ['修正营业收入', '更新费用数据', '核对利润指标'][index % 3],
        lastEditVersion: `V${id}${index}IS2C3`,
        filePath: 'https://img.kevinpetertech.com/image/20260228/科城爱高财务报表202511.pdf',
        financialReportList: generateIncomeStatementFinancialReportList(
          id,
          index,
          operatingRevenue,
          earningsPerShare,
        ),
      };
      reportDetailByReportId.set(item.id, incomeReportDetail);
      editHistoryByReportId.set(item.id, [
        {
          version: 'v1is2c3d',
          summary: '修正利润表数据[AI生成]',
          editor: '张三',
          editTime: '2025-12-20 11:23',
          modificationStats: '11/11',
        },
        {
          version: 'v2is4e5f',
          summary: '更新营业收入与费用[AI生成]',
          editor: '李四',
          editTime: '2025-12-18 09:15',
          modificationStats: '5/5',
        },
      ]);
      return item;
    });
    incomeStatementListById.set(String(id), items);
  }

  /** 现金流量表项目名称列表（按用户提供的顺序） */
  const cashFlowStatementItemNames = [
    '销售商品、提供劳务收到的现金本月数',
    '△客户存款和同业存放款项净增加额本月数',
    '△向中央银行借款净增加额本月数',
    '△向其他金融机构拆入资金净增加额本月数',
    '△收到原保险合同保费取得的现金本月数',
    '△收到再保业务现金净额本月数',
    '△保户储金及投资款净增加额本月数',
    '△处置以公允价值计量且其变动计入当期损益的金融资产净增加额本月数',
    '△收取利息、手续费及佣金的现金本月数',
    '△拆入资金净增加额本月数',
    '△回购业务资金净增加额本月数',
    '△代理买卖证券收到的现金净额本月数',
    '收到的税费返还本月数',
    '收到其他与经营活动有关的现金本月数',
    '经营活动现金流入小计本月数',
    '购买商品、接受劳务支付的现金本月数',
    '△客户贷款及垫款净增加额本月数',
    '△存放中央银行和同业款项净增加额本月数',
    '△支付原保险合同赔付款项的现金本月数',
    '△拆出资金净增加额本月数',
    '△支付利息、手续费及佣金的现金本月数',
    '△支付保单红利的现金本月数',
    '支付给职工及为职工支付的现金本月数',
    '支付的各项税费本月数',
    '支付其他与经营活动有关的现金本月数',
    '经营活动现金流出小计本月数',
    '经营活动产生的现金流量净额本月数',
    '吸收投资收到的现金本月数C39',
    '其中：子公司吸收少数股东投资收到的现金本月数C40',
    '其他本月数',
    '分配股利、利润或偿付利息支付的现金本月数C42',
    '其中：子公司支付给少数股东的股利、利润本月数C43',
    '其他本月数C44',
    '受限资金本月数',
    '销售商品、提供劳务收到的现金本年累计数',
    '△客户存款和同业存放款项净增加额本年累计数',
    '△向中央银行借款净增加额本年累计数',
    '△向其他金融机构拆入资金净增加额本年累计数',
    '△收到原保险合同保费取得的现金本年累计数',
    '△收到再保业务现金净额本年累计数',
    '△保户储金及投资款净增加额本年累计数',
    '△处置以公允价值计量且其变动计入当期损益的金融资产净增加额本年累计数',
    '△收取利息、手续费及佣金的现金本年累计数',
    '△拆入资金净增加额本年累计数',
    '△回购业务资金净增加额本年累计数',
    '△代理买卖证券收到的现金净额本年累计数',
    '收到的税费返还本年累计数',
    '收到其他与经营活动有关的现金本年累计数',
    '经营活动现金流入小计本年累计数',
    '购买商品、接受劳务支付的现金本年累计数',
    '△客户贷款及垫款净增加额本年累计数',
    '△存放中央银行和同业款项净增加额本年累计数',
    '△支付原保险合同赔付款项的现金本年累计数',
    '△拆出资金净增加额本年累计数',
    '△支付利息、手续费及佣金的现金本年累计数',
    '△支付保单红利的现金本年累计数',
    '支付给职工及为职工支付的现金本年累计数',
    '支付的各项税费本年累计数',
    '支付其他与经营活动有关的现金本年累计数',
    '经营活动现金流出小计本年累计数',
    '经营活动产生的现金流量净额本年累计数',
    '吸收投资收到的现金本年累计数D39',
    '其中：子公司吸收少数股东投资收到的现金本年累计数D40',
    '其他本年累计数',
    '分配股利、利润或偿付利息支付的现金本年累计数D42',
    '其中：子公司支付给少数股东的股利、利润本年累计数D43',
    '其他本年累计数D44',
    '受限资金本年累计数',
    '销售商品、提供劳务收到的现金上年同期累计数',
    '△客户存款和同业存放款项净增加额上年同期累计数',
    '△向中央银行借款净增加额上年同期累计数',
    '△向其他金融机构拆入资金净增加额上年同期累计数',
    '△收到原保险合同保费取得的现金上年同期累计数',
    '△收到再保业务现金净额上年同期累计数',
    '△保户储金及投资款净增加额上年同期累计数',
    '△处置以公允价值计量且其变动计入当期损益的金融资产净增加额上年同期累计数',
    '△收取利息、手续费及佣金的现金上年同期累计数',
    '△拆入资金净增加额上年同期累计数',
    '△回购业务资金净增加额上年同期累计数',
    '△代理买卖证券收到的现金净额上年同期累计数',
    '收到的税费返还上年同期累计数',
    '收到其他与经营活动有关的现金上年同期累计数',
    '经营活动现金流入小计上年同期累计数',
    '购买商品、接受劳务支付的现金上年同期累计数',
    '△客户贷款及垫款净增加额上年同期累计数',
    '△存放中央银行和同业款项净增加额上年同期累计数',
    '△支付原保险合同赔付款项的现金上年同期累计数',
    '△拆出资金净增加额上年同期累计数',
    '△支付利息、手续费及佣金的现金上年同期累计数',
    '△支付保单红利的现金上年同期累计数',
    '支付给职工及为职工支付的现金上年同期累计数',
    '支付的各项税费上年同期累计数',
    '支付其他与经营活动有关的现金上年同期累计数',
    '经营活动现金流出小计上年同期累计数',
    '经营活动产生的现金流量净额上年同期累计数',
    '吸收投资收到的现金上年同期累计数E39',
    '其中：子公司吸收少数股东投资收到的现金上年同期累计数E40',
    '其他上年同期累计数',
    '分配股利、利润或偿付利息支付的现金上年同期累计数E42',
    '其中：子公司支付给少数股东的股利、利润上年同期累计数E43',
    '其他上年同期累计数E44',
    '受限资金上年同期累计数',
    '收回投资收到的现金本月数',
    '取得投资收益收到的现金本月数',
    '处置固定资产、无形资产和其他长期资产收回的现金净额本月数',
    '处置子公司及其他营业单位收到的现金净额本月数',
    '收到其他与投资活动有关的现金本月数',
    '投资活动现金流入小计本月数',
    '购建固定资产、无形资产和其他长期资产支付的现金本月数',
    '投资支付的现金本月数',
    '△质押贷款净增加额本月数',
    '取得子公司及其他营业单位支付的现金净额本月数',
    '支付其他与投资活动有关的现金本月数',
    '投资活动现金流出小计本月数',
    '投资活动产生的现金流量净额本月数',
    '吸收投资收到的现金本月数',
    '其中：子公司吸收少数股东投资收到的现金本月数',
    '取得借款收到的现金本月数',
    '收到其他与筹资活动有关的现金本月数',
    '筹资活动现金流入小计本月数',
    '偿还债务支付的现金本月数',
    '分配股利、利润或偿付利息支付的现金本月数',
    '其中：子公司支付给少数股东的股利、利润本月数',
    '支付其他与筹资活动有关的现金本月数',
    '筹资活动现金流出小计本月数',
    '筹资活动产生的现金流量净额本月数',
    '汇率变动对现金及现金等价物的影响本月数',
    '现金及现金等价物净增加额本月数',
    '加：期初现金及现金等价物余额本月数',
    '期末现金及现金等价物余额本月数',
    '收回投资收到的现金本年累计数',
    '取得投资收益收到的现金本年累计数',
    '处置固定资产、无形资产和其他长期资产收回的现金净额本年累计数',
    '处置子公司及其他营业单位收到的现金净额本年累计数',
    '收到其他与投资活动有关的现金本年累计数',
    '投资活动现金流入小计本年累计数',
    '购建固定资产、无形资产和其他长期资产支付的现金本年累计数',
    '投资支付的现金本年累计数',
    '△质押贷款净增加额本年累计数',
    '取得子公司及其他营业单位支付的现金净额本年累计数',
    '支付其他与投资活动有关的现金本年累计数',
    '投资活动现金流出小计本年累计数',
    '投资活动产生的现金流量净额本年累计数',
    '吸收投资收到的现金本年累计数',
    '其中：子公司吸收少数股东投资收到的现金本年累计数',
    '取得借款收到的现金本年累计数',
    '收到其他与筹资活动有关的现金本年累计数',
    '筹资活动现金流入小计本年累计数',
    '偿还债务支付的现金本年累计数',
    '分配股利、利润或偿付利息支付的现金本年累计数',
    '其中：子公司支付给少数股东的股利、利润本年累计数',
    '支付其他与筹资活动有关的现金本年累计数',
    '筹资活动现金流出小计本年累计数',
    '筹资活动产生的现金流量净额本年累计数',
    '汇率变动对现金及现金等价物的影响本年累计数',
    '现金及现金等价物净增加额本年累计数',
    '加：期初现金及现金等价物余额本年累计数',
    '期末现金及现金等价物余额本年累计数',
    '收回投资收到的现金上年同期累计数',
    '取得投资收益收到的现金上年同期累计数',
    '处置固定资产、无形资产和其他长期资产收回的现金净额上年同期累计数',
    '处置子公司及其他营业单位收到的现金净额上年同期累计数',
    '收到其他与投资活动有关的现金上年同期累计数',
    '投资活动现金流入小计上年同期累计数',
    '购建固定资产、无形资产和其他长期资产支付的现金上年同期累计数',
    '投资支付的现金上年同期累计数',
    '△质押贷款净增加额上年同期累计数',
    '取得子公司及其他营业单位支付的现金净额上年同期累计数',
    '支付其他与投资活动有关的现金上年同期累计数',
    '投资活动现金流出小计上年同期累计数',
    '投资活动产生的现金流量净额上年同期累计数',
    '吸收投资收到的现金上年同期累计数',
    '其中：子公司吸收少数股东投资收到的现金上年同期累计数',
    '取得借款收到的现金上年同期累计数',
    '收到其他与筹资活动有关的现金上年同期累计数',
    '筹资活动现金流入小计上年同期累计数',
    '偿还债务支付的现金上年同期累计数',
    '分配股利、利润或偿付利息支付的现金上年同期累计数',
    '其中：子公司支付给少数股东的股利、利润上年同期累计数',
    '支付其他与筹资活动有关的现金上年同期累计数',
    '筹资活动现金流出小计上年同期累计数',
    '筹资活动产生的现金流量净额上年同期累计数',
    '汇率变动对现金及现金等价物的影响上年同期累计数',
    '现金及现金等价物净增加额上年同期累计数',
    '加：期初现金及现金等价物余额上年同期累计数',
    '期末现金及现金等价物余额上年同期累计数',
  ];

  /** 生成现金流量表 financialReportList（itemName 使用列表，金额随机） */
  function generateCashFlowStatementFinancialReportList(
    id: number,
    index: number,
    netCashFlow: number,
  ): { rowIndex: number; itemName: string; periodEndAmount: number; beginningAmount: number }[] {
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    const base = Math.abs(netCashFlow) || 1000000;
    return cashFlowStatementItemNames.map((itemName, i) => {
      const periodEnd = rand(Math.floor(base * 0.01), Math.floor(base * 100));
      const beginning = rand(Math.floor(periodEnd * 0.7), Math.floor(periodEnd * 1.2));
      return {
        rowIndex: i + 1,
        itemName,
        periodEndAmount: periodEnd,
        beginningAmount: beginning,
      };
    });
  }

  // 为每个财务数据 id (1-10) 预生成现金流量表列表
  for (let id = 1; id <= 10; id++) {
    const items = reportPeriods.map((reportPeriod, index) => {
      const netProfit = 5000000 + id * 800000 + index * 500000;
      const netCashFlowFromOperatingActivities =
        netProfit * (0.8 + Math.random() * 0.6) + id * 100000;
      const netCashFlowFromInvestingActivities =
        (id % 2 === 0 ? -1 : 1) * (2000000 + id * 300000 + index * 200000);
      const netCashFlowFromFinancingActivities =
        (index % 2 === 0 ? -1 : 1) * (1000000 + id * 200000);
      const netCashToProfitRatio =
        netProfit !== 0 ? Number((netCashFlowFromOperatingActivities / netProfit).toFixed(2)) : 0;

      const item = {
        id: `${id}-cf-${index + 1}`,
        reportPeriod,
        netCashFlowFromOperatingActivities: Math.round(netCashFlowFromOperatingActivities),
        netCashFlowFromInvestingActivities: Math.round(netCashFlowFromInvestingActivities),
        netCashFlowFromFinancingActivities: Math.round(netCashFlowFromFinancingActivities),
        netCashToProfitRatio,
      };
      // 现金流量表报告详情
      const cfReportDetail = {
        editCount: 2 + index + id,
        lastEditTime: `2025-01-${14 + index} 11:${40 + index}:00`,
        lastEditPerson: ['王五', '赵六', '钱七'][id % 3],
        lastEditSummary: ['修正经营现金流', '更新投资活动数据', '核对净现比'][index % 3],
        lastEditVersion: `V${id}${index}CF2C3`,
        filePath: 'https://img.kevinpetertech.com/image/20260228/科城爱高财务报表202511.pdf',
        financialReportList: generateCashFlowStatementFinancialReportList(
          id,
          index,
          netCashFlowFromOperatingActivities,
        ),
      };
      reportDetailByReportId.set(item.id, cfReportDetail);
      editHistoryByReportId.set(item.id, [
        {
          version: 'v1cf2g3h',
          summary: '修正现金流量表[AI生成]',
          editor: '王五',
          editTime: '2025-12-19 14:20',
          modificationStats: '4/4',
        },
        {
          version: 'v2cf4i5j',
          summary: '更新经营现金流数据[AI生成]',
          editor: '赵六',
          editTime: '2025-12-17 16:30',
          modificationStats: '2/2',
        },
      ]);
      return item;
    });
    cashFlowStatementListById.set(String(id), items);
  }
}
initBalanceSheetAndReportData();

// ========== 财务报表概览模拟数据 ==========
/** 模拟企业名称池（用于审计报告、月报的企业列表） */
const enterpriseNamePool = [
  '广州三叶电机有限公司',
  '科城爱高智慧能源科技(广州)有限公司',
  '沐曦集成电路(上海)股份有限公司',
  '中芯国际集成电路制造有限公司',
  '百济神州有限公司',
  '华为技术有限公司',
  '腾讯控股有限公司',
  '阿里巴巴集团控股有限公司',
  '比亚迪股份有限公司',
  '宁德时代新能源科技股份有限公司',
  '美的集团股份有限公司',
  '格力电器股份有限公司',
  '中国平安保险(集团)股份有限公司',
  '招商银行股份有限公司',
  '万科企业股份有限公司',
  '碧桂园控股有限公司',
  '中国建筑股份有限公司',
  '中国中铁股份有限公司',
  '顺丰控股股份有限公司',
  '京东集团股份有限公司',
];

const TOTAL_ENTERPRISES = 20;

/** 根据当前日期计算某年可统计的月份数：下个自然月才统计上个自然月，当前月不统计 */
function getStatisticMonthsForYear(year: number): number[] {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-12

  if (year > currentYear) return [];
  if (year < currentYear) return [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

  // year === currentYear：只统计到 currentMonth - 1
  const maxMonth = currentMonth - 1;
  if (maxMonth < 1) return [];
  const months: number[] = [];
  for (let m = maxMonth; m >= 1; m--) months.push(m);
  return months;
}

/** 按与 getList 相同的条件筛选财务数据列表，返回筛选后的企业列表 */
function filterFinancialDataListByParams(
  query: Recordable,
): { id: string; enterpriseName: string }[] {
  const enterpriseName = query.enterpriseName as string | undefined;
  const industry = query.industry as string | undefined;
  const noticeType = query.noticeType as string | undefined;
  const createStartTime = query.createStartTime as string | undefined;
  const createEndTime = query.createEndTime as string | undefined;

  let list = [...financialDataList];

  const filteredList = list.filter(
    (item: any) =>
      item.enterpriseName?.includes('三叶电机') || item.enterpriseName?.includes('科城爱高'),
  );
  if (filteredList.length === 0) {
    const shuffled = [...list].sort(() => 0.5 - Math.random());
    list = shuffled.slice(0, 2);
  } else {
    list = filteredList;
  }

  if (enterpriseName && enterpriseName.trim()) {
    const keyword = enterpriseName.trim().toLowerCase();
    list = list.filter((item: any) => item.enterpriseName.toLowerCase().includes(keyword));
  }
  if (industry) {
    list = list.filter((item: any) => item.industry === industry);
  }
  if (noticeType) {
    list = list.filter((item: any) => item.noticeType === noticeType);
  }
  if (createStartTime || createEndTime) {
    const start = createStartTime ? createStartTime.slice(0, 10) : '';
    const end = createEndTime ? createEndTime.slice(0, 10) : '';
    list = list.filter((item: any) => {
      const reportDate = item.reportDate || '';
      if (start && reportDate < start) return false;
      if (end && reportDate > end) return false;
      return true;
    });
  }

  return list.map((item: any) => ({ id: item.id, enterpriseName: item.enterpriseName }));
}

/** 生成某年份的财务报表概览（限定在指定企业范围内） */
function generateFinancialReportOverviewByYear(
  year: number,
  scopeEnterprises: { id: string; enterpriseName: string }[],
): Recordable {
  const months = getStatisticMonthsForYear(year);
  const total = scopeEnterprises.length;
  if (total === 0) {
    return {
      year,
      auditReport: { count: 0, submittedCompanies: [], status: 'unsubmitted' },
      unsubmittedReport: { count: 0, unsubmittedCompanies: [], status: 'unsubmitted' },
      reportList: months.map((m) => ({
        month: m,
        monthDisplay: `${m}月`,
        submittedCount: 0,
        totalCount: 0,
        submittedCompanies: [],
        unsubmittedCompanies: [],
        status: 'unsubmitted',
      })),
    };
  }

  const auditSubmittedCount = Math.min(Math.floor(Math.random() * total) + 1, total);
  const auditSubmittedCompanies = scopeEnterprises
    .slice(0, auditSubmittedCount)
    .map((e, _i) => ({ id: e.id, enterpriseName: e.enterpriseName }));
  const unsubmittedCount = Math.min(Math.floor(Math.random() * total) + 1, total);
  const unsubmittedCompanies = scopeEnterprises
    .slice(0, unsubmittedCount)
    .map((e, _i) => ({ id: `u-${e.id}`, enterpriseName: e.enterpriseName }));

  const reportList = months.map((month) => {
    const submittedCount = Math.min(Math.floor(Math.random() * total) + 1, total);
    const submittedCompanies = scopeEnterprises
      .slice(0, submittedCount)
      .map((e, i) => ({ id: `${month}-${i + 1}`, enterpriseName: e.enterpriseName }));
    const unsubmittedCompaniesForMonth = scopeEnterprises
      .slice(submittedCount, total)
      .map((e, i) => ({ id: `${month}-u-${i + 1}`, enterpriseName: e.enterpriseName }));
    const status: 'submitted' | 'partial_submitted' | 'unsubmitted' =
      submittedCount === total
        ? 'submitted'
        : submittedCount === 0
          ? 'unsubmitted'
          : 'partial_submitted';

    return {
      month,
      monthDisplay: `${month}月`,
      submittedCount,
      totalCount: total,
      submittedCompanies,
      unsubmittedCompanies: unsubmittedCompaniesForMonth,
      status,
    };
  });

  return {
    year,
    auditReport: {
      count: auditSubmittedCount,
      submittedCompanies: auditSubmittedCompanies,
      status: auditSubmittedCount > 0 ? 'submitted' : 'unsubmitted',
    },
    unsubmittedReport: {
      count: unsubmittedCount,
      unsubmittedCompanies,
      status: 'unsubmitted',
    },
    reportList,
  };
}

/** 财务报表概览缓存：按年份（无筛选时使用） */
const financialReportOverviewCache = new Map<number, Recordable>();

function getFinancialReportOverview(years?: number[], filterQuery?: Recordable): Recordable[] {
  const targetYears = years && years.length > 0 ? years : [2026, 2025, 2024];
  const scopeEnterprises = filterQuery
    ? filterFinancialDataListByParams(filterQuery)
    : enterpriseNamePool.map((name, i) => ({ id: String(i + 1), enterpriseName: name }));

  if (scopeEnterprises.length === 0) {
    return targetYears.map((y) => generateFinancialReportOverviewByYear(y, []));
  }

  return targetYears.map((y) => {
    if (!filterQuery && financialReportOverviewCache.has(y)) {
      const cached = financialReportOverviewCache.get(y)!;
      const cachedTotal = cached.reportList?.[0]?.totalCount ?? TOTAL_ENTERPRISES;
      if (cachedTotal === scopeEnterprises.length) {
        return cached;
      }
    }
    const result = generateFinancialReportOverviewByYear(y, scopeEnterprises);
    if (!filterQuery) {
      financialReportOverviewCache.set(y, result);
    }
    return result;
  });
}

export default [
  /** 获取财务数据列表 */
  /** 获取财务数据列表 */
  {
    url: '/basic-api/asset-management-database/financial-database/getList',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const current = Number(query.current) || 1;
      const size = Number(query.size) || 10;
      const enterpriseName = query.enterpriseName as string | undefined;
      const industry = query.industry as string | undefined;
      const noticeType = query.noticeType as string | undefined;
      const createStartTime = query.createStartTime as string | undefined;
      const createEndTime = query.createEndTime as string | undefined;

      let list = [...financialDataList];

      // 只保留三叶电机和科城爱高
      const filteredList = list.filter(
        (item: any) =>
          item.enterpriseName?.includes('三叶电机') || item.enterpriseName?.includes('科城爱高'),
      );

      // 如果过滤后为空数组，随机保留两条
      if (filteredList.length === 0) {
        // 随机打乱原数组，取前两条
        const shuffled = [...list].sort(() => 0.5 - Math.random());
        list = shuffled.slice(0, 2);
      } else {
        list = filteredList;
      }

      if (enterpriseName && enterpriseName.trim()) {
        const keyword = enterpriseName.trim().toLowerCase();
        list = list.filter((item: any) => item.enterpriseName.toLowerCase().includes(keyword));
      }

      if (industry) {
        list = list.filter((item: any) => item.industry === industry);
      }

      if (noticeType) {
        list = list.filter((item: any) => item.noticeType === noticeType);
      }

      if (createStartTime || createEndTime) {
        const start = createStartTime ? createStartTime.slice(0, 10) : '';
        const end = createEndTime ? createEndTime.slice(0, 10) : '';
        list = list.filter((item: any) => {
          const reportDate = item.reportDate || '';
          if (start && reportDate < start) return false;
          if (end && reportDate > end) return false;
          return true;
        });
      }

      const total = list.length;
      const startIndex = (current - 1) * size;
      const items = applyFavoriteState(list.slice(startIndex, startIndex + size));

      return resultSuccess({
        items,
        total,
      });
    },
  },

  /** 设置收藏/取消收藏 */
  {
    url: '/basic-api/asset-management-database/financial-database/setFavorite',
    timeout: 100,
    method: 'post',
    response: ({ body }: { body: Recordable }) => {
      const { id, isFavorite } = body || {};
      if (id != null) {
        favoriteMap.set(String(id), !!isFavorite);
      }
      return resultSuccess(true);
    },
  },

  /** 获取财务数据详情 */
  {
    url: '/basic-api/asset-management-database/financial-database/getDetail',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const id = query.id as string | undefined;
      const lookupId = id || '1';
      let item = financialDataList.find((x: any) => String(x.id) === String(lookupId));
      if (!item) {
        item = financialDataList.find((x: any) => String(x.id) === '1');
      }
      if (!item) {
        return resultSuccess(null);
      }
      const withFavorite = {
        ...item,
        isFavorite: favoriteMap.has(item.id) ? favoriteMap.get(item.id) : item.isFavorite,
      };
      return resultSuccess(withFavorite);
    },
  },

  /** 根据 id 获取资产负债表数据列表（无分页） */
  {
    url: '/basic-api/asset-management-database/financial-database/getBalanceSheetList',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const id = query.id as string | undefined;

      if (!id || (id !== '1' && id !== '2')) {
        return resultSuccess({ items: [], total: 0 });
      }

      // id=1、id=2 时返回固定数据（与 getBalanceSheetColumns 字段匹配，数据来源于资产负债表图片）
      const balanceSheetById: Record<string, any[]> = {
        '1': [
          {
            id: '1-1',
            reportPeriod: '2021年11月',
            reportDate: '2021-11',
            totalAssets: 1249034987.76,
            totalAssetsYoy: -6.86,
            fixedAssets: 139328887.68,
            monetaryFunds: 270460589.16,
            monetaryFundsYoy: -25.45,
            accountsReceivable: 273389405.5,
            accountsReceivableYoy: -35.46,
            inventory: 237797592.96,
            inventoryYoy: 58.09,
            totalLiabilities: 379341417.99,
            totalLiabilitiesYoy: -30.64,
            accountsPayable: 275946023.11,
            accountsPayableYoy: -28.38,
            advancesFromCustomers: 54478.16,
            advancesFromCustomersYoy: 62.77,
            totalShareholdersEquity: 869693569.77,
            totalShareholdersEquityYoy: 9.5,
            debtToAssetRatio: 30.37,
          },
        ],
        '2': [
          {
            id: '2-1',
            reportPeriod: '2025年10月',
            reportDate: '2025-10-31',
            totalAssets: 38610585.14,
            totalAssetsYoy: 22.4,
            fixedAssets: 131391.24,
            monetaryFunds: 3513810.33,
            monetaryFundsYoy: 116.15,
            accountsReceivable: 11302258.9,
            accountsReceivableYoy: 15.19,
            inventory: 4156798.19,
            inventoryYoy: -31.1,
            totalLiabilities: 28490269.25,
            totalLiabilitiesYoy: 106.24,
            accountsPayable: 1747034.52,
            accountsPayableYoy: -54.23,
            advancesFromCustomers: 0,
            advancesFromCustomersYoy: 0,
            totalShareholdersEquity: 10120315.89,
            totalShareholdersEquityYoy: -42.92,
            debtToAssetRatio: 73.79,
          },
        ],
      };
      const items = balanceSheetById[id] ?? [];
      return resultSuccess({ items, total: items.length });
    },
  },

  /** 根据 id 获取利润表数据列表（无分页） */
  {
    url: '/basic-api/asset-management-database/financial-database/getIncomeStatementList',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const id = query.id as string | undefined;

      if (!id || id !== '1') {
        return resultSuccess({ items: [], total: 0 });
      }

      // id=1 时返回固定数据（与 getIncomeStatementColumns 字段匹配，数据来源于利润表图片-广州三叶电机有限公司 2021年11月）
      const items = [
        {
          id: '1-2',
          reportPeriod: '2021年11月',
          operatingRevenue: 146495049.86,
          grossProfitMargin: 4.31,
          netProfitMargin: 0.26,
          deductedNetProfit: 378871.51,
          salesExpenses: 0,
          administrativeExpenses: 6230723.38,
          rdExpenses: 0,
          financialExpenses: -620958.25,
          expenseRatio: -0.42,
          netProfitAttributableToParent: 378871.51,
          earningsPerShare: 0,
        },
      ];
      return resultSuccess({ items, total: items.length });
    },
  },

  /** 根据 id 获取现金流量表数据列表（无分页） */
  {
    url: '/basic-api/asset-management-database/financial-database/getCashFlowStatementList',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const id = query.id as string | undefined;

      if (!id) {
        return resultSuccess({ items: [], total: 0 });
      }

      // const items = cashFlowStatementListById.get(id) ?? [];
      return resultSuccess({ items: [], total: 0 });
    },
  },

  /** 获取资产负债表某个报告的详情 */
  {
    url: '/basic-api/asset-management-database/financial-database/getBalanceSheetReportDetail',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const reportId = query.reportId as string | undefined;
      if (reportId !== '1-1' && reportId !== '2-1') {
        const detail = reportDetailByReportId.get(reportId ?? '') ?? null;
        return resultSuccess(detail);
      }
      // reportId=2-1 时返回固定数据（科城爱高智慧能源科技资产负债表 2025年11月30日，左从上到下、右从上到下，rowIndex 递增，金额为期末/年初）
      if (reportId === '2-1') {
        const detail = {
          editCount: 2,
          lastEditTime: '2025-11-30 10:00:00',
          lastEditPerson: '李四',
          lastEditSummary: '2025年11月资产负债表',
          lastEditVersion: 'V2-1',
          filePath: 'https://img.kevinpetertech.com/image/20260228/科城爱高财务报表202511.pdf',
          financialReportList: [
            {
              rowIndex: 1,
              itemName: '货币资金',
              periodEndAmount: 738371.12,
              beginningAmount: 1625731.22,
            },
            { rowIndex: 2, itemName: '短期投资', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 3, itemName: '应收票据', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 4,
              itemName: '应收账款',
              periodEndAmount: 16985856.86,
              beginningAmount: 9811885.03,
            },
            {
              rowIndex: 5,
              itemName: '预付账款',
              periodEndAmount: 4166925.03,
              beginningAmount: 171826.3,
            },
            { rowIndex: 6, itemName: '应收股利', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 7, itemName: '应收利息', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 8,
              itemName: '其他应收款',
              periodEndAmount: 589398.43,
              beginningAmount: 803319.25,
            },
            {
              rowIndex: 9,
              itemName: '存货',
              periodEndAmount: 3547783.88,
              beginningAmount: 6032416.2,
            },
            { rowIndex: 10, itemName: '其中:原材料', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 11, itemName: '在产品', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 12, itemName: '库存商品', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 13,
              itemName: '发出商品',
              periodEndAmount: 3547783.88,
              beginningAmount: 6032416.2,
            },
            {
              rowIndex: 14,
              itemName: '其他流动资产',
              periodEndAmount: 14133870.8,
              beginningAmount: 12500524.13,
            },
            {
              rowIndex: 15,
              itemName: '流动资产合计',
              periodEndAmount: 40162206.12,
              beginningAmount: 30945702.13,
            },
            { rowIndex: 16, itemName: '长期债券投资', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 17, itemName: '长期股权投资', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 18,
              itemName: '固定资产原价',
              periodEndAmount: 311297.01,
              beginningAmount: 311297.01,
            },
            {
              rowIndex: 19,
              itemName: '减:累计折旧',
              periodEndAmount: 185314.37,
              beginningAmount: 125256.27,
            },
            {
              rowIndex: 20,
              itemName: '固定资产账面价值',
              periodEndAmount: 125982.64,
              beginningAmount: 186040.74,
            },
            { rowIndex: 21, itemName: '在建工程', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 22, itemName: '工程物资', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 23, itemName: '固定资产清理', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 24, itemName: '生产性生物资产', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 25,
              itemName: '无形资产',
              periodEndAmount: 227193.82,
              beginningAmount: 255591.97,
            },
            {
              rowIndex: 26,
              itemName: '开发支出',
              periodEndAmount: 154419.15,
              beginningAmount: 154419.15,
            },
            {
              rowIndex: 27,
              itemName: '长期待摊费用',
              periodEndAmount: 6429.77,
              beginningAmount: 3918.25,
            },
            { rowIndex: 28, itemName: '其他非流动资产', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 29,
              itemName: '非流动资产合计',
              periodEndAmount: 514025.38,
              beginningAmount: 599970.11,
            },
            {
              rowIndex: 30,
              itemName: '资产总计',
              periodEndAmount: 40676231.5,
              beginningAmount: 31545672.24,
            },
            { rowIndex: 31, itemName: '短期借款', periodEndAmount: 6550000, beginningAmount: 0 },
            { rowIndex: 32, itemName: '应付票据', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 33,
              itemName: '应付账款',
              periodEndAmount: 2414244.17,
              beginningAmount: 3817725.17,
            },
            { rowIndex: 34, itemName: '预收账款', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 35,
              itemName: '应付职工薪酬',
              periodEndAmount: 257515.22,
              beginningAmount: 396223.91,
            },
            {
              rowIndex: 36,
              itemName: '应交税费',
              periodEndAmount: 65079.95,
              beginningAmount: 79240.7,
            },
            { rowIndex: 37, itemName: '应付利息', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 38, itemName: '应付利润', periodEndAmount: 6000000, beginningAmount: 0 },
            {
              rowIndex: 39,
              itemName: '其他应付款',
              periodEndAmount: 6295262,
              beginningAmount: 666262,
            },
            { rowIndex: 40, itemName: '其他流动负债', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 41,
              itemName: '流动负债合计',
              periodEndAmount: 21582101.34,
              beginningAmount: 4959451.78,
            },
            {
              rowIndex: 42,
              itemName: '长期借款',
              periodEndAmount: 7855000,
              beginningAmount: 8855000,
            },
            { rowIndex: 43, itemName: '长期应付款', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 44, itemName: '递延收益', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 45, itemName: '其他非流动负债', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 46,
              itemName: '非流动负债合计',
              periodEndAmount: 7855000,
              beginningAmount: 8855000,
            },
            {
              rowIndex: 47,
              itemName: '负债合计',
              periodEndAmount: 29437101.34,
              beginningAmount: 13814451.78,
            },
            {
              rowIndex: 48,
              itemName: '实收资本(或股本)',
              periodEndAmount: 8000000,
              beginningAmount: 8000000,
            },
            { rowIndex: 49, itemName: '资本公积', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 50,
              itemName: '盈余公积',
              periodEndAmount: 961981.33,
              beginningAmount: 649363.97,
            },
            {
              rowIndex: 51,
              itemName: '未分配利润',
              periodEndAmount: 2277148.83,
              beginningAmount: 9081856.49,
            },
            {
              rowIndex: 52,
              itemName: '所有者权益(或股东权益)合计',
              periodEndAmount: 11239130.16,
              beginningAmount: 17731220.46,
            },
            {
              rowIndex: 53,
              itemName: '负债和所有者权益总计',
              periodEndAmount: 40676231.5,
              beginningAmount: 31545672.24,
            },
          ],
        };
        return resultSuccess(detail);
      }
      // reportId=1-1 时返回固定数据（资产负债表图片，左从上到下、右从上到下，rowIndex 递增，金额为期末/年初）
      const detail = {
        editCount: 3,
        lastEditTime: '2025-01-10 14:20:00',
        lastEditPerson: '张三',
        lastEditSummary: '修正期末金额',
        lastEditVersion: 'V11AB2C3',
        filePath: 'https://img.kevinpetertech.com/image/20260228/科城爱高财务报表202511.pdf',
        financialReportList: [
          { rowIndex: 1, itemName: '流动资产', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 2,
            itemName: '货币资金',
            periodEndAmount: 351235507.61,
            beginningAmount: 468433968.18,
          },
          { rowIndex: 3, itemName: '结算备付金', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 4, itemName: '拆出资金', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 5, itemName: '交易性金融资产', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 6, itemName: '衍生金融资产', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 7,
            itemName: '应收票据',
            periodEndAmount: 4631883.82,
            beginningAmount: 8025676.04,
          },
          {
            rowIndex: 8,
            itemName: '应收账款',
            periodEndAmount: 111538502.17,
            beginningAmount: 169705769.71,
          },
          { rowIndex: 9, itemName: '应收款项融资', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 10,
            itemName: '预付款项',
            periodEndAmount: 2777676.49,
            beginningAmount: 294345.02,
          },
          { rowIndex: 11, itemName: '应收保费', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 12, itemName: '应收分保账款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 13, itemName: '应收分保合同准备金', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 14,
            itemName: '其他应收款',
            periodEndAmount: 4721772.66,
            beginningAmount: 2799260.21,
          },
          {
            rowIndex: 15,
            itemName: '坏账准备-其他应收款',
            periodEndAmount: 1570394.58,
            beginningAmount: 1559967.21,
          },
          { rowIndex: 16, itemName: '买入返售金融资产', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 17,
            itemName: '存货(不含存货跌价准备)',
            periodEndAmount: 81224262.46,
            beginningAmount: 87611440.21,
          },
          {
            rowIndex: 18,
            itemName: '减:存货跌价准备',
            periodEndAmount: 12735108.59,
            beginningAmount: 13284419.09,
          },
          { rowIndex: 19, itemName: '合同资产', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 20, itemName: '持有待售资产', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 21,
            itemName: '一年内到期的非流动资产',
            periodEndAmount: 0,
            beginningAmount: 0,
          },
          {
            rowIndex: 22,
            itemName: '其他流动资产',
            periodEndAmount: 3952082.48,
            beginningAmount: 6162264.33,
          },
          {
            rowIndex: 23,
            itemName: '流动资产合计',
            periodEndAmount: 545776184.52,
            beginningAmount: 728188337.4,
          },
          { rowIndex: 24, itemName: '非流动资产', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 25, itemName: '发放贷款及垫款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 26, itemName: '债权投资', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 27, itemName: '其他债权投资', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 28, itemName: '可供出售金融资产', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 29, itemName: '持有至到期投资', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 30, itemName: '长期应收款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 31, itemName: '长期股权投资', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 32,
            itemName: '减:长期股权投资减值准备',
            periodEndAmount: 0,
            beginningAmount: 0,
          },
          { rowIndex: 33, itemName: '其他权益工具投资', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 34, itemName: '使用权资产', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 35, itemName: '其他非流动金融资产', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 36, itemName: '投资性房地产', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 37,
            itemName: '固定资产',
            periodEndAmount: 603991761.88,
            beginningAmount: 624896770.43,
          },
          {
            rowIndex: 38,
            itemName: '减:累计折旧',
            periodEndAmount: 394098508.1,
            beginningAmount: 385219370.48,
          },
          {
            rowIndex: 39,
            itemName: '固定资产净值',
            periodEndAmount: 209893253.78,
            beginningAmount: 239677399.95,
          },
          { rowIndex: 40, itemName: '减:固定资产减值准备', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 41,
            itemName: '固定资产净额',
            periodEndAmount: 209893253.78,
            beginningAmount: 239677399.95,
          },
          {
            rowIndex: 42,
            itemName: '在建工程',
            periodEndAmount: 975144.55,
            beginningAmount: 16127974.85,
          },
          { rowIndex: 43, itemName: '生产性生物资产', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 44, itemName: '油气资产', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 45,
            itemName: '无形资产',
            periodEndAmount: 20230111.12,
            beginningAmount: 20686751.52,
          },
          { rowIndex: 46, itemName: '开发支出', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 47, itemName: '商誉', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 48,
            itemName: '长期待摊费用',
            periodEndAmount: 9928662.14,
            beginningAmount: 13865688.91,
          },
          {
            rowIndex: 49,
            itemName: '递延所得税资产',
            periodEndAmount: 4468170.63,
            beginningAmount: 139225.24,
          },
          {
            rowIndex: 50,
            itemName: '其他非流动资产',
            periodEndAmount: 0,
            beginningAmount: 2146373.45,
          },
          {
            rowIndex: 51,
            itemName: '非流动资产合计',
            periodEndAmount: 245495342.22,
            beginningAmount: 292643413.92,
          },
          {
            rowIndex: 52,
            itemName: '资产总计',
            periodEndAmount: 791271526.74,
            beginningAmount: 1020831751.32,
          },
          { rowIndex: 53, itemName: '负债及股东权益', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 54, itemName: '流动负债', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 55, itemName: '短期借款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 56, itemName: '向中央银行借款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 57, itemName: '吸收存款及同业存放', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 58, itemName: '拆入资金', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 59, itemName: '交易性金融负债', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 60, itemName: '衍生金融负债', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 61, itemName: '应付票据', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 62,
            itemName: '应付账款',
            periodEndAmount: 81387205.73,
            beginningAmount: 98829484.92,
          },
          { rowIndex: 63, itemName: '预收款项', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 64,
            itemName: '合同负债',
            periodEndAmount: 38316.75,
            beginningAmount: 89107.92,
          },
          { rowIndex: 65, itemName: '卖出回购金融资产款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 66, itemName: '应付手续费及佣金', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 67,
            itemName: '应付职工薪酬',
            periodEndAmount: 42323986.49,
            beginningAmount: 40153407.14,
          },
          {
            rowIndex: 68,
            itemName: '应交税费',
            periodEndAmount: 6878054.73,
            beginningAmount: 1030314.8,
          },
          {
            rowIndex: 69,
            itemName: '其他应付款',
            periodEndAmount: 12275485.97,
            beginningAmount: 81840619.67,
          },
          { rowIndex: 70, itemName: '应付分保账款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 71, itemName: '保险合同准备金', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 72, itemName: '代理买卖证券款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 73, itemName: '代理承销证券款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 74, itemName: '持有待售负债', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 75,
            itemName: '一年内到期的非流动负债',
            periodEndAmount: 4212453.09,
            beginningAmount: 4269644.11,
          },
          { rowIndex: 76, itemName: '其他流动负债', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 77,
            itemName: '流动负债合计',
            periodEndAmount: 147115502.76,
            beginningAmount: 226212578.56,
          },
          { rowIndex: 78, itemName: '非流动负债', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 79, itemName: '长期借款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 80, itemName: '应付债券', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 81, itemName: '其中:优先股', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 82, itemName: '永续债', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 83, itemName: '租赁负债', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 84, itemName: '长期应付款', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 85, itemName: '长期应付职工薪酬', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 86, itemName: '预计负债', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 87,
            itemName: '递延收益',
            periodEndAmount: 13610881.03,
            beginningAmount: 16968093.17,
          },
          {
            rowIndex: 88,
            itemName: '递延所得税负债',
            periodEndAmount: 0,
            beginningAmount: 1326328.46,
          },
          { rowIndex: 89, itemName: '其他非流动负债', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 90,
            itemName: '非流动负债合计',
            periodEndAmount: 13610881.03,
            beginningAmount: 18294421.63,
          },
          {
            rowIndex: 91,
            itemName: '负债合计',
            periodEndAmount: 160726383.79,
            beginningAmount: 244507000.19,
          },
          { rowIndex: 92, itemName: '所有者权益', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 93,
            itemName: '股本',
            periodEndAmount: 265159230,
            beginningAmount: 265159230,
          },
          { rowIndex: 94, itemName: '其他权益工具', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 95, itemName: '其中:优先股', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 96, itemName: '永续债', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 97,
            itemName: '资本公积',
            periodEndAmount: 18642764.27,
            beginningAmount: 18642764.27,
          },
          { rowIndex: 98, itemName: '减:库存股', periodEndAmount: 0, beginningAmount: 0 },
          { rowIndex: 99, itemName: '其他综合收益', periodEndAmount: 0, beginningAmount: 8524.28 },
          { rowIndex: 100, itemName: '专项储备', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 101,
            itemName: '盈余公积',
            periodEndAmount: 177590843.52,
            beginningAmount: 177590843.52,
          },
          { rowIndex: 102, itemName: '一般风险准备', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 103,
            itemName: '未分配利润',
            periodEndAmount: 169143780.88,
            beginningAmount: 314931913.34,
          },
          {
            rowIndex: 104,
            itemName: '归属于母公司所有者权益合计',
            periodEndAmount: 630545142.95,
            beginningAmount: 776324751.13,
          },
          { rowIndex: 105, itemName: '少数股东权益', periodEndAmount: 0, beginningAmount: 0 },
          {
            rowIndex: 106,
            itemName: '所有者权益合计',
            periodEndAmount: 630545142.95,
            beginningAmount: 776324751.13,
          },
          {
            rowIndex: 107,
            itemName: '负债及股东权益总计',
            periodEndAmount: 791271526.74,
            beginningAmount: 1020831751.32,
          },
        ],
      };
      return resultSuccess(detail);
    },
  },

  /** 获取利润表某个报告的详情 */
  {
    url: '/basic-api/asset-management-database/financial-database/getIncomeStatementReportDetail',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const reportId = query.reportId as string | undefined;
      if (!reportId) {
        return resultSuccess(null);
      }
      if (reportId !== '1-1' && reportId !== '1-2') {
        const detail = reportDetailByReportId.get(reportId) ?? null;
        return resultSuccess(detail);
      }
      // reportId=1-1 时返回固定数据（利润表-简化版，科城爱高）
      const detail = {
        '1-1': {
          editCount: 3,
          lastEditTime: '2025-01-10 14:20:00',
          lastEditPerson: '张三',
          lastEditSummary: '修正期末金额',
          lastEditVersion: 'V12AB2C3',
          filePath: 'https://img.kevinpetertech.com/image/20260228/科城爱高财务报表202511.pdf',
          financialReportList: [
            {
              rowIndex: 1,
              itemName: '一、营业收入',
              periodEndAmount: 25720269.36,
              beginningAmount: 5999462.24,
            },
            {
              rowIndex: 2,
              itemName: '减:营业成本',
              periodEndAmount: 20153528.66,
              beginningAmount: 4182115.93,
            },
            {
              rowIndex: 3,
              itemName: '税金及附加',
              periodEndAmount: 17650.07,
              beginningAmount: 3795.04,
            },
            { rowIndex: 4, itemName: '其中:消费税', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 5, itemName: '营业税', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 6,
              itemName: '城市维护建设税',
              periodEndAmount: 7542.61,
              beginningAmount: 2213.77,
            },
            { rowIndex: 7, itemName: '资源税', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 8, itemName: '土地增值税', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 9,
              itemName: '城镇土地使用税、房产税、车船税、印花税',
              periodEndAmount: 4719.92,
              beginningAmount: 0,
            },
            {
              rowIndex: 10,
              itemName: '教育费附加、矿产资源补偿费、排污费',
              periodEndAmount: 5387.54,
              beginningAmount: 1581.27,
            },
            {
              rowIndex: 11,
              itemName: '销售费用',
              periodEndAmount: 644547.3,
              beginningAmount: 24953.26,
            },
            { rowIndex: 12, itemName: '其中:广告宣传费', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 13,
              itemName: '广告费和业务宣传费',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 14,
              itemName: '管理费用',
              periodEndAmount: 3175488.5,
              beginningAmount: 658709.99,
            },
            { rowIndex: 15, itemName: '其中:开办费', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 16,
              itemName: '业务招待费',
              periodEndAmount: 51901.56,
              beginningAmount: 3491.7,
            },
            {
              rowIndex: 17,
              itemName: '研究费用',
              periodEndAmount: 1663752.06,
              beginningAmount: 475495.53,
            },
            {
              rowIndex: 18,
              itemName: '财务费用',
              periodEndAmount: 403567.25,
              beginningAmount: 29520.35,
            },
            {
              rowIndex: 19,
              itemName: '其中:利息费用(收入以"-"号填列)',
              periodEndAmount: 394898.49,
              beginningAmount: 29176.25,
            },
            {
              rowIndex: 20,
              itemName: '加:投资收益(损失以"-"号填列)',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 21,
              itemName: '二、营业利润(亏损以"-"号填列)',
              periodEndAmount: 1325487.58,
              beginningAmount: 1100367.67,
            },
            {
              rowIndex: 22,
              itemName: '加:营业外收入',
              periodEndAmount: 164020.52,
              beginningAmount: 0,
            },
            { rowIndex: 23, itemName: '其中:政府补助', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 24, itemName: '减:营业外支出', periodEndAmount: 45, beginningAmount: 0 },
            { rowIndex: 25, itemName: '其中:坏账损失', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 26,
              itemName: '无法收回的长期债券投资损失',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 27,
              itemName: '无法收回的长期股权投资损失',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 28,
              itemName: '自然灾害等不可抗力因素造成的损失',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            { rowIndex: 29, itemName: '税收滞纳金', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 30,
              itemName: '三、利润总额(亏损总额以"-"号填列)',
              periodEndAmount: 1489463.1,
              beginningAmount: 1100367.67,
            },
            { rowIndex: 31, itemName: '减:所得税费用', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 32,
              itemName: '四、净利润(净亏损以"-"号填列)',
              periodEndAmount: 1489463.1,
              beginningAmount: 1100367.67,
            },
          ],
        },
        '1-2': {
          editCount: 3,
          lastEditTime: '2025-01-10 14:20:00',
          lastEditPerson: '张三',
          lastEditSummary: '修正期末金额',
          lastEditVersion: 'V12AB2C3',
          filePath: 'https://img.kevinpetertech.com/image/20260228/科城爱高财务报表202511.pdf',
          financialReportList: [
            {
              rowIndex: 1,
              itemName: '一、营业总收入',
              periodEndAmount: 527680896.42,
              beginningAmount: 694096087.84,
            },
            {
              rowIndex: 2,
              itemName: '营业收入',
              periodEndAmount: 527680896.42,
              beginningAmount: 694096087.84,
            },
            { rowIndex: 3, itemName: '利息收入', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 4, itemName: '已赚保费', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 5, itemName: '手续费及佣金收入', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 6,
              itemName: '二、营业总成本',
              periodEndAmount: 549137598.58,
              beginningAmount: 713954726.45,
            },
            {
              rowIndex: 7,
              itemName: '其中:营业成本',
              periodEndAmount: 492461552.43,
              beginningAmount: 646014417.75,
            },
            { rowIndex: 8, itemName: '利息支出', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 9, itemName: '手续费及佣金净支出', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 10, itemName: '退保金', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 11, itemName: '赔付支出净额', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 12,
              itemName: '提取保险合同准备金净额',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            { rowIndex: 13, itemName: '保单红利支出', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 14, itemName: '分保费用', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 15,
              itemName: '税金及附加',
              periodEndAmount: 3226628.46,
              beginningAmount: 4914534.56,
            },
            {
              rowIndex: 16,
              itemName: '管理费用',
              periodEndAmount: 56594581.73,
              beginningAmount: 66120225.88,
            },
            { rowIndex: 17, itemName: '研发费用', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 18,
              itemName: '财务费用',
              periodEndAmount: 3145164.04,
              beginningAmount: 3094451.74,
            },
            {
              rowIndex: 19,
              itemName: '其中:利息费用',
              periodEndAmount: 3858044.72,
              beginningAmount: 7829317.25,
            },
            {
              rowIndex: 20,
              itemName: '利息收入',
              periodEndAmount: -549310.5,
              beginningAmount: 108883.39,
            },
            {
              rowIndex: 21,
              itemName: '资产减值损失',
              periodEndAmount: 355454.42,
              beginningAmount: -713801.28,
            },
            { rowIndex: 22, itemName: '信用减值损失', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 23,
              itemName: '加:其他收益',
              periodEndAmount: 3530911.58,
              beginningAmount: 3342046.95,
            },
            {
              rowIndex: 24,
              itemName: '投资收益(损失以"-"号填列)',
              periodEndAmount: 1886823.8,
              beginningAmount: 62831.85,
            },
            {
              rowIndex: 25,
              itemName: '其中:对联营和合营企业的投资收益',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 26,
              itemName: '净敞口套期收益(损失以"-"号填列)',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 27,
              itemName: '公允价值变动收益(损失以"-"号填列)',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            { rowIndex: 28, itemName: '汇兑收益', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 29, itemName: '资产处置收益', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 30,
              itemName: '三、营业利润(亏损以"-"号填列)',
              periodEndAmount: -15134201.86,
              beginningAmount: -15848841.92,
            },
            {
              rowIndex: 31,
              itemName: '加:营业外收入',
              periodEndAmount: 13284523.88,
              beginningAmount: 5659692.99,
            },
            {
              rowIndex: 32,
              itemName: '减:营业外支出',
              periodEndAmount: 3204525.73,
              beginningAmount: 3587473.52,
            },
            { rowIndex: 33, itemName: '减:所得税费用', periodEndAmount: 0, beginningAmount: 720 },
            {
              rowIndex: 34,
              itemName: '五、净利润(净亏损以"-"号填列)',
              periodEndAmount: -5054203.71,
              beginningAmount: -13777342.45,
            },
            {
              rowIndex: 35,
              itemName: '归属于母公司所有者的净利润',
              periodEndAmount: -5054203.71,
              beginningAmount: -13777342.45,
            },
            { rowIndex: 36, itemName: '少数股东损益', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 37,
              itemName: '六、其他综合收益的税后净额',
              periodEndAmount: -5054203.71,
              beginningAmount: -13777342.45,
            },
            {
              rowIndex: 38,
              itemName: '归属于母公司所有者的其他综合收益的税后净额',
              periodEndAmount: -5054203.71,
              beginningAmount: -13777342.45,
            },
            {
              rowIndex: 39,
              itemName: '(一)以后不能重分类进损益的其他综合收益',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 40,
              itemName: '1.重新计量设定受益计划净负债或净资产的',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 41,
              itemName: '2.权益法下在被投资单位以后将重分类进损益',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 42,
              itemName: '(二)以后将重分类进损益的其他综合收益',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 43,
              itemName: '1.权益法下在被投资单位以后将重分类进损益',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 44,
              itemName: '2.外币财务报表折算差额',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 45,
              itemName: '归属于少数股东的其他综合收益的税后净额',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 46,
              itemName: '七、综合收益总额',
              periodEndAmount: -5054203.71,
              beginningAmount: -13777342.45,
            },
            {
              rowIndex: 47,
              itemName: '归属于母公司所有者的综合收益总额',
              periodEndAmount: -5054203.71,
              beginningAmount: -13777342.45,
            },
            {
              rowIndex: 48,
              itemName: '归属于少数股东的综合收益总额',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            { rowIndex: 49, itemName: '八、每股收益:', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 50,
              itemName: '(一)基本每股收益(元/股)',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 51,
              itemName: '(二)稀释每股收益(元/股)',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 52,
              itemName: '净利润',
              periodEndAmount: -5054203.71,
              beginningAmount: -13777342.45,
            },
            {
              rowIndex: 53,
              itemName: '归属于母公司所有者的净利润',
              periodEndAmount: 5054203.71,
              beginningAmount: 13777342.45,
            },
            { rowIndex: 54, itemName: '少数股东损益', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 55,
              itemName: '加:期初未分配利润',
              periodEndAmount: 314931913.34,
              beginningAmount: 432351762.6,
            },
            { rowIndex: 56, itemName: '盈余公积弥补亏损', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 57, itemName: '其他转入', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 58, itemName: '会计政策变更调整', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 59, itemName: '前期差错更正', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 60,
              itemName: '六、可供分配的利润',
              periodEndAmount: 309877709.63,
              beginningAmount: 418574420.15,
            },
            {
              rowIndex: 61,
              itemName: '提取法定盈余公积金',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            { rowIndex: 62, itemName: '提取法定公益金', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 63,
              itemName: '提取职工福利奖励金',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            { rowIndex: 64, itemName: '提取储备基金', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 65, itemName: '提取企业发展基金', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 66,
              itemName: '提取一般风险准备金',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 67,
              itemName: '七、可供股东分配的利润',
              periodEndAmount: 309877709.63,
              beginningAmount: 418574420.15,
            },
            { rowIndex: 68, itemName: '提取任意盈余公积', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 69,
              itemName: '应付普通股股利',
              periodEndAmount: 140733928.75,
              beginningAmount: 46750465.17,
            },
            { rowIndex: 70, itemName: '转作股本的股利', periodEndAmount: 0, beginningAmount: 0 },
            { rowIndex: 71, itemName: '其他利润分配', periodEndAmount: 0, beginningAmount: 0 },
            {
              rowIndex: 72,
              itemName: '八、期末未分配利润',
              periodEndAmount: 169143780.88,
              beginningAmount: 371823954.98,
            },
            {
              rowIndex: 73,
              itemName: '其他影响期末未分配利润的数据:',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 74,
              itemName: '1、审计调整对未分配利润的影响',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 75,
              itemName: '2.手工调整分录冲销对未分配利润的影响',
              periodEndAmount: 0,
              beginningAmount: 0,
            },
            {
              rowIndex: 76,
              itemName: '资产负债表期末未分配利润',
              periodEndAmount: 169143780.88,
              beginningAmount: 371823954.98,
            },
            { rowIndex: 77, itemName: '差异', periodEndAmount: 0, beginningAmount: 0 },
          ],
        },
      }[reportId];
      return resultSuccess(detail ?? null);
    },
  },

  /** 获取现金流量表某个报告的详情 */
  {
    url: '/basic-api/asset-management-database/financial-database/getCashFlowStatementReportDetail',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const reportId = query.reportId as string | undefined;
      if (!reportId) {
        return resultSuccess(null);
      }
      const detail = reportDetailByReportId.get(reportId) ?? null;
      return resultSuccess(detail);
    },
  },

  /** 根据资产负债表某个报告 id 获取编辑历史（平铺列表，前端按日期分组） */
  {
    url: '/basic-api/asset-management-database/financial-database/getEditHistory',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      const reportId = query.reportId as string | undefined;
      if (!reportId) {
        return resultSuccess({ items: [] });
      }
      const items = editHistoryByReportId.get(reportId) ?? [];
      return resultSuccess({ items });
    },
  },

  /** 修改财务报表列表 */
  {
    url: '/basic-api/asset-management-database/financial-database/updateFinancialReportList',
    timeout: 200,
    method: 'post',
    response: ({ body }: { body: Recordable }) => {
      const { reportId, financialReportList } = body || {};
      if (!reportId || !Array.isArray(financialReportList)) {
        return resultSuccess(null);
      }
      const existing = reportDetailByReportId.get(reportId);
      if (!existing) {
        return resultSuccess(null);
      }
      const now = new Date();
      const lastEditTime = formatLocalDateTime(now);
      const lastEditVersion = `V${String(now.getTime()).slice(-7)}`;
      const updated = {
        ...existing,
        financialReportList,
        editCount: existing.editCount + 1,
        lastEditTime,
        lastEditPerson: 'admin',
        lastEditSummary: '修正期末金额',
        lastEditVersion,
      };
      reportDetailByReportId.set(reportId, updated);

      const historyItems = editHistoryByReportId.get(reportId) ?? [];
      const newRecord = {
        version: lastEditVersion.toLowerCase(),
        summary: '修正期末金额[AI生成]',
        editor: 'admin',
        editTime: lastEditTime.slice(0, 16).replace('T', ' '),
        modificationStats: `${financialReportList.length}/${financialReportList.length}`,
      };
      editHistoryByReportId.set(reportId, [newRecord, ...historyItems]);

      return resultSuccess(updated);
    },
  },

  /** 获取财务报表概览（按年份维度，支持与列表相同的筛选参数以限定统计范围） */
  {
    url: '/basic-api/asset-management-database/financial-database/getFinancialReportOverview',
    timeout: 200,
    method: 'get',
    response: ({ query }: { query: Recordable }) => {
      let years: number[] | undefined;
      const raw = query.years;
      if (raw != null) {
        if (Array.isArray(raw)) {
          years = raw.map((v: unknown) => Number(v)).filter((n) => !Number.isNaN(n));
        } else if (typeof raw === 'string') {
          try {
            const parsed = JSON.parse(raw);
            years = Array.isArray(parsed)
              ? parsed.map(Number).filter((n: number) => !Number.isNaN(n))
              : undefined;
          } catch {
            years = raw
              .split(',')
              .map((s: string) => Number(s.trim()))
              .filter((n) => !Number.isNaN(n));
          }
        }
      }
      const hasFilter =
        query.enterpriseName != null ||
        query.industry != null ||
        query.noticeType != null ||
        query.createStartTime != null ||
        query.createEndTime != null;
      const filterQuery = hasFilter ? query : undefined;
      const list = getFinancialReportOverview(years?.length ? years : undefined, filterQuery);
      return resultSuccess(list);
    },
  },

  // ========== 财报上传/轮询/三表/校验 Mock ==========

  /** 异步上传财报 Excel */
  // {
  //   url: '/basic-api/financial-statements/statistics/async',
  //   timeout: 500,
  //   method: 'post',
  //   response: () => {
  //     const taskId = 'task_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  //     mockTaskStore.set(taskId, {
  //       startTime: Date.now(),
  //       pollCount: 0,
  //       stepDurations: genStepDurations(mockProgressSteps.length),
  //     });
  //     lastUploadStartTime = Date.now();
  //     return resultSuccess({ taskId });
  //   },
  // },

  /** 异步上传财报 OCR */
  // {
  //   url: '/basic-api/financial-statements/ocr/async',
  //   timeout: 500,
  //   method: 'post',
  //   response: () => {
  //     const taskId = 'task_ocr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  //     mockTaskStore.set(taskId, {
  //       startTime: Date.now(),
  //       pollCount: 0,
  //       stepDurations: genStepDurations(mockProgressSteps.length),
  //     });
  //     lastUploadStartTime = Date.now();
  //     return resultSuccess({ taskId });
  //   },
  // },

  // /** 轮询识别任务进度 */
  // {
  //   url: '/basic-api/financial-statements/statistics/tasks/:taskId',
  //   timeout: 300,
  //   method: 'get',
  //   response: (requestData: any) => {
  //     // 生产模式下 createProdMockServer 不向 handler 传递 url 参数，需要兼容处理
  //     const url = requestData?.url || '';
  //     const taskId = url ? url.split('/').pop()?.split('?')[0] || '' : '';
  //     let task = mockTaskStore.get(taskId);

  //     // 回退：当 mockTaskStore 查找失败时（生产模式），使用最近一次上传时间模拟进度
  //     if (!task && lastUploadStartTime > 0) {
  //       task = {
  //         startTime: lastUploadStartTime,
  //         pollCount: 0,
  //         stepDurations: genStepDurations(mockProgressSteps.length),
  //       };
  //     }

  //     if (!task) {
  //       // 无可用任务信息，返回已完成
  //       return resultSuccess({
  //         taskId,
  //         status: 'done',
  //         progress: 100,
  //         stepDescription: '处理完成',
  //         steps: mockProgressSteps.map((s) => ({ ...s, status: 'done' })),
  //         resultId: '1',
  //       });
  //     }

  //     task.pollCount++;
  //     const elapsed = Date.now() - task.startTime;
  //     const stepDurations = task.stepDurations;

  //     // 累计各步结束时间点
  //     const stepEndTimes: number[] = [];
  //     let acc = 0;
  //     for (const d of stepDurations) {
  //       acc += d;
  //       stepEndTimes.push(acc);
  //     }
  //     const TOTAL_DURATION = acc;

  //     if (elapsed >= TOTAL_DURATION) {
  //       mockTaskStore.delete(taskId);
  //       lastUploadStartTime = 0;
  //       return resultSuccess({
  //         taskId,
  //         status: 'done',
  //         progress: 100,
  //         stepDescription: '处理完成',
  //         steps: mockProgressSteps.map((s, i) => ({
  //           ...s,
  //           status: 'done',
  //           elapsed: Math.floor(stepDurations[i] / 1000),
  //         })),
  //         resultId: '1',
  //       });
  //     }

  //     // 确定当前激活步骤
  //     let activeStepIdx = 0;
  //     for (let i = 0; i < stepEndTimes.length; i++) {
  //       if (elapsed < stepEndTimes[i]) {
  //         activeStepIdx = i;
  //         break;
  //       }
  //     }
  //     const progress = Math.floor((elapsed / TOTAL_DURATION) * 100);

  //     const steps = mockProgressSteps.map((s, i) => ({
  //       ...s,
  //       status: i < activeStepIdx ? 'done' : i === activeStepIdx ? 'active' : 'pending',
  //       // 已完成步骤固定显示该步实际时长（秒），当前激活步骤显示步内已用时，未开始步骤不显示
  //       elapsed:
  //         i < activeStepIdx
  //           ? Math.floor(stepDurations[i] / 1000)
  //           : i === activeStepIdx
  //             ? Math.floor((elapsed - (i > 0 ? stepEndTimes[i - 1] : 0)) / 1000)
  //             : undefined,
  //     }));

  //     return resultSuccess({
  //       taskId,
  //       status: 'processing',
  //       progress,
  //       stepDescription: mockProgressSteps[activeStepIdx].label,
  //       steps,
  //     });
  //   },
  // },

  // /** 确认提交财报数据 */
  // {
  //   url: '/basic-api/financial-statements/statistics/confirm',
  //   timeout: 300,
  //   method: 'post',
  //   response: () => {
  //     return resultSuccess(true);
  //   },
  // },

  /** 获取资产负债表数据 */
  {
    url: '/basic-api/asset/enterprise-balance',
    timeout: 300,
    method: 'get',
    response: () => {
      const data = financialStatementResult.asset_liability || {};
      return resultSuccess({
        ...data,
        eiCode: 'GZSY001',
        reportYear: financialStatementResult.report_year,
        reportMonth: financialStatementResult.report_month,
      });
    },
  },

  /** 获取利润表数据 */
  {
    url: '/basic-api/asset/enterprise-profit-loss',
    timeout: 300,
    method: 'get',
    response: () => {
      const data = financialStatementResult.profit_loss || {};
      return resultSuccess({
        ...data,
        eiCode: 'GZSY001',
        reportYear: financialStatementResult.report_year,
        reportMonth: financialStatementResult.report_month,
      });
    },
  },

  /** 获取现金流量表数据 */
  {
    url: '/basic-api/asset/enterprise-cashflow',
    timeout: 300,
    method: 'get',
    response: () => {
      const data = financialStatementResult.cash_flow || {};
      return resultSuccess({
        ...data,
        eiCode: 'GZSY001',
        reportYear: financialStatementResult.report_year,
        reportMonth: financialStatementResult.report_month,
      });
    },
  },

  /** 企业列表选项 */
  {
    url: '/basic-api/asset/enterprise-profile/options',
    timeout: 200,
    method: 'get',
    response: () => {
      /* TODO: 此接口需要真实对接，当前为 Mock 数据 */
      return resultSuccess([
        { enterprise_id: 31, eiName: '广州三叶电机有限公司' },
        { enterprise_id: 30, eiName: '科城爱高智慧能源科技(广州)有限公司' },
      ]);
    },
  },

  /** 数据校验 */
  /* TODO: 待后端提供真实接口地址和参数定义 */
  {
    url: '/basic-api/asset-management-database/financial-database/validateFinancialData',
    timeout: 500,
    method: 'post',
    response: ({ body }: { body: Recordable }) => {
      const { tableType } = body || {};
      // Demo 阶段：模拟校验结果，随机返回成功或轻微错误
      const rand = Math.random();
      if (rand < 0.6) {
        return resultSuccess({
          valid: true,
          errors: [],
        });
      }
      const errorMap: Record<string, string> = {
        balance: '资产负债表',
        profitLoss: '利润表',
        cashflow: '现金流量表',
      };
      const tableName = errorMap[tableType] || '未知报表';
      return resultSuccess({
        valid: false,
        errors: [
          {
            tableName,
            message: `${tableName}中"资产总计"与"负债总计+所有者权益总计"不平衡，差额 0.01 元`,
          },
        ],
      });
    },
  },
] as MockMethod[];
