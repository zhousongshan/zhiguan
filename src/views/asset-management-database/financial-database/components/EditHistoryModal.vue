<template>
  <BasicModal
    title="修改历史"
    :width="640"
    :show-cancel-btn="false"
    ok-text="确定"
    @register="registerModal"
    @ok="handleOk"
  >
    <div v-if="loading" class="py-8 text-center text-[#8c8c8c]">加载中...</div>
    <div v-else class="edit-history-content">
      <template v-for="(records, dateKey) in groupedByDate" :key="dateKey">
        <div class="flex gap-3">
          <!-- 时间轴：圆点 + 竖线 -->
          <div class="flex flex-col items-center flex-shrink-0 w-2">
            <div class="w-2 h-2 rounded-full bg-[#1890ff] flex-shrink-0 mt-[6px]" />
            <div  class="w-px flex-1 min-h-4 bg-[#f0f0f0] mt-1" />
          </div>
          <div class="flex-1 min-w-0 pb-4">
            <div class="text-sm font-medium text-[#262626] mb-2">
              {{ formatDateLabel(dateKey) }}
            </div>
            <div
              v-for="(record, idx) in records"
              :key="record.version + idx"
              class="flex items-stretch gap-3 p-3 mb-2 rounded border border-[#f0f0f0] bg-white"
            >
              <div class="flex-1 min-w-0">
                <div class="text-sm text-[#262626] mb-2">
                  {{ record.summary }}
                </div>
                <div class="flex items-center gap-2">
                  <div class="text-xs text-[#8c8c8c]">
                    {{ record.editor }} 更新于 {{ record.editTime }}
                  </div>
                  <div class="text-xs text-[#52c41a] flex items-center gap-1">
                    <CheckOutlined />
                    {{ record.modificationStats }}
                  </div>
                </div>
              </div>
              <div
                class="flex-shrink-0 flex items-center justify-end text-xs text-[#262626] px-2 py-1 border border-[#d9d9d9] rounded h-fit"
              >
                {{ record.version }}
              </div>
            </div>
          </div>
        </div>
      </template>
      <div
        v-if="!loading && groupedByDateKeys.length === 0"
        class="py-8 text-center text-[#8c8c8c]"
      >
        暂无修改历史
      </div>
    </div>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { CheckOutlined } from '@ant-design/icons-vue';
  import { ref, computed } from 'vue';

  import { getEditHistoryApi } from '@/api/asset-management-database/financial-database';
  import type { EditHistoryRecord } from '@/api/asset-management-database/financial-database/model';
  import { BasicModal, useModalInner } from '@/components/Modal';

  defineOptions({
    name: 'EditHistoryModal',
  });

  // 加载状态
  const loading = ref(false);
  /** 当前资产负债表报告的编辑历史列表 */
  const list = ref<EditHistoryRecord[]>([]);
  /** 当前资产负债表报告 id */
  let currentReportId = '';
  /** 当前资产负债表报告的编辑历史列表 */

  const [registerModal, { closeModal, setModalProps }] = useModalInner(
    (data: { reportId?: string }) => {
      currentReportId = data?.reportId ?? '';
      list.value = [];
      if (currentReportId) {
        loadHistory();
      }
    },
  );

  /** 按日期分组：key 为 YYYY-MM-DD */
  const groupedByDate = computed<Record<string, EditHistoryRecord[]>>(() => {
    const map: Record<string, EditHistoryRecord[]> = {};
    list.value.forEach((item) => {
      const key = item.editTime.slice(0, 10);
      if (!map[key]) map[key] = [];
      map[key].push(item);
    });
    const sortedKeys = Object.keys(map).sort((a, b) => b.localeCompare(a));
    const result: Record<string, EditHistoryRecord[]> = {};
    sortedKeys.forEach((k) => (result[k] = map[k]));
    return result;
  });

  const groupedByDateKeys = computed(() => Object.keys(groupedByDate.value));


  /** 格式化日期标签 */
  function formatDateLabel(dateKey: string): string {
    const [y, m, d] = dateKey.split('-');
    if (!y || !m || !d) return dateKey;
    return `${y}年${Number(m)}月${Number(d)}日`;
  }

  /** 加载编辑历史 */
  async function loadHistory() {
    if (!currentReportId) return;
    loading.value = true;
    setModalProps({ loading: true });
    try {
      const res = await getEditHistoryApi({ reportId: currentReportId });
      list.value = res?.items ?? [];
    } finally {
      loading.value = false;
      setModalProps({ loading: false });
    }
  }

  /** 确定按钮点击 */
  function handleOk() {
    closeModal();
  }
</script>
