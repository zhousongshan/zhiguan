import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import { getAuthorityTreeApi } from '@/api/sys/authority';

/**
 * @description: 获取权限列表列配置
 */
export function getColumns(): BasicColumn[] {
  return [
    {
      title: '权限ID',
      dataIndex: 'authorityId',
    },
    {
      title: '权限名称',
      dataIndex: 'authorityName',
    },
    {
      title: '权限标识',
      dataIndex: 'authorityKey',
    },
    {
      title: '权限路径',
      dataIndex: 'authorityPath',
    },
    {
      title: '父级权限ID',
      dataIndex: 'parentId',
    },
    {
      title: '启用状态',
      dataIndex: 'disabled',
    },
    {
      title: '排序',
      dataIndex: 'sort',
    },
    {
      title: '备注',
      dataIndex: 'remark',
    },
  ];
}

/**
 * @description: 获取权限列表搜索表单配置
 */
export function getSearchSchema(): FormSchema[] {
  return [
    {
      field: 'authorityId',
      label: '权限ID',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'authorityName',
      label: '权限名称',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'authorityKey',
      label: '权限标识',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'parentId',
      label: '父级权限ID',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'disabled',
      label: '启用状态',
      component: 'RadioGroup',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        options: [
          { value: false, label: '启用' },
          { value: true, label: '禁用' },
        ],
      },
    },
  ];
}

/**
 * @description: 获取权限列表搜索表单配置
 */
export function getFormConfig(): FormProps {
  return {
    labelWidth: 100,
    schemas: getSearchSchema(),
  };
}

/**
 * @description: 获取权限列表表单配置
 */
export function getFormSchema(): FormSchema[] {
  return [
    {
      field: 'authorityName',
      label: '权限名称',
      component: 'Input',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'authorityKey',
      label: '权限标识',
      component: 'Input',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'authorityPath',
      label: '权限路径',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'parentId',
      label: '父级权限',
      component: 'ApiTreeSelect',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        api: getAuthorityTreeApi,
        labelField: 'authorityName',
        valueField: 'authorityId',
        params: {
          disabled: false,
        },
      },
    },
    {
      field: 'disabled',
      label: '启用状态',
      component: 'RadioGroup',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      defaultValue: false,
      componentProps: {
        options: [
          { value: false, label: '启用' },
          { value: true, label: '禁用' },
        ],
      },
    },
    {
      field: 'sort',
      label: '排序',
      component: 'InputNumber',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      defaultValue: 0,
      componentProps: {
        min: 0,
        precision: 0,
      },
    },
    {
      field: 'remark',
      label: '备注',
      component: 'InputTextArea',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
    },
  ];
}

/**
 * @description: 获取权限列表预览表单配置
 */
export function getPreviewSchema(): FormSchema[] {
  return [
    {
      field: 'authorityName',
      label: '权限名称',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] || '无';
      },
    },
    {
      field: 'authorityKey',
      label: '权限标识',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] || '无';
      },
    },
    {
      field: 'authorityPath',
      label: '权限路径',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] || '无';
      },
    },
    {
      field: 'parentId',
      label: '父级权限ID',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] || '无';
      },
    },
    {
      field: 'disabled',
      label: '启用状态',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] === false ? '启用' : '禁用';
      },
    },
    {
      field: 'sort',
      label: '排序',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] || '无';
      },
    },
    {
      field: 'remark',
      label: '备注',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] || '无';
      },
    },
  ];
}
