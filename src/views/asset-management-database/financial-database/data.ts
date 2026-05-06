import { h } from 'vue';
import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import { getEnterpriseIndustriesApi } from '@/api/asset/enterprise-profile';
import type {
  EnterpriseBalanceData,
  EnterpriseProfitLossData,
  EnterpriseCashflowData,
  FinancialReportListItem,
} from '@/api/asset-management-database/financial-database/model';

/** 数值千分位格式化：123456.00 -> 123,456.00 */
function formatNumberWithThousands(text: string | number | null | undefined): string {
  if (text === null || text === undefined || text === '') return '';
  const num = Number(text);
  if (Number.isNaN(num)) return String(text);
  const parts = String(num).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

/** 从 API 字段值中提取数值（处理 { source, parsedValue } 结构） */
function extractNumericValue(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return val;
  if (typeof val === 'object' && val !== null && 'parsedValue' in val) {
    return (val as { parsedValue: number }).parsedValue;
  }
  return null;
}

// 获取表格列配置
export function getColumns(): BasicColumn[] {
  return [
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      align: 'left',
      width: 280,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '货币资金\n(万元)'),
      dataIndex: 'monetaryFunds',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '环比年初\n(%)'),
      dataIndex: 'monetaryFundsYoy',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '应收帐款\n(万元)'),
      dataIndex: 'accountsReceivable',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '环比年初\n(%)'),
      dataIndex: 'accountsReceivableYoy',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '预付账款\n(万元)'),
      dataIndex: 'prepaidAccounts',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '环比年初\n(%)'),
      dataIndex: 'prepaidAccountsYoy',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '其他应收款\n(万元)'),
      dataIndex: 'otherReceivables',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '环比年初\n(%)'),
      dataIndex: 'otherReceivablesYoy',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '总负债\n(万元)'),
      dataIndex: 'totalLiabilities',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '净资产\n(所有者权益)'),
      dataIndex: 'netAssets',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '总资产\n(万元)'),
      dataIndex: 'totalAssets',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '营业收入\n(万元)'),
      dataIndex: 'operatingRevenue',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '管理费用\n(万元)'),
      dataIndex: 'administrativeExpenses',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '净利润\n(万元)'),
      dataIndex: 'netProfit',
      width: 120,
    },
    {
      title: '',
      dataIndex: 'favorite',
      width: 80,
    },
  ];
}
// 获取表格搜索表单 Schema 配置
export function getSearchSchema(): FormSchema[] {
  return [
    {
      field: 'enterpriseName',
      label: '',
      component: 'Input',
      colProps: {
        span: 6,
      },
      itemProps: {
        colon: true,
        labelCol: {
          span: 0,
        },
      },
      componentProps: {
        placeholder: '请输入企业名称',
      },
    },
    {
      field: 'industry',
      label: '行业',
      component: 'ApiSelect',
      colProps: {
        span: 6,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        placeholder: '请选择行业',
        allowClear: true,
        api: getEnterpriseIndustriesApi,
        labelField: 'label',
        valueField: 'value',
        afterFetch: (list: string[] = []) =>
          list.map((item) => ({
            label: item,
            value: item,
          })),
      },
    },
    {
      field: 'noticeType',
      label: '公告类型',
      component: 'Select',
      colProps: {
        span: 6,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        options: [
          { value: 'annual', label: '年报' },
          { value: 'semiannual', label: '半年报' },
          { value: 'q1', label: '一季报' },
          { value: 'q3', label: '三季报' },
          { value: 'other', label: '其他' },
        ],
      },
    },
    {
      field: 'rangeTime',
      label: ' ',
      component: 'RangePicker',
      colProps: {
        span: 6,
      },
      labelWidth: 50,
    },
  ];
}
// 获取表格搜索表单配置
export function getFormConfig(): FormProps {
  return {
    labelWidth: 100,
    schemas: getSearchSchema(),
  };
}

/**
 * 获取资产负债表表格列配置（详情页-资产负债表 Tab）
 * 字段对应 model BalanceSheetItem
 */
