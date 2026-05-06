import { MockMethod } from 'vite-plugin-mock';
import { resultSuccess } from '../_util';

/** 申报创建 mock 内存（调试用） */
const enterpriseRatingApplications: { id: string; createdAt: string; body: unknown }[] = [];

/**
 * 评分评级模拟数据
 */

// 树形列表数据（收藏/详情等 mock 仍依赖）
const ratingTreeData = [
  {
    id: 'er-001',
    name: '广州三叶电机有限公司',
    shortName: '三叶电机',
    latestRating: '优秀级',
    baseScore: 90,
    additionalScore: 5,
    shareholdingRatio: 41.67,
    shareholdingType: 'controlling',
    managementLevel: '2',
    status: 'normal',
    revenueYoY: 12.5,
    netProfitYoY: 8.3,
    debtRatio: 45.2,
    riskWarning: '',
    isFavorite: true,
    children: [
      {
        id: 'er-001-1',
        name: '广州三叶新能源科技有限公司',
        shortName: '三叶新能源',
        latestRating: '安全级',
        baseScore: 85,
        additionalScore: 3,
        shareholdingRatio: 100,
        shareholdingType: 'wholly-owned',
        managementLevel: '3',
        status: 'normal',
        revenueYoY: 18.2,
        netProfitYoY: 15.6,
        debtRatio: 38.7,
        riskWarning: '',
        isFavorite: false,
      },
      {
        id: 'er-001-2',
        name: '广州三叶智能装备有限公司',
        shortName: '三叶智能',
        latestRating: '发展级',
        baseScore: 78,
        additionalScore: -3,
        shareholdingRatio: 65,
        shareholdingType: 'controlling',
        managementLevel: '3',
        status: 'normal',
        revenueYoY: -5.1,
        netProfitYoY: -12.3,
        debtRatio: 52.4,
        riskWarning: '营收下降，需关注',
        isFavorite: false,
      },
    ],
  },
  {
    id: 'er-002',
    name: '深圳华控投资集团有限公司',
    shortName: '华控投资',
    latestRating: '关注级',
    baseScore: 70,
    additionalScore: -5,
    shareholdingRatio: 30,
    shareholdingType: 'participating',
    managementLevel: '2',
    status: 'normal',
    revenueYoY: -8.7,
    netProfitYoY: -22.1,
    debtRatio: 68.9,
    riskWarning: '负债率偏高，净利润大幅下降',
    isFavorite: false,
    children: [
      {
        id: 'er-002-1',
        name: '深圳华控新材料有限公司',
        shortName: '华控新材料',
        latestRating: '风险级',
        baseScore: 55,
        additionalScore: -8,
        shareholdingRatio: 100,
        shareholdingType: 'wholly-owned',
        managementLevel: '3',
        status: 'changing',
        revenueYoY: -25.3,
        netProfitYoY: -45.6,
        debtRatio: 78.2,
        riskWarning: '严重亏损，债务风险较高',
        isFavorite: false,
      },
    ],
  },
  {
    id: 'er-003',
    name: '珠海横琴科技发展有限公司',
    shortName: '横琴科技',
    latestRating: '安全级',
    baseScore: 88,
    additionalScore: 2,
    shareholdingRatio: 51,
    shareholdingType: 'actual-control-trusteeship',
    managementLevel: '2',
    status: 'normal',
    revenueYoY: 22.8,
    netProfitYoY: 18.9,
    debtRatio: 35.1,
    riskWarning: '',
    isFavorite: true,
    children: [],
  },
  {
    id: 'er-004',
    name: '佛山顺德精密制造有限公司',
    shortName: '顺德精密',
    latestRating: '发展级',
    baseScore: 80,
    additionalScore: 0,
    shareholdingRatio: 20,
    shareholdingType: 'participating',
    managementLevel: '3',
    status: 'normal',
    revenueYoY: 5.6,
    netProfitYoY: 3.2,
    debtRatio: 42.3,
    riskWarning: '',
    isFavorite: false,
  },
  {
    id: 'er-005',
    name: '东莞市恒达电子科技有限公司',
    shortName: '恒达电子',
    latestRating: '响应级',
    baseScore: 45,
    additionalScore: -10,
    shareholdingRatio: 15,
    shareholdingType: 'participating',
    managementLevel: '5',
    status: 'cancelled',
    revenueYoY: -50.2,
    netProfitYoY: -80.1,
    debtRatio: 92.5,
    riskWarning: '企业已注销，存在严重风险',
    isFavorite: false,
  },
];

