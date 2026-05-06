import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import { getMenuTreeApi, MenuType } from '@/api/sys/menu';

export function getColumns(): BasicColumn[] {
  return [
    {
      title: '菜单ID',
      dataIndex: 'menuId',
    },
    {
      title: '菜单名称',
      dataIndex: 'menuName',
    },
    {
      title: '菜单类型',
      dataIndex: 'menuType',
      customRender: ({ text }) => {
        return {
          [MenuType.MENU]: '菜单',
          [MenuType.BUTTON]: '按钮',
          [MenuType.DIRECTORY]: '目录',
          [MenuType.EXTERNAL]: '外链',
        }[text];
      },
    },
    {
      title: '父级菜单ID',
      dataIndex: 'parentId',
      customRender: ({ text }) => {
        return text || '无';
      },
    },
    // {
    //   title: '外链',
    //   dataIndex: 'link',
    //   customRender: ({ text }) => {
    //     return text || '无';
    //   },
    // },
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

export function getSearchSchema(): FormSchema[] {
  return [
    {
      field: 'menuId',
      label: '菜单ID',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'menuName',
      label: '菜单名称',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'menuType',
      label: '菜单类型',
      component: 'Select',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        options: [
          { value: MenuType.MENU, label: '菜单' },
          // { value: MenuType.BUTTON, label: '按钮' },
          // { value: MenuType.DIRECTORY, label: '目录' },
          // { value: MenuType.EXTERNAL, label: '外链' },
        ],
      },
    },
    {
      field: 'parentId',
      label: '父级菜单ID',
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

export function getFormConfig(): FormProps {
  return {
    labelWidth: 100,
    schemas: getSearchSchema(),
  };
}

export function getFormSchema(): FormSchema[] {
  return [
    {
      field: 'menuName',
      label: '菜单名称',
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
      field: 'menuType',
      label: '菜单类型',
      component: 'RadioGroup',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      defaultValue: MenuType.MENU,
      componentProps: {
        options: [
          { value: MenuType.MENU, label: '菜单' },
          // { value: MenuType.BUTTON, label: '按钮' },
          // { value: MenuType.DIRECTORY, label: '目录' },
          // { value: MenuType.EXTERNAL, label: '外链' },
        ],
      },
    },
    {
      field: 'parentId',
      label: '父级菜单',
      component: 'ApiTreeSelect',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        api: getMenuTreeApi,
        labelField: 'menuName',
        valueField: 'menuId',
        params: {
          disabled: false,
          menuType: MenuType.MENU,
        },
      },
    },
    // {
    //   field: 'link',
    //   label: '外链',
    //   component: 'Input',
    //   colProps: {
    //     span: 24,
    //   },
    //   itemProps: {
    //     colon: true,
    //   },
    //   ifShow: ({ values }) => {
    //     return values.menuType === MenuType.EXTERNAL;
    //   },
    // },
    {
      field: 'metaData',
      label: '元数据',
      component: 'InputTextArea',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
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

export function getPreviewSchema(): FormSchema[] {
  return [
    {
      field: 'menuName',
      label: '菜单名称',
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
      field: 'menuType',
      label: '菜单类型',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return {
          [MenuType.MENU]: '菜单',
          [MenuType.BUTTON]: '按钮',
          [MenuType.DIRECTORY]: '目录',
          [MenuType.EXTERNAL]: '外链',
        }[model[field]];
      },
    },
    {
      field: 'parentId',
      label: '父级菜单ID',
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
    // {
    //   field: 'link',
    //   label: '外链',
    //   component: 'Input',
    //   colProps: {
    //     span: 24,
    //   },
    //   itemProps: {
    //     colon: true,
    //   },
    //   render: ({ field, model }) => {
    //     return model[field] || '无';
    //   },
    // },
    {
      field: 'metaData',
      label: '元数据',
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
