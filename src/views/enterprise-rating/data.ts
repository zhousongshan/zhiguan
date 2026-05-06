/**
 * 评分评级列表页面配置
 */
import { h } from 'vue';
import { RouterLink } from 'vue-router';
import { StarOutlined, StarFilled } from '@ant-design/icons-vue';
import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import {
  RatingLevelTag,
  parseRatingLevelTagKind,
  RATING_LEVEL_TAG_FALLBACK_STYLE,
  RATING_LEVEL_TAG_LABEL,
  RATING_LEVEL_ZH_TO_KIND,
} from '@/components/RatingLevelTag';
import type {
  EnterpriseRatingHistoryItem,
  EnterpriseRatingItem,
  RatingLevel,
} from '@/api/enterprise-rating/model';
import { collectCompanyApi, cancelCollectCompanyApi } from '@/api/enterprise-rating';

/**
 * 状态配置（列表稿为纯文案，仅用 label）
 */
const statusConfig: Record<string, { label: string }> = {
  normal: { label: '正常经营' },
  changing: { label: '变更中' },
  cancelled: { label: '注销' },
};

/**
 * 持股类型展示映射（列表列「企业类型」；兼容历史英文编码与后端中文直出）
 */
const shareholdingTypeMap: Record<string, string> = {
  'wholly-owned': '全资公司',
  controlling: '控股公司',
  'actual-control-trusteeship': '实际控制含托管公司',
  participating: '参股公司',
  全资: '全资',
  控股: '控股',
  参股: '参股',
};

/**
 * 企业层级映射（与档案 Tab1 businessLevelOptions 文案一致）
 */
const managementLevelMap: Record<string, string> = {
  LEVEL_2: '二级',
  LEVEL_3: '三级',
  LEVEL_4: '四级',
  LEVEL_5: '五级',
  LEVEL_5_AND_BELOW: '五级及以下',
};

export const RATING_LEVELS: RatingLevel[] = [
  '优秀级',
  '安全级',
  '发展级',
  '关注级',
  '风险级',
  '响应级',
];

function formatMetricValue(text: number | null | undefined): string {
  if (text == null || Number.isNaN(text)) return '-';
  return String(text);
}

/**
 * 获取表格列配置
 */