// 行业选项
const industryOptions = [
  { label: '制造业', value: 'manufacturing' },
  { label: '信息技术', value: 'it' },
  { label: '金融业', value: 'finance' },
  { label: '房地产', value: 'real-estate' },
  { label: '能源', value: 'energy' },
  { label: '医疗健康', value: 'healthcare' },
  /* TODO: 占位数据，后续从后端获取真实行业分类 */
];

// 季度选项
const quarterOptions = [
  { label: '2025年第4季度', value: '2025-Q4' },
  { label: '2025年第3季度', value: '2025-Q3' },
  { label: '2025年第2季度', value: '2025-Q2' },
  { label: '2025年第1季度', value: '2025-Q1' },
  { label: '2024年第4季度', value: '2024-Q4' },
  { label: '2024年第3季度', value: '2024-Q3' },
];

// 历史评级：list[0] 为顶栏+最新期快照，list[1] 起为过往季度（表格）
const historyDataMap: Record<
  string,
  {
    list: Array<{
      id: string;
      quarter: string;
      ratingLevel: string;
      baseScore: number;
      additionalScore: number;
      totalScore: number;
      revenueYoY: number | null;
      netProfitYoY: number | null;
      debtRatio: number | null;
      operationSummary: string;
      riskWarning: string;
      enterpriseId?: string;
      name?: string;
      latestQuarter?: string;
      latestRating?: string;
      latestSummary?: string;
    }>;
  }
