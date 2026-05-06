import { LAYOUT } from '@/router/constant';
import type { AppRouteModule } from '@/router/types';

/**
 * 资管内训路由配置
 * 包含子菜单：资管题库、政策学术交流（均开发中）
 */
const AssetManagementTraining: AppRouteModule = {
  path: '/asset-management-training',
  name: 'AssetManagementTraining',
  component: LAYOUT,
  redirect: '/asset-management-training/question-bank',
  meta: {
    orderNo: 60,
    icon: 'ion:school-outline',
    title: '资管内训',
  },
  children: [
    // 资管题库（开发中）
    {
      path: 'question-bank',
      name: 'AssetManagementTrainingQuestionBank',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '资管题库',
      },
    },
    // 政策学术交流（开发中）
    {
      path: 'policy-academic-exchange',
      name: 'AssetManagementTrainingPolicyAcademicExchange',
      component: () => import('@/views/common/under-development/index.vue'),
      meta: {
        title: '政策学术交流',
      },
    },
  ],
};

export default AssetManagementTraining;