export function getBalanceSheetColumns(): BasicColumn[] {
  return [
    { title: '报告期', dataIndex: 'reportPeriod', width: 140 },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '总资产\n(元)'),
      dataIndex: 'totalAssets',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'totalAssetsYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '固定资产\n(元)'),
      dataIndex: 'fixedAssets',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '货币资金\n(元)'),
      dataIndex: 'monetaryFunds',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'monetaryFundsYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '应收账款\n(元)'),
      dataIndex: 'accountsReceivable',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'accountsReceivableYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '存货\n(元)'),
      dataIndex: 'inventory',
      width: 110,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'inventoryYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '总负债\n(元)'),
      dataIndex: 'totalLiabilities',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'totalLiabilitiesYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '应付账款\n(元)'),
      dataIndex: 'accountsPayable',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'accountsPayableYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '预收账款\n(元)'),
      dataIndex: 'advancesFromCustomers',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'advancesFromCustomersYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '股东权益合计\n(元)'),
      dataIndex: 'totalShareholdersEquity',
      width: 140,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '同比\n(%)'),
      dataIndex: 'totalShareholdersEquityYoy',
      width: 90,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '资产负债率\n(%)'),
      dataIndex: 'debtToAssetRatio',
      width: 120,
    },
    { title: '上报日期', dataIndex: 'reportDate', width: 110 },
  ];
}

/**
 *资产负债表财务报表列表列配置（资产负债表报告详情中的表格）
 */
export function getBalanceSheetFinancialReportListColumns(): BasicColumn[] {
  return [
    { title: '行次', dataIndex: 'rowIndex', width: 80, align: 'center' },
    { title: '项目', dataIndex: 'itemName', align: 'left', width: 200 },
    {
      title: '期末金额',
      dataIndex: 'periodEndAmount',
      width: 140,
      edit: false,
      editComponent: 'InputNumber',
      editComponentProps: { precision: 2 },
      format: (text) => formatNumberWithThousands(text),
    },
    {
      title: '年初金额',
      dataIndex: 'beginningAmount',
      width: 140,
      format: (text) => formatNumberWithThousands(text),
    },
  ];
}

/**
 * 获取利润表表格列配置（详情页-利润表 Tab）
 */
export function getIncomeStatementColumns(): BasicColumn[] {
  return [
    { title: '报告期', dataIndex: 'reportPeriod', width: 140 },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '营业收入\n(元)'),
      dataIndex: 'operatingRevenue',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '毛利率\n(%)'),
      dataIndex: 'grossProfitMargin',
      width: 100,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '净利率\n(%)'),
      dataIndex: 'netProfitMargin',
      width: 100,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '扣非净利润\n(元)'),
      dataIndex: 'deductedNetProfit',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '销售费用\n(元)'),
      dataIndex: 'salesExpenses',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '管理费用\n(元)'),
      dataIndex: 'administrativeExpenses',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '研发费用\n(元)'),
      dataIndex: 'rdExpenses',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '财务费用\n(元)'),
      dataIndex: 'financialExpenses',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '费用率\n(%)'),
      dataIndex: 'expenseRatio',
      width: 100,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '归母净利润\n(元)'),
      dataIndex: 'netProfitAttributableToParent',
      width: 120,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '每股收益\n(元)'),
      dataIndex: 'earningsPerShare',
      width: 110,
    },
  ];
}

/**
 * 获取现金流量表表格列配置（详情页-现金流量表 Tab）
 */
export function getCashFlowStatementColumns(): BasicColumn[] {
  return [
    { title: '报告期', dataIndex: 'reportPeriod', width: 140 },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '经营活动现金流量净额\n(元)'),
      dataIndex: 'netCashFlowFromOperatingActivities',
      width: 160,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '投资活动现金流量净额\n(元)'),
      dataIndex: 'netCashFlowFromInvestingActivities',
      width: 160,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '筹资活动现金流量净额\n(元)'),
      dataIndex: 'netCashFlowFromFinancingActivities',
      width: 160,
    },
    {
      title: h('div', { style: { whiteSpace: 'pre-wrap' } }, '净现比\n(经营现金流/净利润)'),
      dataIndex: 'netCashToProfitRatio',
      width: 160,
    },
  ];
}