> = {
  'er-001': {
    list: [
      {
        id: 'er-001-h-latest',
        enterpriseId: 'er-001',
        name: '广州三叶电机有限公司',
        latestQuarter: '2025Q4',
        latestRating: '优秀级',
        latestSummary:
          '较上年度基本稳定。总体财务表现稳健，资产规模超5亿，现金储备充裕，但资产总额有所收缩，主要受宏观能源需求波动影响，但核心节能技术需求持续。',
        quarter: '2025Q4',
        ratingLevel: '优秀级',
        baseScore: 90,
        additionalScore: 5,
        totalScore: 95,
        revenueYoY: 12.5,
        netProfitYoY: 8.3,
        debtRatio: 45.2,
        operationSummary: '总体财务表现稳健，资产规模超5亿，现金储备充裕。',
        riskWarning: '无风险提示',
      },
      {
        id: 'er-001-h-2025Q3',
        quarter: '2025Q3',
        ratingLevel: '优秀级',
        baseScore: 90,
        additionalScore: 5,
        totalScore: 95,
        revenueYoY: 37,
        netProfitYoY: 12,
        debtRatio: 55.36,
        operationSummary:
          '聚焦核心业务深耕，控成本、提效率，营收与利润实现同向增长，经营基本面扎实。',
        riskWarning: '无风险提示',
      },
      {
        id: 'er-001-h-2025Q2',
        quarter: '2025Q2',
        ratingLevel: '安全级',
        baseScore: 87,
        additionalScore: 2,
        totalScore: 89,
        revenueYoY: 18.9,
        netProfitYoY: 2.6,
        debtRatio: 81.5,
        operationSummary: '渠道拓展节奏偏缓，区域市场渗透不足，叠加竞品价格战冲击，短期盈利承压。',
        riskWarning: '无风险提示',
      },
      {
        id: 'er-001-h-2025Q1',
        quarter: '2025Q1',
        ratingLevel: '优秀级',
        baseScore: 92,
        additionalScore: 3,
        totalScore: 95,
        revenueYoY: 19.04,
        netProfitYoY: 4.26,
        debtRatio: 42.72,
        operationSummary:
          '技术研发投入占比提升，核心专利转化落地，新产品贡献增量营收，增长动能强劲。',
        riskWarning: '4起涉诉案件',
      },
      {
        id: 'er-001-h-2024Q4',
        quarter: '2024Q4',
        ratingLevel: '优秀级',
        baseScore: 80,
        additionalScore: 4,
        totalScore: 84,
        revenueYoY: 9.96,
        netProfitYoY: null,
        debtRatio: 23.86,
        operationSummary:
          '现金流管理稳健，应收账款周转效率高，抗风险能力突出，为后续扩张储备充足弹药。',
        riskWarning: '无风险提示',
      },
      {
        id: 'er-001-h-2024Q3',
        quarter: '2024Q3',
        ratingLevel: '安全级',
        baseScore: 83,
        additionalScore: 1,
        totalScore: 84,
        revenueYoY: null,
        netProfitYoY: null,
        debtRatio: null,
        operationSummary:
          '多元化布局步子迈得过快，部分新业务持续亏损拖累整体业绩，亟待优化业务结构。',
        riskWarning: '无风险提示',
      },
    ],
  },
  /* 树形子节点须单独配置，否则 getHistory 会回退 er-001，顶栏名称与列表不一致 */
  'er-001-1': {
    list: [
      {
        id: 'er-001-1-h-latest',
        enterpriseId: 'er-001-1',
        name: '广州三叶新能源科技有限公司',
        latestQuarter: '2025Q4',
        latestRating: '安全级',
        latestSummary:
          '新能源板块订单增长较快，营收与利润同比改善明显；产能爬坡与供应链议价仍是关注重点，整体经营处于安全区间。',
        quarter: '2025Q4',
        ratingLevel: '安全级',
        baseScore: 85,
        additionalScore: 3,
        totalScore: 88,
        revenueYoY: 18.2,
        netProfitYoY: 15.6,
        debtRatio: 38.7,
        operationSummary: '聚焦新能源驱动与储能配套，核心客户订单饱满，毛利率稳中有升。',
        riskWarning: '无风险提示',
      },
      {
        id: 'er-001-1-h-2025Q3',
        quarter: '2025Q3',
        ratingLevel: '安全级',
        baseScore: 84,
        additionalScore: 2,
        totalScore: 86,
        revenueYoY: 14.1,
        netProfitYoY: 11.2,
        debtRatio: 40.2,
        operationSummary: '产线利用率提升，费用管控见效，经营性现金流持续改善。',
        riskWarning: '无风险提示',
      },
      {
        id: 'er-001-1-h-2025Q2',
        quarter: '2025Q2',
        ratingLevel: '发展级',
        baseScore: 80,
        additionalScore: 0,
        totalScore: 80,
        revenueYoY: 9.5,
        netProfitYoY: 4.8,
        debtRatio: 44.0,
        operationSummary: '新产线试产阶段良率波动，短期对利润形成一定拖累。',
        riskWarning: '无风险提示',
      },
    ],
  },
  'er-001-2': {
    list: [
      {
        id: 'er-001-2-h-latest',
        enterpriseId: 'er-001-2',
        name: '广州三叶智能装备有限公司',
        latestQuarter: '2025Q4',
        latestRating: '发展级',
        latestSummary:
          '智能装备业务处于结构调整期，营收同比回落，盈利承压；公司已制定降本与客户结构优化方案，风险总体可控。',
        quarter: '2025Q4',
        ratingLevel: '发展级',
        baseScore: 78,
        additionalScore: -3,
        totalScore: 75,
        revenueYoY: -5.1,
        netProfitYoY: -12.3,
        debtRatio: 52.4,
        operationSummary: '部分传统产品线需求疲软，新业务占比尚低，利润修复仍需时间。',
        riskWarning: '营收下降，需关注',
      },
      {
        id: 'er-001-2-h-2025Q3',
        quarter: '2025Q3',
        ratingLevel: '发展级',
        baseScore: 79,
        additionalScore: -2,
        totalScore: 77,
        revenueYoY: -3.2,
        netProfitYoY: -8.1,
        debtRatio: 51.0,
        operationSummary: '订单交付节奏放缓，库存周转天数上升。',
        riskWarning: '营收下降，需关注',
      },
    ],
  },
};

