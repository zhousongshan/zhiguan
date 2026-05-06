/**
 * 经营监测首屏 —「投资企业经营概况」BasicTable 搜索表单配置
 */
import type { FormProps, FormSchema } from '@/components/Table';
import {
  investmentToolbarEnterpriseCategoryOptions,
  investmentToolbarIndustryOptions,
  investmentToolbarManagementLevelOptions,
} from './investmentToolbarOptions';

export function getInvestmentSearchSchemas(): FormSchema[] {
  return [
    {
      field: 'managementLevel',
      label: '企业管理层级：',
      component: 'Select',
      defaultValue: undefined,
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: investmentToolbarManagementLevelOptions,
        style: { minWidth: '112px' },
      },
    },
    {
      field: 'enterpriseCategory',
      label: '企业类别：',
      component: 'Select',
      defaultValue: undefined,
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: investmentToolbarEnterpriseCategoryOptions,
        style: { minWidth: '112px' },
      },
    },
    {
      field: 'industry',
      label: '所属行业：',
      component: 'Select',
      defaultValue: undefined,
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: investmentToolbarIndustryOptions,
        style: { minWidth: '128px' },
      },
    },
    {
      field: 'keyword',
      label: '',
      itemProps: { colon: false },
      component: 'Input',
      componentProps: {
        placeholder: '可输入企业名称',
        allowClear: true,
        style: { width: '144px' },
      },
    },
  ];
}

export function getInvestmentSearchFormConfig(): FormProps {
  return {
    layout: 'inline',
    labelWidth: 'auto',
    compact: true,
    autoSubmitOnEnter: true,
    submitOnChange: true,
    showSubmitButton: false,
    showResetButton: false,
    showAdvancedButton: false,
    showActionButtonGroup: false,
    colon: false,
    baseRowStyle: {
      display: 'flex',
      flexWrap: 'wrap',
      rowGap: '12px',
      columnGap: '16px',
      alignItems: 'center',
    },
    schemas: getInvestmentSearchSchemas(),
  };
}