export function getColumns(
  onToggleFavorite: (record: EnterpriseRatingItem) => void,
): BasicColumn[] {
  return [
    {
      title: '企业名称',
      dataIndex: 'eiName',
      width: 256,
      align: 'left',
      fixed: 'left',
    },
    {
      title: '最新评级',
      dataIndex: 'businessRating',
      width: 110,
      align: 'center',
      customRender: ({ text, record }) => {

        const item = record as EnterpriseRatingItem;
        const level = text ?? item?.businessRating;
        if (level == null || level === '') return h('span', '-');
        const levelKey = String(level).trim();
        const kind = parseRatingLevelTagKind(RATING_LEVEL_TAG_LABEL[levelKey]);
        console.log('所有属性的值kind', kind, level, levelKey);
        if (kind) return h(RatingLevelTag, { level: kind });
        return h('span', { style: RATING_LEVEL_TAG_FALLBACK_STYLE }, text);
      },
    },
    {
      title: '本期评分',
      dataIndex: 'total',
      width: 120,
      align: 'center',
      customRender: ({ record }) => {
        const base = record.egBaseScore ?? 0;
        const additional = record.egAdditionalScore ?? 0;
        const total = base + additional;
        const sign = additional >= 0 ? '+' : '';
        return h(
          'span',
          { class: 'text-[13px] text-gray-700' },
          `${base}${sign}${additional}=${total}`,
        );
      },
    },
    {
      title: '持股比例',
      dataIndex: 'eiStockRight',
      width: 100,
      align: 'center',
      customRender: ({ text }) => {
        return h('span', { class: 'text-[13px] text-gray-700' }, text != null ? `${text}%` : '-');
      },
    },
    {
      title: '企业类型',
      dataIndex: 'eiCompanyType',
      width: 168,
      align: 'center',
      customRender: ({ text }) => {
        return h(
          'span',
          { class: 'text-[13px] text-gray-700' },
          shareholdingTypeMap[text as string] || text || '-',
        );
      },
    },
    {
      title: '企业层级',
      dataIndex: 'eiCompanyLevel',
      width: 90,
      align: 'center',
      customRender: ({ text }) => {
        return h(
          'span',
          { class: 'text-[13px] text-gray-700' },
          managementLevelMap[text as string] || text || '-',
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'eiForms',
      width: 110,
      align: 'center',
      customRender: ({ record }) => {
        return h('span', { class: 'text-[13px] text-gray-700' }, record.eiForms);
      },
    },
    {
      title: '营收同比（%）',
      dataIndex: 'egRevenueGrowthRate',
      width: 120,
      align: 'center',
      customRender: ({ text }) => {
        return h('span', { class: 'text-[13px] text-gray-700' }, formatMetricValue(text as number));
      },
    },
    {
      title: '净利润同比（%）',
      dataIndex: 'egNetProfitGrowthRate',
      width: 130,
      align: 'center',
      customRender: ({ text }) => {
        return h('span', { class: 'text-[13px] text-gray-700' }, formatMetricValue(text as number));
      },
    },
    {
      title: '资产负债率（%）',
      dataIndex: 'egAssetLiabilityRatio',
      width: 130,
      align: 'center',
      customRender: ({ text }) => {
        if (text == null) return h('span', '-');
        return h('span', { class: 'text-[13px] text-gray-700' }, String(text));
      },
    },
    {
      title: '风险提示',
      dataIndex: 'eiRiskMatters',
      width: 180,
      align: 'center',
      customRender: ({ text }) => {
        if (!text) {
          return h('span', { class: 'text-[13px] text-gray-400' }, '无风险提示');
        }
        return h('span', { class: 'text-[13px] text-gray-700' }, text);
      },
    },
    {
      title: '',
      dataIndex: 'collected',
      width: 48,
      align: 'center',
      customRender: ({ record }) => {
        const item = record as EnterpriseRatingItem;
        return h(
          'span',
          {
            class:
              'favorite-btn inline-flex cursor-pointer items-center justify-center transition-transform duration-200 hover:scale-110',
            onClick: async (e: Event) => {

              e.stopPropagation();
              item.collected
                ? await cancelCollectCompanyApi({
                    assetId: String(item.enterpriseId ?? ''),
                    collectionType: 'ENTERPRISE_RATING_LEVEL',
                  })
                : await collectCompanyApi({
                    assetId: String(item.enterpriseId ?? ''),
                    collectionType: 'ENTERPRISE_RATING_LEVEL',
                  });
              onToggleFavorite(item);
            },
          },
          [
            item.collected
              ? h(StarFilled, {
                  style: { fontSize: '16px', color: '#f59e0b' },
                })
              : h(StarOutlined, {
                  style: { fontSize: '16px', color: '#9ca3af' },
                }),
          ],
        );
      },
    },
  ];
}

/**
 * 获取搜索表单 Schema
 */
export function getSearchSchema(): FormSchema[] {
  return [
    {
      field: 'eiName',
      label: '',
      component: 'Input',
      componentProps: {
        placeholder: '请输入企业名称等',
        allowClear: true,
        style: { width: '230px' },
      },
    },
    {
      field: 'eiShareholdingType',
      label: '企业类型',
      component: 'Select',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        style: { minWidth: '168px' },
        /** 筛选项 value 经 toBackendQueryParams 映射为 Query：eiShareholdingType */
        options: [
          { label: '全资', value: '全资' },
          { label: '控股', value: '控股' },
          { label: '参股', value: '参股' },
        ],
      },
    },
    {
      field: 'eiCompanyLevel',
      label: '企业层级',
      component: 'Select',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        style: { minWidth: '108px' },
        options: [
          { label: '全部', value: '' },
          { label: '二级', value: 'LEVEL_2' },
          { label: '三级', value: 'LEVEL_3' },
          { label: '四级', value: 'LEVEL_4' },
          { label: '五级及以下', value: 'LEVEL_5_AND_BELOW' },
        ],
      },
    },
    {
      field: 'businessRating',
      label: '最新评级',
      component: 'Select',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        style: { minWidth: '80px' },
        options: [
          { label: '全部', value: '' },
          ...RATING_LEVELS.map((level) => ({
            label: level,
            value: RATING_LEVEL_ZH_TO_KIND[level],
          })),
        ],
      },
    },
  ];
}

/**
 * 获取搜索表单配置（与 UI 稿单行筛选一致；下拉变更由 autoSubmitOnEnter 触发查询）
 */
export function getFormConfig(): FormProps {
  return {
    layout: 'inline',
    labelWidth: 'auto',
    compact: true,
    autoSubmitOnEnter: true,
    showSubmitButton: false,
    showResetButton: false,
    showAdvancedButton: false,
    /** 不渲染空白操作列，申报/导出放在 formFooter 与筛选项同一行 */
    showActionButtonGroup: false,
    colon: false,
    baseRowStyle: {
      display: 'flex',
      flexWrap: 'wrap',
      rowGap: '12px',
      columnGap: '16px',
      alignItems: 'center',
    },
    schemas: getSearchSchema(),
  };
}