// 详情数据
const detailDataMap: Record<string, any> = {
  'er-001': {
    id: 'er-001',
    name: '广州三叶电机有限公司',
    shortName: '三叶电机',
    ratingScore: 95,
    ratingLevel: '优秀级',
    ratingDescription:
      '该企业经营状况稳健，财务指标表现优异，主营业务持续增长，资产负债结构合理，现金流充裕，市场竞争力较强，整体风险可控。',
    coreIssues: ['资产总额较年初下降', '货币资金下降', '增速放缓'],
    highlights: ['负债大幅下降', '坏账率降低', '现金储备充裕'],
    projectInfo: {
      establishDate: '1999年11月2日',
      companyIntro:
        '广州三叶电机有限公司成立于1999年，是一家专业从事电机研发、生产和销售的高新技术企业。公司主营产品包括工业电机、新能源汽车驱动电机、家用电器电机等，产品广泛应用于制造业、新能源、家电等领域。公司拥有多项核心专利技术，年产能超过500万台。',
      industry: '制造业-铁路、船舶、航空航天和其他运输设备制造业',
      companyType: '非公众公司',
      annualProgress:
        '2025年度，公司完成了新能源驱动电机产线的扩建项目，新增产能200万台/年；完成了与某知名新能源汽车品牌的战略合作签约；启动了智能制造数字化改造项目一期工程。',
      operatingCondition:
        '公司处于成熟发展阶段，在工业电机细分市场处于国内领先水平。研发方面，2025年新增专利申请12项，其中发明专利5项。生产方面，产能利用率保持在85%以上。销售方面，国内外订单稳定增长，海外市场营收占比提升至25%。全年实现营业收入15.6亿元，同比增长12.5%；净利润1.8亿元，同比增长8.3%。员工总数1,200人，其中研发人员占比18%。暂无股权融资计划。',
      specialNote: '非上市公司',
      litigationInfo:
        '报告期内，公司作为原告涉及1起专利侵权诉讼，涉案金额200万元，目前案件正在审理中，预计2026年上半年结案。公司已做好相应的诉讼准备，对经营不构成重大影响。',
    },
    shareholderEquity: [
      {
        investor: '科学城（广州）投资集团有限公司',
        time: '2013-04-09',
        paidAmount: 278.54,
        shareholdingRatio: 7.33,
        remark: '张三（董事长）、李四（监事）',
      },
      {
        investor: '广州珠江投资有限公司',
        time: '2015-06-15',
        paidAmount: 100.0,
        shareholdingRatio: 3.0,
        remark: '王五（董事）',
      },
    ],
    shareholderEquityTotal: {
      paidAmountTotal: 378.54,
      shareholdingRatioTotal: 10.33,
    },
    repurchaseClauses: [
      {
        obligor: '华润集团有限公司',
        triggerCondition: '公司被强制退市、公司被吊销',
        repurchaseTime: '2023-06-01',
        repurchaseAmount: '1000万元',
        repurchaseRate: '1.00%',
        penaltyAgreement: '逾期未回购的，每逾期一天，按照回购金额的万分之五支付违约金',
        remark: '无',
      },
    ],
    otherKeyClauses: [
      {
        title: '业绩对赌条款',
        triggerCondition: '目标企业 2026 年度经审计净利润未达到 5000 万元',
        executionNode: '2027 年 4 月 30 日前（审计报告出具后 10 个工作日内）',
        rightsObligations:
          '1. 目标企业实际控制人需向投资机构现金补偿差额；\n2. 或向投资机构无偿转让对应比例的股权',
        executionStatus: '暂未到执行节点',
      },
      {
        title: '优先出售条款',
        triggerCondition:
          '1. 创始股东拟向第三方转让其持有的公司股权（转让比例≥5%）；\n2. 第三方收购价格不低于公司当前估值的 1.2 倍',
        executionNode:
          '1. 创始股东发出股权转让通知后 5 个工作日内（投资机构行驶优先购买权的期限）；\n2. 股权交割完成前 3 个工作日（投资机构与第三方同步完成股权过户）',
        rightsObligations:
          '1. 投资机构有权按同等价格、同等条件优先购买创始股东拟转让的全部 / 部分股权；\n2. 若投资机构进购买部分股权，剩余股权方可向第三方转让；\n3. 创始股东需配合投资机构完成股权变更的工商登记手续；\n4. 第三方需同意投资机构的优先购买权安排',
        executionStatus: '暂未触发',
      },
    ],
    topShareholders: [
      {
        shareholder: '株式会社三叶',
        subscribedAmount: 1583.46,
        paidAmount: 1583.46,
        shareholdingRatio: '41.67%',
        remark: '无',
      },
      {
        shareholder: '科学城（广州）投资集团有限公司',
        subscribedAmount: 278.54,
        paidAmount: 278.54,
        shareholdingRatio: '7.33%',
        remark: '无',
      },
      {
        shareholder: '广州珠江投资有限公司',
        subscribedAmount: 200.0,
        paidAmount: 200.0,
        shareholdingRatio: '5.26%',
        remark: '无',
      },
      {
        shareholder: '广州开发区建设投资集团有限公司',
        subscribedAmount: 180.0,
        paidAmount: 180.0,
        shareholdingRatio: '4.74%',
        remark: '无',
      },
      {
        shareholder: '张伟',
        subscribedAmount: 150.0,
        paidAmount: 150.0,
        shareholdingRatio: '3.95%',
        remark: '自然人股东',
      },
    ],
    internalLoanGuarantee: {
      lenders: [
        {
          partyName: '广州珠江投资有限公司',
          amount: '1000万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '4.00%',
          isOverdue: '否',
          remark: '无',
        },
      ],
      borrowers: [
        {
          partyName: '广州富力投资有限公司',
          amount: '500万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '4.00%',
          isOverdue: '否',
          remark: '无',
        },
      ],
      guarantors: [
        {
          partyName: '广州开发区建设投资集团有限公司',
          amount: '200万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '0.50%',
          isOverdue: '否',
          remark: '无',
        },
      ],
      guaranteedParties: [
        {
          partyName: '广州天河投资有限公司',
          amount: '100万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '0.50%',
          isOverdue: '否',
          remark: '无',
        },
      ],
    },
    externalLoanGuarantee: {
      lenders: [
        {
          partyName: '中国银行股份有限公司广州分行',
          amount: '1000万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '4.00%',
          isOverdue: '否',
          isSameRatio: '否',
          remark: '无',
        },
      ],
      borrowers: [
        {
          partyName: '广州富力投资有限公司',
          amount: '500万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '4.00%',
          isOverdue: '否',
          isSameRatio: '否',
          remark: '无',
        },
      ],
      guarantors: [
        {
          partyName: '广州开发区建设投资集团有限公司',
          amount: '200万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '0.50%',
          isOverdue: '否',
          isSameRatio: '否',
          remark: '无',
        },
      ],
      guaranteedParties: [
        {
          partyName: '广州天河投资有限公司',
          amount: '100万元',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          rate: '0.50%',
          isOverdue: '否',
          isSameRatio: '否',
          remark: '无',
        },
      ],
    },
    riskMatters:
      '报告期内，公司涉及1起专利侵权诉讼（作为原告），涉案金额200万元，案件正在审理中。此外，子公司广州三叶智能装备有限公司因环保设施整改问题收到当地环保局的整改通知，已制定整改方案并正在推进实施，预计2026年第一季度完成整改。整体来看，公司风险事项数量较少、影响可控，不影响正常生产经营活动。',
    gradingInfo: {
      enterpriseNature: '全资控股公司',
      baseScore: 90,
      additionalScore: 5,
      totalScore: 95,
      grade: '优秀级',
      subScores: {
        basicIndicatorsScore: 30,
        operatingStageScore: 20,
        cashFlowScore: 20,
        budgetScore: 20,
      },
      scoringCriteria: {
        basicIndicators: [
          { name: '资产负债率', score: 10 },
          { name: '毛利率', score: 10 },
          { name: '净利率', score: 10 },
          { name: '现金比率', score: 10 },
          { name: '流动比率', score: 10 },
          { name: '总资产周转率', score: 10 },
          { name: '现金流量净额同比变动', score: 10 },
          { name: '管理费用占收入比重变动', score: 10 },
        ],
        operatingStage: {
          type: '初创期',
          items: [
            { name: '营收环比增长率', score: 10 },
            { name: '净利润环比增长率', score: 10 },
            { name: '管理费用占收入比重环比变动比例', score: 10 },
          ],
        },
        cashFlow: {
          type: '有现金流',
          items: [
            { name: '经营活动现金流量净额同比变动比例', score: 10 },
            { name: '现金流量净额同比变动比例', score: 10 },
            { name: '现金流覆盖率', score: 10 },
            { name: '货币资金保障月数', score: 10 },
          ],
        },
        budget: [
          { name: '营收达成率', score: 10 },
          { name: '净利润达成率', score: 10 },
        ],
      },
    },
    workPlan: [
      {
        label: '业务协同及赋能发展建议',
        content:
          '针对安全级子公司，推动其与集团核心业务线的供应链协同，本月内完成2场业务对接会，输出协同落地清单；',
      },
      {
        label: '专项审计安排',
        content:
          '对风险级参股公司启动财务专项审计，下周确定审计机构并进场，20个工作日内出具审计报告；',
      },
      {
        label: '风险小组讨论',
        content: '于本周三提请风险小组召开专题会，审议关注级子公司的资金支持方案；',
      },
      {
        label: '催款/回购提示函',
        content: '针对参股公司中逾期未履约的项目，3个工作日内完成《回购提示函》的拟定与发出；',
      },
      {
        label: '诉讼准备',
        content:
          '同步梳理风险级子公司的违约证据，联系法律顾问评估诉讼可行性，10个工作日内形成诉讼预案；',
      },
      {
        label: '其他事项',
        content: '本周内完成所有子公司评级结果的汇总台账，更新至集团AI资管系统。',
      },
    ],
  },
};

