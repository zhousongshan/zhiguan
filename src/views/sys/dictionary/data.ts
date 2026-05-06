import { BasicColumn, FormProps, FormSchema } from '@/components/Table';

export function getColumns(): BasicColumn[] {
  return [
    {
      title: '字典类型名称',
      dataIndex: 'typeName',
    },
    {
      title: '字典类型编码',
      dataIndex: 'typeCode',
    },
    {
      title: '备注',
      dataIndex: 'remark',
    },
  ];
}

export function getSearchSchema(): FormSchema[] {
  return [
    {
      field: 'typeName',
      label: '字典类型名称',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'typeCode',
      label: '字典类型编码',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
  ];
}

export function getFormConfig(): FormProps {
  return {
    labelWidth: 120,
    schemas: getSearchSchema(),
  };
}

export function getFormSchema(): FormSchema[] {
  return [
    {
      field: 'typeName',
      label: '字典类型名称',
      component: 'Input',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        showCount: true,
        maxlength: 30,
      },
    },
    {
      field: 'typeCode',
      label: '字典类型编码',
      component: 'Input',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        showCount: true,
        maxlength: 30,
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
      componentProps: {
        showCount: true,
        maxlength: 200,
      },
    },
  ];
}

export function getPreviewSchema(): FormSchema[] {
  return [
    {
      field: 'typeName',
      label: '字典类型名称',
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
      field: 'typeCode',
      label: '字典类型编码',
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

export function getDictionaryItemColumns(): BasicColumn[] {
  return [
    {
      title: '选项名称',
      dataIndex: 'itemName',
    },
    {
      title: '选项编码',
      dataIndex: 'itemCode',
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

export function getDictionaryItemFormSchema(): FormSchema[] {
  return [
    {
      field: 'itemName',
      label: '选项名称',
      component: 'Input',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        showCount: true,
        maxlength: 30,
      },
    },
    {
      field: 'itemCode',
      label: '选项编码',
      component: 'Input',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        showCount: true,
        maxlength: 30,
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
      componentProps: {
        showCount: true,
        maxlength: 200,
      },
    },
  ];
}

export function getDictionaryItemPreviewSchema(): FormSchema[] {
  return [
    {
      field: 'itemName',
      label: '选项名称',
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
      field: 'itemCode',
      label: '选项编码',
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
