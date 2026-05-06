import { LAYOUT } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

/**
 * 资管数据库路由配置
 * 独立一级菜单
 */
const AssetManagementDatabase: AppRouteModule = {
  path: '/asset-management-database',
  name: 'AssetManagementDatabase',
  component: LAYOUT,
  redirect: '/asset-management-database/financial-database',
  meta: {
    orderNo: 50, // 菜单排序，数字越小越靠前
    icon: 'ion:library-outline', // 菜单图标（库/数据库）
    title: '资管数据库', // 菜单标题
    hideChildrenInMenu: false, // 隐藏子菜单，显示为一级菜单
  },
  children: [
    {
      path: 'financial-database',
      name: 'AssetManagementDatabaseFinancialDatabase',
      component: () => import('@/views/asset-management-database/financial-database/index.vue'),
      meta: {
        title: '财务数据库',
        hideChildrenInMenu: true,
      },
      children: [
        {
          path: 'detail/:id',
          name: 'AssetManagementDatabaseFinancialDatabaseDetail',
          component: () =>
            import('@/views/asset-management-database/financial-database/detail.vue'),
          meta: {
            title: '财务数据详情',
            hideMenu: true,
          },
        },
      ],
    },
    // 法规合规库（开发中）
    {
      path: 'regulation-compliance-library',
      name: 'AssetManagementDatabaseRegulationComplianceLibrary',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '法规合规库',
      },
    },
    // 政策成果库（开发中）
    {
      path: 'policy-achievement-library',
      name: 'AssetManagementDatabasePolicyAchievementLibrary',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '政策成果库',
      },
    },
    // 模板数据库（开发中）
    {
      path: 'template-database',
      name: 'AssetManagementDatabaseTemplateDatabase',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '模板数据库',
      },
    },
    // 企业档案库（开发中）
    {
      path: 'enterprise-archive-library',
      name: 'AssetManagementDatabaseEnterpriseArchiveLibrary',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '企业档案库',
      },
    },
  ],
};

export default AssetManagementDatabase;