function formatHistoryMetric(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '-';
  return String(value);
}

function historyRiskTextClass(riskWarning: string | undefined): string {
  return !riskWarning || riskWarning === '无风险提示' ? 'text-gray-400' : 'text-gray-500';
}

function formatHistoryScore(item: EnterpriseRatingHistoryItem): string {
  const sign = (item.egAdditionalScore ?? 0) >= 0 ? '+' : '';
  return `${item.egBaseScore ?? 0}${sign}${item.egAdditionalScore ?? 0}=${item.totalScore ?? 0}`;
}

/**
 * 历史评级表格列（BasicTable）
 * @param getEnterpriseId 用于详情链接的当前企业 id
 */
export function getHistoryColumns(getEnterpriseId: () => string): BasicColumn[] {
  return [
    {
      title: '评级期间',
      dataIndex: 'egQuarterCycle',
      width: 100,
      align: 'left',
      fixed: 'left',
    },
    {
      title: '评级',
      dataIndex: 'businessRating',
      width: 96,
      align: 'left',
      customRender: ({ text }) => {
        if (!text) return h('span', '-');
        const key = String(text).trim();
        const kind = RATING_LEVEL_TAG_LABEL[key];
        if (kind) return h(RatingLevelTag, { level: text });
        return h('span', { style: RATING_LEVEL_TAG_FALLBACK_STYLE }, key);
      },
    },
    {
      title: '评分',
      dataIndex: 'totalScore',
      width: 120,
      align: 'left',
      customRender: ({ record }) =>
        h(
          'span',
          { class: 'text-[13px] text-gray-700' },
          formatHistoryScore(record as EnterpriseRatingHistoryItem),
        ),
    },
    {
      title: '营收同比(%)',
      dataIndex: 'egRevenueGrowthRate',
      width: 120,
      align: 'left',
      customRender: ({ text }) =>
        h(
          'span',
          { class: 'text-[13px] font-medium text-gray-700' },
          formatHistoryMetric(text as number | null),
        ),
    },
    {
      title: '净利润同比(%)',
      dataIndex: 'egNetProfitGrowthRate',
      width: 130,
      align: 'left',
      customRender: ({ text }) =>
        h(
          'span',
          { class: 'text-[13px] font-medium text-gray-700' },
          formatHistoryMetric(text as number | null),
        ),
    },
    {
      title: '资产负债率(%)',
      dataIndex: 'egAssetLiabilityRatio',
      width: 130,
      align: 'left',
      customRender: ({ text }) =>
        h(
          'span',
          { class: 'text-[13px] font-medium text-gray-700' },
          formatHistoryMetric(text as number | null),
        ),
    },
    {
      title: '经营简况',
      dataIndex: 'egBusinessAnalysisResult',
      width: 280,
      align: 'left',
      ellipsis: true,
      customHeaderRender: () =>
        h('span', { class: 'inline-flex items-center gap-1.5 whitespace-nowrap' }, [
          h('span', '经营简况'),
          h('span', { class: 'text-red-500' }, '(AI生成)'),
        ]),
      customRender: ({ text }) =>
        h('span', { class: 'text-[13px] leading-relaxed text-gray-500' }, (text as string) || '-'),
    },
    {
      title: '风险提示',
      dataIndex: 'egBusinessRiskPrompt',
      width: 200,
      align: 'left',
      ellipsis: true,
      customHeaderRender: () =>
        h('span', { class: 'inline-flex items-center gap-1.5 whitespace-nowrap' }, [
          h('span', '风险提示'),
          h('span', { class: 'text-red-500' }, '(AI生成)'),
        ]),
      customRender: ({ text }) => {
        const raw = text as string | undefined;
        const display = raw || '无风险提示';
        return h('span', { class: ['text-[13px]', historyRiskTextClass(raw)] }, display);
      },
    },
    {
      title: '',
      dataIndex: 'action',
      width: 72,
      align: 'right',
      fixed: 'right',
      customRender: ({ record }) => {
        const item = record as EnterpriseRatingHistoryItem;
        const enterpriseId = getEnterpriseId();
        return h(
          RouterLink,
          {
            to: {
              name: 'EnterpriseRatingDetail',
              params: { id: enterpriseId, period: item.egQuarterCycle },
              query: { id: record.id },
            },
            class: 'text-[13px] text-blue-500 hover:text-blue-600 hover:underline',
          },
          () => '详情',
        );
      },
    },
  ];
}
