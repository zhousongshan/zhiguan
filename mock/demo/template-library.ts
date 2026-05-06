import { MockMethod } from 'vite-plugin-mock';
import { resultSuccess } from '../_util';

/**
 * 模板库模拟数据
 */

// 模板分类数据
const templateCategories = [
  { id: 'all', name: '全部模板', count: 3 },
  // TODO: 后续添加更多分类
];

// 模板列表数据
const templateList = [
  {
    id: '1',
    name: '企业档案',
    categoryId: 'all',
    categoryName: '全部模板',
    description: '用于创建和管理企业档案信息，包括企业基本信息、股权结构、经营状况等完整企业画像。',
    thumbnail: '/resource/images/template-enterprise.png',
    isFavorite: false,
    routeName: 'EnterpriseArchiveNew',
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-15 10:30:00',
  },
  {
    id: '2',
    name: '评分评级项目档案卡',
    categoryId: 'all',
    categoryName: '全部模板',
    description:
      '用于创建评分评级项目档案，包括项目基础情况、经营情况、特别说明、涉诉情况等完整评级信息。',
    thumbnail: '/resource/images/template-rating.png',
    isFavorite: false,
    routeName: 'EnterpriseRatingNew',
    createTime: '2024-03-01 00:00:00',
    updateTime: '2024-03-15 10:30:00',
  },
  {
    id: '3',
    name: '财报上传',
    categoryId: 'all',
    categoryName: '全部模板',
    description: '上传财务报表文件，支持 Excel、PDF、图片格式，自动解析并录入资管数据库。',
    thumbnail: '',
    isFavorite: false,
    routeName: '__upload_financial_report__',
    createTime: '2024-02-01 00:00:00',
    updateTime: '2024-02-01 00:00:00',
  },
  // TODO: 后续添加更多模板
];

export default [
  // 获取模板分类列表
  {
    url: '/api/template-library/getCategories',
    timeout: 200,
    method: 'get',
    response: () => {
      return resultSuccess(templateCategories);
    },
  },
  // 获取模板列表
  {
    url: '/api/template-library/getList',
    timeout: 300,
    method: 'get',
    response: ({ query }) => {
      const { categoryId, keyword, filterCategory } = query;
      let result = [...templateList];

      // 按分类筛选
      if (categoryId && categoryId !== 'all') {
        result = result.filter((item) => item.categoryId === categoryId);
      }

      // 按筛选分类
      if (filterCategory && filterCategory !== 'all') {
        result = result.filter((item) => item.categoryId === filterCategory);
      }

      // 按关键词搜索
      if (keyword) {
        const lowerKeyword = keyword.toLowerCase();
        result = result.filter(
          (item) =>
            item.name.toLowerCase().includes(lowerKeyword) ||
            item.description.toLowerCase().includes(lowerKeyword),
        );
      }

      return resultSuccess({
        list: result,
        total: result.length,
      });
    },
  },
  // 切换模板收藏状态
  {
    url: '/api/template-library/toggleFavorite',
    timeout: 200,
    method: 'post',
    response: ({ body }) => {
      const { id, isFavorite } = body;
      const template = templateList.find((item) => item.id === id);
      if (template) {
        template.isFavorite = isFavorite;
      }
      return resultSuccess(true);
    },
  },
] as MockMethod[];
