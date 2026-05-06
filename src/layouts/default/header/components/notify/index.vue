<template>
  <div :class="prefixCls">
    <Popover title="" trigger="click" :overlayClassName="`${prefixCls}__overlay`">
      <Badge :count="unreadCount" dot :numberStyle="numberStyle">
        <BellOutlined />
      </Badge>
      <template #content>
        <div :class="`${prefixCls}__header`">
          <span style="font-size: 14px; font-weight: 500">通知消息</span>
          <span v-if="unreadCount > 0" style="margin-left: 4px; color: #999; font-size: 12px">
            ({{ unreadCount }})
          </span>
        </div>
        <NoticeList
          :list="notificationList"
          @view-detail="onViewDetail"
          @remind-later="onRemindLater"
        />
      </template>
    </Popover>
  </div>
</template>
<script lang="ts" setup>
  import { computed, ref, onMounted } from 'vue';
  import { Popover, Badge } from 'ant-design-vue';
  import { BellOutlined } from '@ant-design/icons-vue';
  import { getNotificationList } from '@/api/notification';
  import { NotificationItem } from '@/api/notification/model';
  import NoticeList from './NoticeList.vue';
  import { useDesign } from '@/hooks/web/useDesign';

  const { prefixCls } = useDesign('header-notify');
  const numberStyle = {};
  const notificationList = ref<NotificationItem[]>([]);

  const unreadCount = computed(() => {
    return notificationList.value.filter((item) => !item.read).length;
  });

  onMounted(async () => {
    notificationList.value = await getNotificationList();
  });

  function onViewDetail(item: NotificationItem) {
    /* TODO: 接入真实的详情页跳转逻辑 */
    console.log('[通知中心] 查看详情:', item.id, item.title);
    item.read = true;
  }

  function onRemindLater(item: NotificationItem, minutes: number) {
    /* TODO: 接入真实的延迟提醒功能 */
    console.log(`[通知中心] 稍后提醒: ${minutes}分钟后提醒`, item.id, item.title);
  }
</script>
<style lang="less">
  @prefix-cls: ~'@{namespace}-header-notify';

  .@{prefix-cls} {
    padding-bottom: 1px;

    &__overlay {
      max-width: 380px;
    }

    &__header {
      margin-bottom: 4px;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .ant-badge {
      display: flex;
      align-items: center;
      font-size: 18px;

      .ant-badge-multiple-words {
        padding: 0 4px;
      }

      svg {
        width: 0.9em;
      }
    }
  }
</style>
