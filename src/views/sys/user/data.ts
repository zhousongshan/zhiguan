import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import { Role, getRoleListApi } from '@/api/sys/role';

export function getColumns(): BasicColumn[] {
  return [
    {
      title: '账号',
      dataIndex: 'username',
    },
    {
      title: '名字',
      dataIndex: 'nickname',
    },
    {
      title: '手机号',
      dataIndex: 'telNumber',
    },
    {
      title: '角色',
      dataIndex: 'roleList',
      customRender: ({ text }) => {
        return text?.map((item: Role) => item.roleName).join(',') || '无';
      },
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
      field: 'username',
      label: '账号',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'nickname',
      label: '名字',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'telNumber',
      label: '手机号',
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

export function getFormSchema(modalType: string): FormSchema[] {
  return [
    {
      field: 'username',
      label: '账号',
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
      field: 'nickname',
      label: '名字',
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
      field: 'telNumber',
      label: '手机号',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
    },
    {
      field: 'password',
      label: '密码',
      component: 'InputPassword',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      rules: [
        {
          required: modalType === 'add',
          message: '请输入密码',
        },
        {
          min: 6,
          message: '密码长度不能少于6位',
        },
        {
          trigger: 'change',
          pattern:
            /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]{6,}$/,
          message: '密码必须包含字母、数字、特殊字符',
        },
      ],
    },
    {
      field: 'roleIdList',
      label: '角色',
      component: 'ApiSelect',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        api: getRoleListApi,
        labelField: 'roleName',
        valueField: 'roleId',
        mode: 'multiple',
        params: {
          disabled: 0,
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
      field: 'username',
      label: '账号',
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
      field: 'nickname',
      label: '名字',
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
      field: 'telNumber',
      label: '手机号',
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
      field: 'roleList',
      label: '角色',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field]?.map((item: Role) => item.roleName).join(',') || '无';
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
        return model[field] === true ? '启用' : '禁用';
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