// ========== 数据校验态：三表字段映射 & 转换 ==========

/** 资产负债表字段 → 中文标签映射（期末字段, 年初字段） */
const balanceFieldMap: { field: string; fieldB: string; label: string }[] = [
  // 流动资产
  { field: 'eb_cash', fieldB: 'eb_cash_b', label: '货币资金' },
  { field: 'eb_fv_fa', fieldB: 'eb_fv_fa_b', label: '交易性金融资产' },
  { field: 'eb_deriv_fa', fieldB: 'eb_deriv_fa_b', label: '衍生金融资产' },
  { field: 'eb_bill_receivable', fieldB: 'eb_bill_receivable_b', label: '应收票据' },
  /* TODO: reveivable 为后端 typo，eb_debt_receivable / eb_debt_reveivable_b */
  { field: 'eb_debt_receivable', fieldB: 'eb_debt_reveivable_b', label: '应收账款' },
  { field: 'eb_recv', fieldB: 'eb_recv_b', label: '应收款项融资' },
  { field: 'eb_prepay', fieldB: 'eb_prepay_b', label: '预付款项' },
  { field: 'eb_other_recv', fieldB: 'eb_other_recv_b', label: '其他应收款' },
  { field: 'eb_inv', fieldB: 'eb_inv_b', label: '存货' },
  { field: 'eb_hfs_ast', fieldB: 'eb_hfs_ast_b', label: '持有待售资产' },
  { field: 'eb_noncur_due1y', fieldB: 'eb_noncur_due1y_b', label: '一年内到期的非流动资产' },
  { field: 'eb_other_cur_ast', fieldB: 'eb_other_cur_ast_b', label: '其他流动资产' },
  { field: 'eb_cur_ast_tot', fieldB: 'eb_cur_ast_tot_b', label: '流动资产合计' },
  // 非流动资产
  { field: 'eb_avail_sale_fa', fieldB: 'eb_avail_sale_fa_b', label: '可供出售金融资产' },
  { field: 'eb_htm', fieldB: 'eb_htm_b', label: '持有至到期投资' },
  { field: 'eb_lt_recv', fieldB: 'eb_lt_recv_b', label: '长期应收款' },
  { field: 'eb_lt_eq_inv', fieldB: 'eb_lt_eq_inv_b', label: '长期股权投资' },
  { field: 'eb_inv_prop', fieldB: 'eb_inv_prop_b', label: '投资性房地产' },
  { field: 'eb_fix_ast', fieldB: 'eb_fix_ast_b', label: '固定资产' },
  { field: 'eb_construct', fieldB: 'eb_construct_b', label: '在建工程' },
  { field: 'eb_bio_ast', fieldB: 'eb_bio_ast_b', label: '生产性生物资产' },
  { field: 'eb_oil_ast', fieldB: 'eb_oil_ast_b', label: '油气资产' },
  { field: 'eb_intang', fieldB: 'eb_intang_b', label: '无形资产' },
  { field: 'eb_dev_cost', fieldB: 'eb_dev_cost_b', label: '开发支出' },
  { field: 'eb_gw', fieldB: 'eb_gw_b', label: '商誉' },
  { field: 'eb_lt_defer', fieldB: 'eb_lt_defer_b', label: '长期待摊费用' },
  { field: 'eb_def_tax_ast', fieldB: 'eb_def_tax_ast_b', label: '递延所得税资产' },
  { field: 'eb_other_noncur_ast', fieldB: 'eb_other_noncur_ast_b', label: '其他非流动资产' },
  { field: 'eb_noncur_ast_tot', fieldB: 'eb_noncur_ast_tot_b', label: '非流动资产合计' },
  { field: 'eb_ast_tot', fieldB: 'eb_ast_tot_b', label: '资产总计' },
  // 流动负债
  { field: 'eb_st_borr', fieldB: 'eb_st_borr_b', label: '短期借款' },
  { field: 'eb_fv_liab', fieldB: 'eb_fv_liab_b', label: '交易性金融负债' },
  { field: 'eb_deriv_liab', fieldB: 'eb_deriv_liab_b', label: '衍生金融负债' },
  { field: 'eb_pay', fieldB: 'eb_pay_b', label: '应付票据及应付账款' },
  { field: 'eb_adv_rev', fieldB: 'eb_adv_rev_b', label: '预收款项' },
  { field: 'eb_emp_pay', fieldB: 'eb_emp_pay_b', label: '应付职工薪酬' },
  { field: 'eb_tax_pay', fieldB: 'eb_tax_pay_b', label: '应交税费' },
  { field: 'eb_other_pay', fieldB: 'eb_other_pay_b', label: '其他应付款' },
  { field: 'eb_hfs_liab', fieldB: 'eb_hfs_liab_b', label: '持有待售负债' },
  {
    field: 'eb_noncur_liab_due1y',
    fieldB: 'eb_noncur_liab_due1y_b',
    label: '一年内到期的非流动负债',
  },
  { field: 'eb_other_cur_liab', fieldB: 'eb_other_cur_liab_b', label: '其他流动负债' },
  { field: 'eb_cur_liab_tot', fieldB: 'eb_cur_liab_tot_b', label: '流动负债合计' },
  // 非流动负债
  { field: 'eb_lt_borr', fieldB: 'eb_lt_borr_b', label: '长期借款' },
  { field: 'eb_bond_pay', fieldB: 'eb_bond_pay_b', label: '应付债券' },
  { field: 'eb_lt_pay', fieldB: 'eb_lt_pay_b', label: '长期应付款' },
  { field: 'eb_est_liab', fieldB: 'eb_est_liab_b', label: '预计负债' },
  { field: 'eb_def_income', fieldB: 'eb_def_income_b', label: '递延收益' },
  { field: 'eb_def_tax_liab', fieldB: 'eb_def_tax_liab_b', label: '递延所得税负债' },
  { field: 'eb_other_noncur_liab', fieldB: 'eb_other_noncur_liab_b', label: '其他非流动负债' },
  { field: 'eb_noncur_liab_tot', fieldB: 'eb_noncur_liab_tot_b', label: '非流动负债合计' },
  { field: 'eb_liab_tot', fieldB: 'eb_liab_tot_b', label: '负债合计' },
  // 所有者权益
  { field: 'eb_share_cap', fieldB: 'eb_share_cap_b', label: '实收资本（或股本）' },
  { field: 'eb_other_eq', fieldB: 'eb_other_eq_b', label: '其他权益工具' },
  { field: 'eb_cap_reserve', fieldB: 'eb_cap_reserve_b', label: '资本公积' },
  { field: 'eb_less_treas_stock', fieldB: 'eb_less_treas_stock_b', label: '减：库存股' },
  { field: 'eb_oci', fieldB: 'eb_oci_b', label: '其他综合收益' },
  { field: 'eb_surplus', fieldB: 'eb_surplus_b', label: '盈余公积' },
  { field: 'eb_ret_earn', fieldB: 'eb_ret_earn_b', label: '未分配利润' },
  { field: 'eb_parent_eq_tot', fieldB: 'eb_parent_eq_tot_b', label: '归属于母公司所有者权益合计' },
  { field: 'eb_min_eq', fieldB: 'eb_min_eq_b', label: '少数股东权益' },
  { field: 'eb_eq_tot', fieldB: 'eb_eq_tot_b', label: '所有者权益合计' },
  { field: 'eb_liab_eq_tot', fieldB: 'eb_liab_eq_tot_b', label: '负债和所有者权益总计' },
];

