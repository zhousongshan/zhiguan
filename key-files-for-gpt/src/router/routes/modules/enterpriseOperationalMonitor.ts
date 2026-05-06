import { LAYOUT, getParentLayout } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

/**
 * 企业经营监测路由配置
 * 包含子菜单：动态经营监测（原"经营监测"）、项目管理评价（原"评分评级"）
 */
const EnterpriseOperationalMonitor: AppRouteModule = {
  path: '/enterprise-operational-monitor',
  name: 'EnterpriseOperationalMonitor',
  component: LAYOUT,
  redirect: '/enterprise-operational-monitor/business-monitor/dashboard',
  meta: {
    orderNo: 30,
    icon: 'ion:analytics-outline',
    title: '企业经营监测',
  },
  children: [
    // 动态经营监测（原"经营监测"改名而来）
    {
      path: 'business-monitor',
      name: 'EnterpriseOperationalMonitorBusinessMonitor',
      component: getParentLayout('EnterpriseOperationalMonitorBusinessMonitor'),
      redirect: '/enterprise-operational-monitor/business-monitor/dashboard',
      meta: {
        title: '动态经营监测',
        hideChildrenInMenu: true,
      },
      children: [
        {
          path: 'dashboard',
          name: 'BusinessMonitorList',
          component: () => import('@/views/business-monitor/list.vue'),
          meta: {
            title: '动态经营监测',
          },
        },
        /** 经营监测详情：:id/history/:period，period 为月度下拉的 value（如 2025-11），与 getMonthOptions 一致 */
        {
          path: ':id/history/:period',
          name: 'BusinessMonitorHistoryDetail',
          component: () => import('@/views/business-monitor/detail.vue'),
          meta: {
            title: '经营监测详情',
            hideMenu: true,
            currentActiveMenu: '/enterprise-operational-monitor/business-monitor',
          },
        },
        {
          path: ':id/history',
          name: 'BusinessMonitorHistory',
          component: () => import('@/views/business-monitor/history.vue'),
          meta: {
            title: '历史经营情况',
            hideMenu: true,
            currentActiveMenu: '/enterprise-operational-monitor/business-monitor',
          },
        },
      ],
    },
    // 项目管理评价（原"评分评级"改名而来）
    {
      path: 'enterprise-rating',
      name: 'EnterpriseOperationalMonitorEnterpriseRating',
      component: getParentLayout('EnterpriseOperationalMonitorEnterpriseRating'),
      redirect: '/enterprise-operational-monitor/enterprise-rating/dashboard',
      meta: {
        title: '项目管理评价',
        hideChildrenInMenu: true,
      },
      children: [
        {
          path: 'dashboard',
          name: 'EnterpriseRatingList',
          component: () => import('@/views/enterprise-rating/list.vue'),
          meta: {
            title: '项目管理评价',
          },
        },
        {
          path: 'new',
          name: 'EnterpriseRatingNew',
          component: () => import('@/views/enterprise-rating/new.vue'),
          meta: {
            title: '评分评级申报',
            hideMenu: true,
            currentActiveMenu: '/enterprise-operational-monitor/enterprise-rating',
          },
        },
        /** 评分评级详情：URL 中 period 为本模块「评级报告 id」（对接 API 的 reportId），与经营监测 URL 中 period（月份 value）含义不同 */
        {
          path: ':id/history/:period',
          name: 'EnterpriseRatingDetail',
          component: () => import('@/views/enterprise-rating/detail.vue'),
          meta: {
            title: '评分评级详情',
            hideMenu: true,
            currentActiveMenu: '/enterprise-operational-monitor/enterprise-rating',
          },
        },
        {
          path: ':id/history',
          name: 'EnterpriseRatingHistory',
          component: () => import('@/views/enterprise-rating/history.vue'),
          meta: {
            title: '历史评级情况',
            hideMenu: true,
            currentActiveMenu: '/enterprise-operational-monitor/enterprise-rating',
          },
        },
      ],
    },
  ],
};

export default EnterpriseOperationalMonitor;
