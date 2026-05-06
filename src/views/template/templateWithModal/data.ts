import { Image } from 'ant-design-vue';
import dayjs, { Dayjs } from 'dayjs';
import { h } from 'vue';

import { uploadApi } from '@/api/sys/upload';
import { getTemplateSelectListApi } from '@/api/template/template';
import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import { Tinymce } from '@/components/Tinymce';

export function getColumns(): BasicColumn[] {
  return [
    {
      title: '名称',
      dataIndex: 'name',
    },
    {
      title: '头像',
      dataIndex: 'avatar',
      // 自定义渲染内容，当需要显示的内容不是直接读取字段值时，可以用过此函数 return h()自定义内容。例如下面自定义渲染头像图片
      customRender: ({ text }) => {
        return h(Image, { src: text, style: { width: '80px', height: '80px' } });
      },
    },
    {
      title: '性别',
      dataIndex: 'sex',
      // 自定义渲染内容，如果是枚举值或需要条件判断，也可以使用。
      customRender: ({ text }) => {
        return text === 0 ? '男' : '女';
      },
    },
    {
      title: '出生日期',
      dataIndex: 'createTime',
      width: 180,
      // 自定义渲染内容，时间格式需要进行调整时，也可以使用。
      customRender: ({ text }) => {
        return text && dayjs(text).format('YYYY-MM-DD HH:mm:ss');
      },
    },
  ];
}

export function getSearchSchema(): FormSchema[] {
  return [
    {
      field: 'name',
      label: '姓名',
      component: 'Input',
      // 设置组件在栅格布局中的份数，默认是没有的，组件会排列在同一行
      colProps: {
        span: 8,
      },
      itemProps: {
        // 显示冒号
        colon: true,
      },
    },
    {
      field: 'sex',
      label: '性别',
      component: 'Select',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        options: [
          { value: 0, label: '男' },
          { value: 1, label: '女' },
        ],
        // 配置下拉框可以进行搜索，showSearch 和 filterOption 需要同时配置。
        showSearch: true,
        filterOption: (input, option) => {
          return option!.label.toLowerCase().indexOf(input.toLowerCase()) >= 0;
        },
      },
    },
    {
      field: 'hobby',
      label: '爱好',
      component: 'ApiSelect',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        api: getTemplateSelectListApi,
      },
    },
    {
      field: 'rangeTime',
      label: '时间范围',
      component: 'RangePicker',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        // 当时间范围选择器需要选择时分秒，可以配置 showTime 属性，如果不配置此属性，默认获取的时分秒是当前操作组件的时间
        // showTime: {
        //   defaultValue: [dayjs('00:00:00', 'HH:mm:ss'), dayjs('23:59:59', 'HH:mm:ss')],
        // },
      },
    },
  ];
}

export function getFormConfig(): FormProps {
  return {
    labelWidth: 100,
    schemas: getSearchSchema(),
    fieldMapToTime: [['rangeTime', ['createStartTime', 'createEndTime'], 'YYYY-MM-DD HH:mm:ss']],
  };
}