/** 利润表字段 → 中文标签映射（本期_cur, 本年累计_ytd, 上期_prev） */
const profitLossFieldMap: { prefix: string; label: string }[] = [
  { prefix: 'epl_rev_tot', label: '营业总收入' },
  { prefix: 'epl_cost_tot', label: '营业总成本' },
  { prefix: 'epl_op_cost', label: '营业成本' },
  { prefix: 'epl_tax_add', label: '税金及附加' },
  { prefix: 'epl_sales_exp', label: '销售费用' },
  { prefix: 'epl_admin_exp', label: '管理费用' },
  { prefix: 'epl_rd_exp', label: '研发费用' },
  { prefix: 'epl_fin_exp', label: '财务费用' },
  { prefix: 'epl_int_ic', label: '其中：利息收入' },
  { prefix: 'epl_incl_int_exp', label: '利息支出' },
  { prefix: 'epl_inv_income', label: '投资收益' },
  { prefix: 'epl_fv_gain', label: '公允价值变动收益' },
  { prefix: 'epl_ast_impair', label: '资产减值损失' },
  { prefix: 'epl_ast_disposal', label: '资产处置收益' },
  { prefix: 'epl_other_inc', label: '其他收益' },
  { prefix: 'epl_op_enterprise_profit_loss', label: '营业利润' },
  { prefix: 'epl_nonop_inc', label: '营业外收入' },
  { prefix: 'epl_nonop_exp', label: '营业外支出' },
  { prefix: 'epl_enterprise_profit_loss_tot', label: '利润总额' },
  { prefix: 'epl_tax_exp', label: '所得税费用' },
  { prefix: 'epl_net_enterprise_profit_loss', label: '净利润' },
  { prefix: 'epl_parent_net', label: '归属于母公司所有者的净利润' },
  { prefix: 'epl_min_enterprise_profit_loss', label: '少数股东损益' },
  { prefix: 'epl_oci', label: '其他综合收益的税后净额' },
  { prefix: 'epl_total_oci', label: '综合收益总额' },
  { prefix: 'epl_eps_basic', label: '基本每股收益' },
  { prefix: 'epl_eps_diluted', label: '稀释每股收益' },
];

