import { LAYOUT } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

const TemplateMutiPage: AppRouteModule = {
  path: '/templateMutiPage',
  name: 'TemplateMutiPage',
  component: LAYOUT,
  redirect: '/templateMutiPage/templateWithDrawer',
  meta: {
    hideMenu: true,
    // hideChildrenInMenu: true,
    title: '多级模板',
    orderNo: 99999,
  },
  children: [
    {
      path: 'templateWithDrawer',
      name: 'TemplateWithDrawer',
      component: () => import('/@/views/template/templateWithDrawer/index.vue'),
      meta: {
        title: 'Drawer弹窗',
        // hideMenu: true,
      },
    },
    {
      path: 'templateWithModal',
      name: 'TemplateWithModal',
      component: () => import('/@/views/template/templateWithModal/index.vue'),
      meta: {
        title: 'Modal弹窗',
        // hideMenu: true,
      },
    },
  ],
};

export default TemplateMutiPage;
