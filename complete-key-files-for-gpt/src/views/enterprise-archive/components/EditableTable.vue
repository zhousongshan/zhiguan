<!--
  可编辑拖拽排序表格组件
  ======================
  支持行内编辑、拖拽排序、添加行、批量删除、复制行
-->
<template>
  <div ref="tableWrapperRef" class="editable-table">
    <!-- 头部操作栏 -->
    <div class="table-header-actions">
      <ASpace>
        <AButton type="primary" size="small" @click="handleAddRow">
          <template #icon><PlusOutlined /></template>
          添加行
        </AButton>
        <AButton
          size="small"
          danger
          :disabled="selectedRowKeys.length === 0"
          @click="handleBatchDelete"
        >
          批量删除
        </AButton>
      </ASpace>
    </div>

    <!-- 表格：小屏下列总宽超出时由表身横向滚动，避免撑破页面布局 -->
    <ATable
      :columns="mergedColumns"
      :data-source="dataSource"
      :pagination="false"
      :row-key="(record: any) => record.id"
      :scroll="tableScroll"
      :row-selection="{
        selectedRowKeys: selectedRowKeys,
        onChange: handleSelectionChange,
      }"
      bordered
      size="small"
    >
      <template #bodyCell="{ column, record, index }">
        <!-- 序号列 -->
        <template v-if="column.dataIndex === '_index'">
          <div
            class="drag-handle"
            style="display: flex; align-items: center; cursor: move; gap: 4px"
          >
            <HolderOutlined style="color: #999" />
            {{ index + 1 }}
          </div>
        </template>

        <!-- 自定义编辑列 - 通过slot传递 -->
        <slot
          v-else-if="column.dataIndex !== '_action'"
          :name="'cell-' + column.dataIndex"
          :record="record"
          :index="index"
          :column="column"
        ></slot>

        <!-- 操作列 -->
        <template v-if="column.dataIndex === '_action'">
          <ASpace>
            <AButton type="link" size="small" @click="handleCopyRow(record)">复制</AButton>
            <AButton type="link" size="small" danger @click="handleDeleteRow(record)">删除</AButton>
          </ASpace>
        </template>
      </template>
    </ATable>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted, nextTick, watch } from 'vue';
  import { Table as ATable, Button as AButton, Space as ASpace } from 'ant-design-vue';
  import { PlusOutlined, HolderOutlined } from '@ant-design/icons-vue';

  interface ColumnConfig {
    title: string;
    dataIndex: string;
    width?: number | string;
    align?: 'left' | 'center' | 'right';
    fixed?: 'left' | 'right';
  }

  const props = defineProps<{
    columns: ColumnConfig[];
    dataSource: any[];
    createEmptyRow: () => any;
  }>();

  const emit = defineEmits<{
    (e: 'update:dataSource', data: any[]): void;
  }>();

  const tableWrapperRef = ref<HTMLElement>();
  const selectedRowKeys = ref<string[]>([]);

  /** 与模板绑定为稳定引用，避免每次渲染新建对象 */
  const tableScroll = { x: 'max-content' as const };

  // 合并序号列和操作列
  const mergedColumns = computed(() => {
    const indexCol: ColumnConfig = {
      title: '序号',
      dataIndex: '_index',
      width: 70,
      align: 'center',
    };
    const actionCol: ColumnConfig = {
      title: '操作',
      dataIndex: '_action',
      width: 100,
      align: 'center',
      fixed: 'right',
    };
    return [indexCol, ...props.columns, actionCol];
  });

  function handleSelectionChange(keys: (string | number)[]) {
    selectedRowKeys.value = keys.map(String);
  }

  function handleAddRow() {
    const newRow = props.createEmptyRow();
    const newData = [...props.dataSource, newRow];
    emit('update:dataSource', newData);
  }

  function handleDeleteRow(record: any) {
    const newData = props.dataSource.filter((item) => item.id !== record.id);
    emit('update:dataSource', newData);
    selectedRowKeys.value = selectedRowKeys.value.filter((key) => key !== record.id);
  }

  function handleCopyRow(record: any) {
    const copiedRow = {
      ...JSON.parse(JSON.stringify(record)),
      id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    };
    const index = props.dataSource.findIndex((item) => item.id === record.id);
    const newData = [...props.dataSource];
    newData.splice(index + 1, 0, copiedRow);
    emit('update:dataSource', newData);
  }

  function handleBatchDelete() {
    const newData = props.dataSource.filter((item) => !selectedRowKeys.value.includes(item.id));
    emit('update:dataSource', newData);
    selectedRowKeys.value = [];
  }

  // 初始化拖拽排序
  function initDragSort() {
    nextTick(async () => {
      if (!tableWrapperRef.value) return;
      const tableEl = tableWrapperRef.value.querySelector('.ant-table-tbody');
      if (!tableEl) return;

      try {
        const Sortable = (await import('sortablejs')).default;
        Sortable.create(tableEl as HTMLElement, {
          animation: 150,
          handle: '.drag-handle',
          ghostClass: 'drag-ghost',
          onEnd: (evt) => {
            if (evt.oldIndex !== undefined && evt.newIndex !== undefined) {
              const newData = [...props.dataSource];
              const movedItem = newData.splice(evt.oldIndex, 1)[0];
              newData.splice(evt.newIndex, 0, movedItem);
              emit('update:dataSource', newData);
            }
          },
        });
      } catch {
        console.warn('sortablejs not available');
      }
    });
  }

  onMounted(() => {
    initDragSort();
  });

  watch(
    () => props.dataSource.length,
    () => {
      // 当行数变化时重新初始化拖拽
      initDragSort();
    },
  );
</script>

<style lang="less" scoped>
  .editable-table {
    width: 100%;
    min-width: 0;

    .table-header-actions {
      display: flex;
      justify-content: flex-start;
      margin-bottom: 12px;
    }
  }

  :deep(.drag-ghost) {
    opacity: 0.5;
    background: #e6f7ff;
  }
</style>
