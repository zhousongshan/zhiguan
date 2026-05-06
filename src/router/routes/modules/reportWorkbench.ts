import { LAYOUT } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

/**
 * 报告工作台路由配置
 * 包含子菜单：标准函件报告、自定义报告、政策指标采集（均开发中）
 */
const ReportWorkbench: AppRouteModule = {
  path: '/report-workbench',
  name: 'ReportWorkbench',
  component: LAYOUT,
  redirect: '/report-workbench/standard-letter-report',
  meta: {
    orderNo: 40,
    icon: 'ion:document-text-outline',
    title: '报告工作台',
  },
  children: [
    // 标准函件报告（开发中）
    {
      path: 'standard-letter-report',
      name: 'ReportWorkbenchStandardLetterReport',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '标准函件报告',
      },
    },
    // 自定义报告（开发中）
    {
      path: 'custom-report',
      name: 'ReportWorkbenchCustomReport',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '自定义报告',
      },
    },
    // 政策指标采集（开发中）
    {
      path: 'policy-indicator-collection',
      name: 'ReportWorkbenchPolicyIndicatorCollection',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '政策指标采集',
      },
    },
  ],
};

export default ReportWorkbench;
