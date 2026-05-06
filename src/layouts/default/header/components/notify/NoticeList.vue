<template>
  <div :class="prefixCls" style="width: 320px; max-height: 400px; overflow-y: auto">
    <template v-if="list.length === 0">
      <div style="padding: 24px 0; color: #999; text-align: center">暂无通知</div>
    </template>
    <template v-for="item in displayList" :key="item.id">
      <div
        :style="{
          display: 'flex',
          gap: '10px',
          padding: '10px 8px',
          borderBottom: '1px solid #f0f0f0',
          opacity: item.read ? 0.6 : 1,
          cursor: 'pointer',
        }"
      >
        <!-- 左侧状态图标 -->
        <div style="flex-shrink: 0; padding-top: 2px">
          <span
            v-if="isUrgentItem(item)"
            :style="{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: '#fff1f0',
              color: '#f5222d',
              fontSize: '14px',
              fontWeight: 'bold',
            }"
            >!</span
          >
          <span
            v-else
            :style="{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: '#e6f7ff',
              color: '#1890ff',
              fontSize: '14px',
              fontWeight: 'bold',
            }"
            >i</span
          >
        </div>

        <!-- 右侧内容区 -->
        <div style="flex: 1; min-width: 0">
          <!-- 标题行 -->
          <div style="margin-bottom: 4px">
            <Tag
              v-if="item.urgency === NotificationUrgency.VERY_URGENT"
              color="red"
              style="margin-right: 4px"
              >特急</Tag
            >
            <Tag
              v-else-if="item.urgency === NotificationUrgency.URGENT"
              color="orange"
              style="margin-right: 4px"
              >加急</Tag
            >
            <span
              v-if="isUrgentItem(item)"
              style="color: #1890ff; font-size: 13px; cursor: pointer"
              @click="$emit('viewDetail', item)"
              >{{ item.title }}</span
            >
            <span v-else style="color: rgb(0 0 0 / 85%); font-size: 13px">{{ item.title }}</span>
          </div>

          <!-- 任务分类 -->
          <div style="margin-bottom: 4px; color: #999; font-size: 12px">
            {{ item.categoryText }}
          </div>

          <!-- 截止时间行 + 稍后提醒（仅加急/特急） -->
          <div
            v-if="isUrgentItem(item) && item.deadline"
            style="
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin-bottom: 4px;
            "
          >
            <!-- 左侧：截止时间信息 -->
            <div style="color: #999; font-size: 12px">
              <Tooltip
                v-if="getDaysRemaining(item.deadline) < 3 && getDaysRemaining(item.deadline) >= 0"
                :title="`截止 ${item.deadline}`"
                placement="bottom"
              >
                <span style="color: #f5222d; font-weight: bold; cursor: default">
                  剩余{{ getDaysRemaining(item.deadline) }}天
                </span>
              </Tooltip>
              <span
                v-else-if="getDaysRemaining(item.deadline) < 0"
                style="color: #f5222d; font-weight: bold"
              >
                已逾期{{ Math.abs(getDaysRemaining(item.deadline)) }}天
              </span>
              <span v-else>截止 {{ item.deadline }}</span>
            </div>
            <!-- 右侧：稍后提醒下拉 -->
            <Dropdown :trigger="['click']" :get-popup-container="getContainer">
              <span
                style="
                  flex-shrink: 0;
                  color: #1890ff;
                  font-size: 12px;
                  cursor: pointer;
                  user-select: none;
                "
                >稍后提醒 ▾</span
              >
              <template #overlay>
                <Menu>
                  <MenuItem
                    v-for="min in [1, 5, 10]"
                    :key="min"
                    @click.stop="$emit('remindLater', item, min)"
                  >
                    {{ min }}分钟后提醒
                  </MenuItem>
                </Menu>
              </template>
            </Dropdown>
          </div>

          <!-- 操作区（仅普通通知） -->
          <div v-if="!isUrgentItem(item)" style="margin-top: 4px; text-align: right">
            <span
              style="color: #1890ff; font-size: 12px; cursor: pointer"
              @click="$emit('viewDetail', item)"
              >查看详情</span
            >
          </div>
        </div>
      </div>
    </template>

    <!-- 分页 -->
    <div v-if="totalPages > 1" style="padding: 8px 0; text-align: center">
      <span
        :style="{
          cursor: currentPage > 1 ? 'pointer' : 'not-allowed',
          color: currentPage > 1 ? '#1890ff' : '#d9d9d9',
          marginRight: '12px',
          fontSize: '12px',
        }"
        @click="currentPage > 1 && (currentPage -= 1)"
        >上一页</span
      >
      <span style="color: #666; font-size: 12px">{{ currentPage }} / {{ totalPages }}</span>
      <span
        :style="{
          cursor: currentPage < totalPages ? 'pointer' : 'not-allowed',
          color: currentPage < totalPages ? '#1890ff' : '#d9d9d9',
          marginLeft: '12px',
          fontSize: '12px',
        }"
        @click="currentPage < totalPages && (currentPage += 1)"
        >下一页</span
      >
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref, PropType } from 'vue';
  import { Tag, Tooltip, Dropdown, Menu } from 'ant-design-vue';
  import { NotificationItem, NotificationUrgency } from '@/api/notification/model';
  import { useDesign } from '@/hooks/web/useDesign';

  const MenuItem = Menu.Item;

  function getContainer() {
    return document.body;
  }

  const props = defineProps({
    list: {
      type: Array as PropType<NotificationItem[]>,
      default: () => [],
    },
    pageSize: {
      type: Number,
      default: 5,
    },
  });

  defineEmits<{
    (e: 'viewDetail', item: NotificationItem): void;
    (e: 'remindLater', item: NotificationItem, minutes: number): void;
  }>();

  const { prefixCls } = useDesign('header-notify-list');

  const currentPage = ref(1);

  const totalPages = computed(() => {
    return Math.max(1, Math.ceil(props.list.length / props.pageSize));
  });

  const displayList = computed(() => {
    const start = (currentPage.value - 1) * props.pageSize;
    return props.list.slice(start, start + props.pageSize);
  });

  function isUrgentItem(item: NotificationItem): boolean {
    return (
      item.urgency === NotificationUrgency.URGENT ||
      item.urgency === NotificationUrgency.VERY_URGENT
    );
  }

  function getDaysRemaining(deadline: string): number {
    const now = new Date();
    const target = new Date(deadline);
    const diff = target.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
</script>

<style lang="less" scoped>
  @prefix-cls: ~'@{namespace}-header-notify-list';

  .@{prefix-cls} {
    &::-webkit-scrollbar {
      display: none;
    }
  }
</style>