export function getFormSchema(): FormSchema[] {
  return [
    {
      field: 'name',
      label: '姓名',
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
      field: 'phone',
      label: '手机号',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      rules: [
        {
          required: true,
          message: '请输入手机号',
          trigger: 'change',
        },
        {
          pattern: /^[1-9]\d{10}$/,
          trigger: 'change',
          message: '请输入正确的11位数手机号',
        },
      ],
    },
    {
      field: 'sex',
      label: '性别',
      component: 'RadioGroup',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        options: [
          { value: 0, label: '男' },
          { value: 1, label: '女' },
        ],
      },
    },
    {
      field: 'avatar',
      label: '头像',
      component: 'ImageUpload',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        api: uploadApi,
        accept: ['jpg', 'jpeg', 'gif', 'png', 'webp'],
        maxSize: 20,
        maxNumber: 9,
      },
    },
    {
      field: 'pic',
      label: '照片',
      component: 'Upload',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        api: uploadApi,
        accept: ['jpg', 'jpeg', 'gif', 'png', 'webp'],
        maxSize: 20,
        maxNumber: 9,
      },
    },
    {
      field: 'createTime',
      label: '出生日期',
      component: 'DatePicker',
      required: true,
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      componentProps: {
        // 设置禁用时间，日期选择可能需要禁止选择未来的时间或过去的时间可以用此属性配置。
        disabledDate: (current: Dayjs) => {
          return current && current > dayjs().endOf('day');
        },
      },
    },
    {
      field: 'introduce',
      label: '个人介绍',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      rules: [
        {
          required: true,
          message: '请输入图文内容',
          trigger: 'change',
        },
        // 限制输入字数
        {
          validator: (_rule, value: string) => {
            function removeHtmlTags(html: string): string {
              return html ? html.replace(/<[^>]*>/g, '') : '';
            }

            const maxLength = 10;
            const cleanText = removeHtmlTags(value);

            if (cleanText.length > maxLength) {
              return Promise.reject(`图文内容不能超过${maxLength}个字`);
            } else {
              return Promise.resolve();
            }
          },
          trigger: 'change',
        },
      ],
      // 使用 Tinymce 的话，一定要配置这个默认值，如果 resetFields 之后是 undefined， Tinymce 在初始化的时候会忽略，所以还是显示上一次的值
      defaultValue: '',
      // 默认 component 属性没有富文本组件，我们可以自定义渲染内容，将富文本组件渲染
      render: ({ model, field }) => {
        return h(Tinymce, {
          value: model[field],
          showImageUpload: true,
          onChange: (value: string) => {
            model[field] = value;
          },
        });
      },
    },
    {
      field: 'hobby',
      label: '爱好',
      component: 'ApiSelect',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      //  ApiSelect 组件，可以直接在接口获取下拉选项数据，但有时候需要根据用户输入内容进行筛选，重新调取接口。
      //  可以利用 formModel 对象响应式的特点，在它上面绑定一个筛选的字段，实现动态修改 params 的值，再而组件自动触发逻辑重新请求接口数据
      componentProps: ({ formModel }) => {
        return {
          placeholder: '请选择用户名',
          api: getTemplateSelectListApi,
          // 将 value 默认转成 string 类型
          numberToString: true,
          // 下拉选项显示的内容在数据结构中的字段名
          labelField: 'label',
          // 下拉选项的值在数据结构中的字段名
          valueField: 'value',
          // 接口返回下拉选项数据时的字段名，例如： {code: 200,item:[下拉数据]}
          // resultField: 'items',
          showSearch: true,
          filterOption: (input, option) => {
            return option!.label.toLowerCase().indexOf(input.toLowerCase()) >= 0;
          },
          params: {
            username: formModel.mineName,
          },
          onSearch: (e) => {
            // 添加防抖，防止接口触发过于频繁
            clearTimeout(formModel.mineTimer);
            formModel.mineTimer = setTimeout(() => {
              formModel.mineName = e;
            }, 300);
          },
        };
      },
    },
  ];
}

export function getPreviewSchema(): FormSchema[] {
  return [
    {
      field: 'name',
      label: '姓名',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      // 该框架没有预览组件，因此我们可以利用自定义渲染的功能，实现预览表单值
      render: ({ field, model }) => {
        return model[field];
      },
    },
    {
      field: 'phone',
      label: '手机号',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field];
      },
    },
    {
      field: 'sex',
      label: '性别',
      component: 'Checkbox',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] === 0 ? '男' : '女';
      },
    },
    {
      field: 'createTime',
      label: '出生日期',
      component: 'DatePicker',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ field, model }) => {
        return model[field] && dayjs(model[field]).format('YYYY-MM-DD HH:mm:ss');
      },
    },
    {
      field: 'introduce',
      label: '个人介绍',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      // 预览富文本内容。富文本是HTML标签，直接渲染会是字符串的形式，需要使用 h() 将标签正常渲染出来
      render: ({ model, field }) => {
        return h('div', { class: 'html-content', innerHTML: model[field] });
      },
    },
  ];
}