/** 以 er-001 完整详情为模板，按请求 id / 名称覆盖展示字段，其余结构不变 */
function cloneDetailTemplate() {
  return JSON.parse(JSON.stringify(detailDataMap['er-001']));
}

function buildDetailForRequest(rawId: string, nameFromQuery?: string) {
  const id = rawId || 'er-001';
  const detail = cloneDetailTemplate();
  const treeItem = findItemById(ratingTreeData, id);
  const qName = nameFromQuery?.trim();
  const displayName = qName || treeItem?.name || `企业（${id}）`;
  const displayShort =
    treeItem?.shortName || (displayName.length > 4 ? `${displayName.slice(0, 4)}…` : displayName);

  detail.id = id;
  detail.name = displayName;
  detail.shortName = displayShort;

  const intro = detail.projectInfo?.companyIntro;
  if (typeof intro === 'string') {
    detail.projectInfo.companyIntro = intro
      .replace(/广州三叶电机有限公司/g, displayName)
      .replace(/三叶电机/g, displayShort);
  }
  return detail;
}

function findItemById(items: any[], id: string): any {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findItemById(item.children, id);
      if (found) return found;
    }
  }
  return null;
}

type HistoryRow = (typeof historyDataMap)['er-001']['list'][number];

function findHistoryRowByReportId(
  reportId: string,
): { enterpriseId: string; row: HistoryRow } | null {
  for (const enterpriseId of Object.keys(historyDataMap)) {
    const list = historyDataMap[enterpriseId]?.list;
    if (!list?.length) continue;
    const row = list.find((r) => r.id === reportId);
    if (row) return { enterpriseId, row };
  }
  return null;
}

