import { LAYOUT } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

const system: AppRouteModule = {
  path: '/system',
  name: 'System',
  component: LAYOUT,
  redirect: '/system/user',
  meta: {
    orderNo: 1000,
    title: '系统管理',
    icon: 'ion:settings-outline',
    hideMenu: true,
  },
  children: [
    {
      path: 'user',
      name: 'SystemUserManagement',
      component: () => import('@/views/sys/user/index.vue'),
      meta: {
        title: '用户管理',
      },
    },
    {
      path: 'dictionary',
      name: 'SystemDictionaryManagement',
      component: () => import('/@/views/sys/dictionary/index.vue'),
      meta: {
        title: '字典管理',
      },
    },
    {
      path: 'role',
      name: 'SystemRoleManagement',
      component: () => import('/@/views/sys/role/index.vue'),
      meta: {
        title: '角色管理',
      },
    },
    {
      path: 'menu',
      name: 'SystemMenuManagement',
      component: () => import('/@/views/sys/menu/index.vue'),
      meta: {
        title: '菜单管理',
      },
    },
    {
      path: 'authority',
      name: 'SystemAuthorityManagement',
      component: () => import('/@/views/sys/authority/index.vue'),
      meta: {
        title: '权限管理',
      },
    },
  ],
};

export default system;
