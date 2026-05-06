import { LAYOUT } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

/**
 * 资管工作台路由配置（原"资管任务"改名）
 * 独立一级菜单
 */
const AssetManagementTasks: AppRouteModule = {
  path: '/asset-management-tasks',
  name: 'AssetManagementTasksPage',
  component: LAYOUT,
  redirect: '/asset-management-tasks/index',
  meta: {
    orderNo: 10, // 菜单排序，数字越小越靠前
    icon: 'ion:list-outline', // 菜单图标
    title: '资管工作台', // 菜单标题（原"资管任务"改名）
    hideChildrenInMenu: true, // 隐藏子菜单，显示为一级菜单
  },
  children: [
    {
      path: 'index',
      name: 'AssetManagementTasks',
      component: () => import('@/views/asset-management-tasks/index.vue'),
      meta: {
        title: '资管工作台',
      },
      children: [
        {
          path: 'detail/:id',
          name: 'AssetManagementTasksDetail',
          component: () => import('@/views/asset-management-tasks/detail.vue'),
          meta: {
            title: '资管任务详情',
            hideMenu: true,
          },
        },
      ],
    },
  ],
};

export default AssetManagementTasks;
