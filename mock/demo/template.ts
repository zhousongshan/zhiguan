import dayjs from 'dayjs';
import { nanoid } from 'nanoid';
import { ref } from 'vue';
import { MockMethod } from 'vite-plugin-mock';

import { resultPageSuccess, resultSuccess } from '../_util';

interface templateDataType {
  name: string;
  sex: number;
  createTime: any;
  templateId: string;
  introduce: string;
  avatar: string;
}

const templateDataList = ref<templateDataType[]>([
  {
    name: '张三',
    sex: 0,
    createTime: dayjs(new Date()).format(),
    templateId: '1',
    introduce: '<p>123</p>',
    avatar: '/src/assets/images/header.jpg',
  },
]);

export default [
  {
    url: '/basic-api/template/getSelectList',
    timeout: 1000,
    method: 'get',
    response: () => {
      return resultSuccess([
        { value: 1, label: '篮球' },
        { value: 2, label: 'Rap' },
        { value: 3, label: '唱' },
        { value: 4, label: '跳' },
      ]);
    },
  },
  {
    url: '/basic-api/template/getList',
    timeout: 1000,
    method: 'get',
    response: ({ query }) => {
      const { current = 1, size = 20 } = query;
      return resultPageSuccess(
        current,
        size,
        Math.ceil(templateDataList.value.length / size),
        templateDataList.value,
      );
    },
  },
  {
    url: '/basic-api/template/update',
    timeout: 1000,
    method: 'put',
    response: ({ body }) => {
      const templateId = Reflect.get(body, 'templateId');
      let newTemplateItem: templateDataType = {} as templateDataType;
      templateDataList.value = templateDataList.value.map((data) => {
        if (data.templateId === templateId) {
          newTemplateItem = { ...data, ...(body as templateDataType) };
          return newTemplateItem;
        }
        return data;
      });
      return resultSuccess(newTemplateItem);
    },
  },
  {
    url: '/basic-api/template/add',
    timeout: 1000,
    method: 'post',
    response: ({ body }) => {
      const data: templateDataType = {
        ...(body as templateDataType),
        createTime: dayjs(new Date()).format(),
        templateId: nanoid(),
      };
      templateDataList.value.unshift(data);
      return resultSuccess(data);
    },
  },
  {
    url: '/basic-api/template/delete/:id',
    timeout: 1000,
    method: 'delete',
    response: ({ query }) => {
      const { id } = query;
      templateDataList.value = templateDataList.value.filter((data) => data.templateId !== id);
      return resultSuccess({});
    },
  },
] as MockMethod[];
