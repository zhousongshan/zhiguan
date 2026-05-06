/**
 * 历史经营页 — 经营基本面表格列（多级表头 + 同比着色 + 表头复选框 UI）
 */
import { h } from 'vue';
import { Checkbox } from 'ant-design-vue';
import type { BasicColumn } from '@/components/Table';

const COLOR_UP = '#f5222d';
const COLOR_DOWN = '#52c41a';

export type HistoryOperationHeaderChecks = {
  revenue: boolean;
  netProfit: boolean;
  nrNetProfit: boolean;
  roe: boolean;
};

function fmt2(n: number) {
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function dashOr<T>(v: T | null | undefined, fmt: (x: T) => string): string {
  if (v === null || v === undefined) return '-';
  return fmt(v as T);
}

function renderYoyPct(pct: number | null | undefined) {
  if (pct === null || pct === undefined || Number.isNaN(Number(pct))) {
    return h('span', '-');
  }
  const n = Number(pct);
  const sign = n > 0 ? '+' : '';
  const text = `${sign}${fmt2(n)}%`;
  const color = n > 0 ? COLOR_UP : n < 0 ? COLOR_DOWN : '#595959';
  return h('span', { style: { color } }, text);
}

function headerWithCheckbox(
  label: string,
  checked: boolean,
  onUpdate: (v: boolean) => void,
) {
  return h(
    'span',
    {
      class: 'inline-flex items-center justify-center gap-1',
    },
    [
      h(Checkbox, {
        checked,
        'onUpdate:checked': onUpdate,
      }),
      h('span', label),
    ],
  );
}

export function createHistoryOperationTableColumns(
  headerChecks: HistoryOperationHeaderChecks,
  onHeaderCheckChange?: (patch: Partial<HistoryOperationHeaderChecks>) => void,
): BasicColumn[] {
  const set = (patch: Partial<HistoryOperationHeaderChecks>) => {
    onHeaderCheckChange?.(patch);
  };

  return [
    {
      title: '月度',
      dataIndex: 'month',
      key: 'month',
      width: 88,
      fixed: 'left',
      align: 'center',
    },
    {
      title: '',
      key: 'revenueGroup',
      align: 'center',
      customHeaderRender: () =>
        headerWithCheckbox('营业收入（万元）', headerChecks.revenue, (v) =>
          set({ revenue: v }),
        ),
      children: [
        {
          title: '数值',
          dataIndex: 'revenueWan',
          key: 'revenueWan',
          width: 100,
          align: 'center',
          customRender: ({ text }) => dashOr(text as number, fmt2),
        },
        {
          title: '同比',
          dataIndex: 'revenueYoyPct',
          key: 'revenueYoyPct',
          width: 96,
          align: 'center',
          customRender: ({ text }) => renderYoyPct(text as number),
        },
      ],
    },
    {
      title: '',
      key: 'netProfitGroup',
      align: 'center',
      customHeaderRender: () =>
        headerWithCheckbox('净利润（万元）', headerChecks.netProfit, (v) =>
          set({ netProfit: v }),
        ),
      children: [
        {
          title: '数值',
          dataIndex: 'netProfitWan',
          key: 'netProfitWan',
          width: 100,
          align: 'center',
          customRender: ({ text }) => dashOr(text as number, fmt2),
        },
        {
          title: '同比',
          dataIndex: 'netProfitYoyPct',
          key: 'netProfitYoyPct',
          width: 96,
          align: 'center',
          customRender: ({ text }) => renderYoyPct(text as number),
        },
      ],
    },
    {
      title: '',
      key: 'nrNetProfitGroup',
      align: 'center',
      customHeaderRender: () =>
        headerWithCheckbox('扣非净利润（万元）', headerChecks.nrNetProfit, (v) =>
          set({ nrNetProfit: v }),
        ),
      children: [
        {
          title: '数值',
          dataIndex: 'nrNetProfitWan',
          key: 'nrNetProfitWan',
          width: 104,
          align: 'center',
          customRender: ({ text }) => dashOr(text as number, fmt2),
        },
        {
          title: '同比',
          dataIndex: 'nrNetProfitYoyPct',
          key: 'nrNetProfitYoyPct',
          width: 96,
          align: 'center',
          customRender: ({ text }) => renderYoyPct(text as number),
        },
      ],
    },
    {
      title: '',
      key: 'roe',
      dataIndex: 'roePct',
      width: 88,
      align: 'center',
      customHeaderRender: () =>
        headerWithCheckbox('ROE', headerChecks.roe, (v) => set({ roe: v })),
      customRender: ({ text }) =>
        dashOr(text as number | null, (x) => `${fmt2(x)}%`),
    },
    {
      title: '毛利率',
      dataIndex: 'grossMarginPct',
      key: 'grossMarginPct',
      width: 96,
      align: 'center',
      customRender: ({ text }) =>
        dashOr(text as number | null, (x) => `${fmt2(x)}%`),
    },
    {
      title: '净利润率',
      dataIndex: 'netProfitMarginPct',
      key: 'netProfitMarginPct',
      width: 104,
      align: 'center',
      customRender: ({ text }) =>
        dashOr(text as number | null, (x) => `${fmt2(x)}%`),
    },
    {
      title: '营业利润率',
      dataIndex: 'operatingProfitMarginPct',
      key: 'operatingProfitMarginPct',
      width: 112,
      align: 'center',
      customRender: ({ text }) =>
        dashOr(text as number | null, (x) => `${fmt2(x)}%`),
    },
    {
      title: '现金流净额亿',
      dataIndex: 'netCashFlowYi',
      key: 'netCashFlowYi',
      width: 120,
      align: 'center',
      customRender: ({ text }) => dashOr(text as number | null, fmt2),
    },
    {
      title: '资产负债率',
      dataIndex: 'assetLiabilityPct',
      key: 'assetLiabilityPct',
      width: 112,
      align: 'center',
      customRender: ({ text }) =>
        dashOr(text as number | null, (x) => `${fmt2(x)}%`),
    },
    {
      title: '有息负债比',
      dataIndex: 'interestBearingDebtPct',
      key: 'interestBearingDebtPct',
      width: 112,
      align: 'center',
      customRender: ({ text }) =>
        dashOr(text as number | null, (x) => `${fmt2(x)}%`),
    },
    {
      title: '长短期负债比',
      dataIndex: 'longShortDebtRatio',
      key: 'longShortDebtRatio',
      width: 120,
      align: 'center',
      customRender: ({ text }) =>
        text === null || text === undefined ? '-' : fmt2(Number(text)),
    },
  ];
}
