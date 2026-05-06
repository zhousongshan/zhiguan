import { LAYOUT } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

const TemplatePage: AppRouteModule = {
  path: '/templatePage',
  name: 'TemplatePage',
  component: LAYOUT,
  redirect: '/templatePage/demo',
  meta: {
    hideMenu: true,
    hideChildrenInMenu: true,
    title: '一级模板',
    orderNo: 100000,
  },
  children: [
    {
      path: 'demo',
      name: 'Demo',
      component: () => import('/@/views/template/demo/index.vue'),
      meta: {
        title: '功能示例',
      },
    },
  ],
};

export default TemplatePage;