/** 现金流量表字段 → 中文标签映射（月度_m, 年度_p） */
const cashflowFieldMap: { prefix: string; label: string }[] = [
  // 经营活动
  { prefix: 'sales_service', label: '销售商品、提供劳务收到的现金' },
  { prefix: 'tax_refund', label: '收到的税费返还' },
  { prefix: 'operating_other_in', label: '收到其他与经营活动有关的现金' },
  { prefix: 'operating_inflow', label: '经营活动现金流入小计' },
  { prefix: 'purchase_service', label: '购买商品、接受劳务支付的现金' },
  { prefix: 'employee_paid', label: '支付给职工以及为职工支付的现金' },
  { prefix: 'tax_paid', label: '支付的各项税费' },
  { prefix: 'operating_other_out', label: '支付其他与经营活动有关的现金' },
  { prefix: 'operating_outflow', label: '经营活动现金流出小计' },
  { prefix: 'operating_net', label: '经营活动产生的现金流量净额' },
  // 投资活动
  { prefix: 'invest_received', label: '收回投资收到的现金' },
  { prefix: 'invest_income_received', label: '取得投资收益收到的现金' },
  {
    prefix: 'fixed_intangible_received',
    label: '处置固定资产、无形资产和其他长期资产收回的现金净额',
  },
  { prefix: 'invest_other_in', label: '收到其他与投资活动有关的现金' },
  { prefix: 'invest_inflow', label: '投资活动现金流入小计' },
  { prefix: 'fixed_intangible_paid', label: '购建固定资产、无形资产和其他长期资产支付的现金' },
  { prefix: 'invest_paid', label: '投资支付的现金' },
  { prefix: 'invest_other_out', label: '支付其他与投资活动有关的现金' },
  { prefix: 'invest_outflow', label: '投资活动现金流出小计' },
  { prefix: 'invest_net', label: '投资活动产生的现金流量净额' },
  // 筹资活动
  { prefix: 'absorb_invest', label: '吸收投资收到的现金' },
  { prefix: 'borrow_received', label: '取得借款收到的现金' },
  { prefix: 'finance_other_in', label: '收到其他与筹资活动有关的现金' },
  { prefix: 'finance_inflow', label: '筹资活动现金流入小计' },
  { prefix: 'repay_debt', label: '偿还债务支付的现金' },
  { prefix: 'dividend_interest_paid', label: '分配股利、利润或偿付利息支付的现金' },
  { prefix: 'finance_other_out', label: '支付其他与筹资活动有关的现金' },
  { prefix: 'finance_outflow', label: '筹资活动现金流出小计' },
  { prefix: 'finance_net', label: '筹资活动产生的现金流量净额' },
  // 汇总
  { prefix: 'exchange_effect', label: '汇率变动对现金的影响' },
  { prefix: 'cash_increase', label: '现金及现金等价物净增加额' },
  { prefix: 'cash_beginning', label: '期初现金及现金等价物余额' },
  { prefix: 'cash_ending', label: '期末现金及现金等价物余额' },
];

