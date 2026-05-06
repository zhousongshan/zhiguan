/**
 * 经营监测列表页面配置（预留，与集团首屏投资表字段对齐）
 */
import { h } from 'vue';
import { StarOutlined, StarFilled } from '@ant-design/icons-vue';
import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import type { BusinessMonitorListItem } from '@/api/business-monitor/model';
import { getInvestmentSearchSchemas } from './investmentTableForm';

/**
 * 获取表格列配置
 */
export function getColumns(onToggleFavorite: (record: BusinessMonitorListItem) => void): BasicColumn[] {
  return [
    {
      title: '企业名称',
      dataIndex: 'name',
      width: 260,
      align: 'left',
      fixed: 'left',
    },
    {
      title: '持股比例',
      dataIndex: 'shareRatio',
      width: 100,
      align: 'center',
    },
    {
      title: '行业',
      dataIndex: 'industry',
      width: 120,
      align: 'left',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 110,
    },
    {
      title: '累计营收（万元）',
      dataIndex: 'revenue',
      width: 140,
      align: 'right',
    },
    {
      title: '净利润（万元）',
      dataIndex: 'netProfit',
      width: 130,
      align: 'right',
    },
    {
      title: '',
      dataIndex: 'favorite',
      width: 50,
      align: 'center',
      customRender: ({ record }) => {
        const item = record as BusinessMonitorListItem;
        return h(
          'span',
          {
            style: {
              fontSize: '18px',
              display: 'inline-flex',
              alignItems: 'center',
              cursor: 'pointer',
            },
            onClick: (e: Event) => {
              e.stopPropagation();
              onToggleFavorite(item);
            },
          },
          [
            item.isFavorite
              ? h(StarFilled, { style: { color: '#f7e545', fontSize: '20px' } })
              : h(StarOutlined, { style: { color: '#d9d9d9', fontSize: '20px' } }),
          ],
        );
      },
    },
  ];
}

/**
 * 获取搜索表单 Schema（与首屏「投资企业经营概况」`investmentTableForm` 同一套字段与文案）
 */
export function getSearchSchema(): FormSchema[] {
  return getInvestmentSearchSchemas().map((schema) => ({
    ...schema,
    colProps: { span: 8 },
  }));
}

/**
 * 获取搜索表单配置
 */
export function getFormConfig(): FormProps {
  return {
    labelWidth: 80,
    colon: false,
    schemas: getSearchSchema(),
    autoSubmitOnEnter: true,
    alwaysShowLines: 1,
  };
}
