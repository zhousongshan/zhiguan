import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import { Menu, getMenuTreeApi, MenuType } from '@/api/sys/menu';
import { Authority, getAuthorityTreeApi } from '@/api/sys/authority';

export function getColumns(): BasicColumn[] {
  return [
    {
      title: '角色ID',
      dataIndex: 'roleId',
    },
    {
      title: '角色Key',
      dataIndex: 'roleKey',
    },
    {
      title: '角色名称',
      dataIndex: 'roleName',
    },
    {
      title: '启用状态',
      dataIndex: 'disabled',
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
      field: 'roleId',
      label: '角色ID',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'roleKey',
      label: '角色Key',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'roleName',
      label: '角色名称',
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
      field: 'roleKey',
      label: '角色Key',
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
      field: 'roleName',
      label: '角色名称',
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
      field: 'menuIdList',
      label: '菜单列表',
      component: 'ApiTreeSelect',
      required: true,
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
        treeCheckable: true,
        params: {
          disabled: false,
          menuType: MenuType.MENU,
        },
      },
    },
    {
      field: 'authorityIdList',
      label: '权限列表',
      component: 'ApiTreeSelect',
      required: true,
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
        treeCheckable: true,
        params: {
          disabled: false,
        },
      },
    },
    {
      field: 'disabled',
      label: '是否禁用',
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
          { value: true, label: '是' },
          { value: false, label: '否' },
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
      field: 'roleKey',
      label: '角色Key',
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
      field: 'roleName',
      label: '角色名称',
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
      field: 'menuList',
      label: '菜单列表',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field]?.map((item: Menu) => item.menuName).join(',') || '无';
      },
    },
    {
      field: 'authorityList',
      label: '权限列表',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field]?.map((item: Authority) => item.authorityName).join(',') || '无';
      },
    },
    {
      field: 'disabled',
      label: '是否禁用',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] === true ? '是' : '否';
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