/**
 * 将资产负债表 API 数据转为表格行（行次、项目、期末金额、年初金额）
 */
export function transformBalanceDataToRows(data: EnterpriseBalanceData): FinancialReportListItem[] {
  return balanceFieldMap.map((item, index) => ({
    rowIndex: index + 1,
    itemName: item.label,
    periodEndAmount: extractNumericValue(data[item.field]) ?? 0,
    beginningAmount: extractNumericValue(data[item.fieldB]) ?? 0,
  }));
}

/** 利润表校验表格行 */
export interface ProfitLossReportRow {
  rowIndex: number;
  itemName: string;
  currentPeriod: number;
  yearToDate: number;
  previousPeriod: number;
}

/**
 * 将利润表 API 数据转为表格行（行次、项目、本期、本年累计、上期）
 */
export function transformProfitLossDataToRows(
  data: EnterpriseProfitLossData,
): ProfitLossReportRow[] {
  return profitLossFieldMap.map((item, index) => ({
    rowIndex: index + 1,
    itemName: item.label,
    currentPeriod: extractNumericValue(data[`${item.prefix}_cur`]) ?? 0,
    yearToDate: extractNumericValue(data[`${item.prefix}_ytd`]) ?? 0,
    previousPeriod: extractNumericValue(data[`${item.prefix}_prev`]) ?? 0,
  }));
}

/** 现金流量表校验表格行 */
export interface CashflowReportRow {
  rowIndex: number;
  itemName: string;
  monthly: number;
  annually: number;
}

/**
 * 将现金流量表 API 数据转为表格行（行次、项目、月度、年度/累计）
 */
export function transformCashflowDataToRows(data: EnterpriseCashflowData): CashflowReportRow[] {
  return cashflowFieldMap.map((item, index) => ({
    rowIndex: index + 1,
    itemName: item.label,
    monthly: extractNumericValue(data[`${item.prefix}_m`]) ?? 0,
    annually: extractNumericValue(data[`${item.prefix}_p`]) ?? 0,
  }));
}

/**
 * 利润表校验列配置
 */
export function getProfitLossValidationColumns(): BasicColumn[] {
  return [
    { title: '行次', dataIndex: 'rowIndex', width: 80, align: 'center' },
    { title: '项目', dataIndex: 'itemName', align: 'left', width: 200 },
    {
      title: '本期金额',
      dataIndex: 'currentPeriod',
      width: 140,
      edit: false,
      editComponent: 'InputNumber',
      editComponentProps: { precision: 2 },
      format: (text) => formatNumberWithThousands(text),
    },
    {
      title: '本年累计金额',
      dataIndex: 'yearToDate',
      width: 140,
      edit: false,
      editComponent: 'InputNumber',
      editComponentProps: { precision: 2 },
      format: (text) => formatNumberWithThousands(text),
    },
    {
      title: '上期金额',
      dataIndex: 'previousPeriod',
      width: 140,
      format: (text) => formatNumberWithThousands(text),
    },
  ];
}

/**
 * 现金流量表校验列配置
 */
export function getCashflowValidationColumns(): BasicColumn[] {
  return [
    { title: '行次', dataIndex: 'rowIndex', width: 80, align: 'center' },
    { title: '项目', dataIndex: 'itemName', align: 'left', width: 200 },
    {
      title: '月度金额',
      dataIndex: 'monthly',
      width: 140,
      edit: false,
      editComponent: 'InputNumber',
      editComponentProps: { precision: 2 },
      format: (text) => formatNumberWithThousands(text),
    },
    {
      title: '年度/累计金额',
      dataIndex: 'annually',
      width: 140,
      edit: false,
      editComponent: 'InputNumber',
      editComponentProps: { precision: 2 },
      format: (text) => formatNumberWithThousands(text),
    },
  ];
}
