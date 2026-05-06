<template>
  <Tooltip title="测试Toast通知" placement="bottom">
    <span @click="handleTrigger">
      <NotificationOutlined />
    </span>
  </Tooltip>
</template>

<script lang="ts" setup>
  import { Tooltip, notification, message } from 'ant-design-vue';
  import { NotificationOutlined } from '@ant-design/icons-vue';
  import {
    useRouter,
    useRoute,
    isNavigationFailure,
    NavigationFailureType,
    type RouteLocationRaw,
  } from 'vue-router';
  import { getNotificationList } from '@/api/notification';
  import { NotificationCategory, type NotificationItem } from '@/api/notification/model';
  import { showTaskToastBatch } from '@/components/TaskToast';

  defineOptions({ name: 'ToastTestTrigger' });

  const router = useRouter();
  const route = useRoute();

  function resolveRouteByCategory(category: NotificationCategory): RouteLocationRaw | null {
    switch (category) {
      case NotificationCategory.ASSET_TASK:
        return { name: 'AssetManagementDatabaseFinancialDatabase' };
      case NotificationCategory.BUSINESS_MONITOR:
        return { name: 'BusinessMonitorList' };
      case NotificationCategory.OTHER:
      default:
        return null;
    }
  }

  function navigateTo(to: RouteLocationRaw) {
    const targetName = typeof to === 'object' && to !== null && 'name' in to ? to.name : undefined;
    if (targetName !== undefined && targetName === route.name) {
      message.info('当前已在该页面');
      return;
    }
    router.push(to).catch((failure: unknown) => {
      if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
        message.info('当前已在该页面');
        return;
      }
      console.warn('[ToastTestTrigger] 路由跳转失败:', failure);
    });
  }

  function onViewDetail(item: NotificationItem) {
    const to = resolveRouteByCategory(item.category);
    if (!to) return;
    navigateTo(to);
    notification.close(item.id);
  }

  async function handleTrigger() {
    const list = await getNotificationList();
    showTaskToastBatch(list, { onViewDetail });
  }
</script>
