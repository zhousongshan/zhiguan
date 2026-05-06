import { LAYOUT, getParentLayout } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

/**
 * 投资企业档案路由配置
 * 包含子菜单：企业档案、通用档案、文件归档
 */
const InvestmentEnterpriseArchive: AppRouteModule = {
  path: '/investment-enterprise-archive',
  name: 'InvestmentEnterpriseArchive',
  component: LAYOUT,
  redirect: '/investment-enterprise-archive/enterprise-archive/list',
  meta: {
    orderNo: 20,
    icon: 'ion:business-outline',
    title: '投资企业档案',
  },
  children: [
    // 企业档案（原"企业档案库"改名而来）
    {
      path: 'enterprise-archive',
      name: 'InvestmentEnterpriseArchiveGroup',
      component: getParentLayout('InvestmentEnterpriseArchiveGroup'),
      redirect: '/investment-enterprise-archive/enterprise-archive/list',
      meta: {
        title: '企业档案',
        hideChildrenInMenu: true,
      },
      children: [
        {
          path: 'list',
          name: 'EnterpriseArchiveList',
          component: () => import('@/views/enterprise-archive/list.vue'),
          meta: {
            title: '企业档案',
          },
        },
        {
          path: 'new',
          name: 'EnterpriseArchiveNew',
          component: () => import('@/views/enterprise-archive/new.vue'),
          meta: {
            title: '新建企业档案',
            hideMenu: true,
            currentActiveMenu: '/investment-enterprise-archive/enterprise-archive',
          },
        },
        {
          path: 'detail/:id',
          name: 'EnterpriseArchiveDetail',
          component: () => import('@/views/enterprise-archive/detail.vue'),
          meta: {
            title: '企业档案详情',
            hideMenu: true,
            currentActiveMenu: '/investment-enterprise-archive/enterprise-archive',
          },
        },
        {
          path: 'detail/:id/financial-report',
          name: 'EnterpriseArchiveFinancialReport',
          component: () => import('@/views/enterprise-archive/financial-report.vue'),
          meta: {
            title: '财报详情',
            hideMenu: true,
            currentActiveMenu: '/investment-enterprise-archive/enterprise-archive',
          },
        },
        {
          path: 'detail/:id/meeting/:meetingId',
          name: 'EnterpriseArchiveMeetingDetail',
          component: () => import('@/views/enterprise-archive/meeting-detail.vue'),
          meta: {
            title: '三会事项详情',
            hideMenu: true,
            currentActiveMenu: '/investment-enterprise-archive/enterprise-archive',
          },
        },
      ],
    },
    // 通用档案（开发中）
    {
      path: 'general-archive',
      name: 'InvestmentEnterpriseArchiveGeneralArchive',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '通用档案',
      },
    },
    // 文件归档（开发中）
    {
      path: 'file-archive',
      name: 'InvestmentEnterpriseArchiveFileArchive',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '文件归档',
      },
    },
  ],
};

export default InvestmentEnterpriseArchive;