function quarterLabelFromRow(quarter: string) {
  const key = String(quarter).replace(/-/g, '');
  const staticOpt = quarterOptions.find((o) => String(o.value).replace(/-/g, '') === key);
  return staticOpt?.label ?? `评级期间 ${quarter}`;
}

function buildQuarterOptionsForEnterprise(enterpriseId: string) {
  const source = historyDataMap[enterpriseId] || historyDataMap['er-001'];
  return source.list.map((row) => ({
    label: quarterLabelFromRow(row.quarter),
    value: row.quarter,
    reportId: row.id,
  }));
}

/** 列表页顶部看板 mock（与 docs/private/项目管理评价图表2.html 一致） */
const listDashboardMock = {
  title: '2025年半年度评级',
  statCards: [
    { label: '总企业数', value: 401, unit: '家' },
    { label: '已评级企业', value: 342, unit: '家' },
    { label: '优秀项目', value: 401, unit: '家' },
    { label: '关注项目', value: 342, unit: '家' },
    { label: '风险项目', value: 59, unit: '家' },
    { label: '不评级企业', value: 59, unit: '家' },
  ],
  secondaryManagement: {
    totalCount: 38,
    distribution: {
      categories: ['安全', '发展', '关注', '风险', '响应'],
      values: [14, 7, 6, 6, 5],
    },
  },
  tertiaryAndBelow: {
    totalCount: 284,
    distribution: {
      categories: ['优秀', '安全', '发展', '关注', '风险', '响应'],
      values: [5, 41, 28, 81, 110, 19],
    },
  },
  fullEnterprise: {
    totalCount: 401,
    rose: [
      { name: '风险', value: 116 },
      { name: '关注', value: 87 },
      { name: '未评级', value: 59 },
      { name: '安全', value: 55 },
      { name: '发展', value: 35 },
      { name: '响应', value: 24 },
      { name: '优秀', value: 5 },
    ],
  },
  subsidiary: {
    totalCount: 190,
    distribution: {
      categories: ['优秀', '安全', '关注', '风险'],
      values: [2, 45, 63, 80],
    },
    composition: [
      { name: '优秀', value: 1.05 },
      { name: '安全', value: 23.68 },
      { name: '关注', value: 33.16 },
      { name: '风险', value: 42.11 },
    ],
  },
  equityParticipation: {
    totalCount: 152,
    distribution: {
      categories: ['优秀', '安全', '发展', '关注', '风险', '响应'],
      values: [3, 10, 35, 24, 36, 24],
    },
    composition: [
      { name: '优秀', value: 2.27 },
      { name: '安全', value: 7.58 },
      { name: '发展', value: 26.52 },
      { name: '关注', value: 18.18 },
      { name: '风险', value: 27.27 },
      { name: '响应', value: 18.18 },
    ],
  },
  periodOptions: [{ label: '2025年上半年', value: '2025H1' }],
  defaultPeriod: '2025H1',
};

