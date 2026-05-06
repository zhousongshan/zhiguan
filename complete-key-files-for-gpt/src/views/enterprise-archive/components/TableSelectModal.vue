<!--
  表格选择弹窗组件
  ==================
  通用的表格选择弹窗，支持搜索、分页、单选
  用于"公司体系"和"所属集团主业"的选择
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :title="title"
    width="600px"
    :show-ok-btn="true"
    @register="registerModal"
    @ok="handleConfirm"
  >
    <div class="table-select-modal">
      <!-- 搜索框 -->
      <AInput v-model:value="searchText" placeholder="筛选" allow-clear style="margin-bottom: 12px">
        <template #prefix>
          <SearchOutlined style="color: #bfbfbf" />
        </template>
      </AInput>

      <!-- 表格 -->
      <ATable
        :columns="tableColumns"
        :data-source="filteredData"
        :pagination="showPagination ? { pageSize: 10, size: 'small' } : false"
        :row-key="(record: TableSelectItem) => record.index"
        size="small"
        bordered
        :row-selection="{
          type: 'radio',
          selectedRowKeys: selectedKeys,
          onChange: handleSelectionChange,
        }"
        :custom-row="
          (record: TableSelectItem) => ({
            onClick: () => handleRowClick(record),
            style: { cursor: 'pointer' },
          })
        "
      />
    </div>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { ref, computed } from 'vue';
  import { Input as AInput, Table as ATable } from 'ant-design-vue';
  import { SearchOutlined } from '@ant-design/icons-vue';
  import { BasicModal, useModalInner } from '@/components/Modal';

  interface TableSelectItem {
    index: number;
    name: string;
    /** 业务编码（可选）；与后端 DTO 编码字段对应 */
    code?: string;
  }

  const props = withDefaults(
    defineProps<{
      title?: string;
      nameColumnTitle?: string;
      showPagination?: boolean;
    }>(),
    {
      title: '选择记录',
      nameColumnTitle: '名称',
      showPagination: true,
    },
  );

  const emit = defineEmits<{
    (e: 'success', data: TableSelectItem): void;
    (e: 'register', ...args: any[]): void;
  }>();

  const searchText = ref('');
  const dataSource = ref<TableSelectItem[]>([]);
  const selectedKeys = ref<number[]>([]);
  const selectedItem = ref<TableSelectItem | null>(null);

  const tableColumns = computed(() => [
    { title: '序号', dataIndex: 'index', width: 60, align: 'center' as const },
    { title: props.nameColumnTitle, dataIndex: 'name' },
  ]);

  const filteredData = computed(() => {
    if (!searchText.value) return dataSource.value;
    const keyword = searchText.value.toLowerCase();
    return dataSource.value.filter((item) => item.name.toLowerCase().includes(keyword));
  });

  const [registerModal, { closeModal }] = useModalInner((params) => {
    searchText.value = '';
    selectedKeys.value = [];
    selectedItem.value = null;
    if (params?.data) {
      dataSource.value = params.data;
    }
  });

  function handleSelectionChange(keys: (string | number)[]) {
    selectedKeys.value = keys.map(Number);
    selectedItem.value = dataSource.value.find((item) => item.index === keys[0]) || null;
  }

  function handleRowClick(record: TableSelectItem) {
    selectedKeys.value = [record.index];
    selectedItem.value = record;
  }

  function handleConfirm() {
    if (selectedItem.value) {
      emit('success', selectedItem.value);
    }
    closeModal();
  }
</script>

<style lang="less" scoped>
  .table-select-modal {
    min-height: 200px;
  }
</style>