export default [
  // 列表页顶部看板
  {
    url: '/api/enterprise-rating/listDashboard',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess(listDashboardMock);
    },
  },
  // 评分评级列表已对接真实接口 GET /api/asset/enterprise-grade/getListTreePage，此处不再提供 getList mock
  // 切换收藏状态
  {
    url: '/api/enterprise-rating/toggleFavorite',
    timeout: 200,
    method: 'post',
    response: ({ body }) => {
      const { id, isFavorite } = body;
      const item = findItemById(ratingTreeData, id);
      if (item) {
        item.isFavorite = isFavorite;
      }
      return resultSuccess(true);
    },
  },
  // 获取行业选项
  {
    url: '/api/enterprise-rating/getIndustryOptions',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess(industryOptions);
    },
  },
  // 获取评分评级详情
  {
    url: '/api/enterprise-rating/getDetail',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      const reportId = query.reportId != null ? String(query.reportId) : '';
      const id = String(query.id || 'er-001');
      const quarter = query.quarter != null ? String(query.quarter) : '';
      const nameQ = query.name != null ? String(query.name) : undefined;

      let enterpriseId = id;
      let ratingQuarter: string | undefined;

      if (reportId) {
        const found = findHistoryRowByReportId(reportId);
        if (found) {
          enterpriseId = found.enterpriseId;
          if (!quarter) {
            ratingQuarter = found.row.quarter;
          }
        }
      }
      if (quarter) {
        ratingQuarter = quarter;
      }

      const detail = buildDetailForRequest(enterpriseId, nameQ);
      if (ratingQuarter) {
        detail.ratingQuarter = ratingQuarter;
      }
      return resultSuccess(detail);
    },
  },
  // 获取季度选项（与该企业历史评级行对齐，带 reportId 供详情路由）
  {
    url: '/api/enterprise-rating/getQuarterOptions',
    timeout: 200,
    method: 'get',
    response: ({ query }) => {
      const id = String(query.id || 'er-001');
      return resultSuccess(buildQuarterOptionsForEnterprise(id));
    },
  },
  // 获取历史评级记录
  {
    url: '/api/enterprise-rating/getHistory',
    timeout: 240,
    method: 'get',
    response: ({ query }) => {
      const { id = 'er-001', page = 1, size = 10 } = query;
      const source = historyDataMap[id] || historyDataMap['er-001'];
      const full = source.list;
      const head = full[0];
      const historyRows = full.slice(1);
      const currentPage = Number(page) || 1;
      const currentPageSize = Number(size) || 10;
      const start = (currentPage - 1) * currentPageSize;
      const end = start + currentPageSize;
      const pageRows = historyRows.slice(start, end);

      return resultSuccess({
        list: head ? [head, ...pageRows] : [],
        total: historyRows.length,
      });
    },
  },
  // 评分评级申报创建（与 basic-api 前缀一致，供本地联调）
  {
    url: '/basic-api/enterprise-rating/createApplication',
    timeout: 400,
    method: 'post',
    response: ({ body }) => {
      const id = `era-${Date.now()}`;
      enterpriseRatingApplications.unshift({
        id,
        createdAt: new Date().toISOString(),
        body,
      });
      return resultSuccess({ id });
    },
  },
] as MockMethod[];
