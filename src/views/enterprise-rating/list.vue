<!--
  评分评级列表页面
  ================
  树形表格展示评分评级数据（与 getListTreePage 一致），筛选、申报、导出、收藏等
-->
<template>
  <div class="enterprise-rating-list-page bg-[#f8fafc] p-6">
    <ListDashboard class="mb-6" />
    <div class="mx-auto max-w-[1400px] rounded-sm border border-gray-100 bg-white shadow-sm">
      <div class="border-b border-gray-100 px-4 py-3">
        <h2 class="text-sm text-gray-800 font-bold">项目评级列表</h2>
      </div>
      <div class="pb-4">
        <BasicTable 
          class="enterprise-rating-list-table"
          :columns="columns"
          :form-config="formConfig"
          @register="registerTable"
          @row-click="handleRowClick"
        >
          <!-- 与 UI 稿一致：申报/导出与筛选在同一 flex 行，靠右（非 ant-table-title 工具栏） -->
          <template #form-formFooter>
            <div class="ml-auto flex shrink-0 items-center gap-2">
              <AButton type="primary" class="rating-declare-btn" @click="handleDeclare">
                <template #icon><PlusOutlined /></template>
                申报
              </AButton>
              <AButton class="rating-export-btn" @click="handleExport">
                <template #icon><UploadOutlined /></template>
                导出
              </AButton>
            </div>
          </template>
        </BasicTable>
      </div>
    </div>
    <TemplateLibraryModal @register="registerTemplateModal" @select="handleTemplateSelect" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, nextTick } from 'vue';
  import { useRouter } from 'vue-router';
  import { Button as AButton } from 'ant-design-vue';
  import { PlusOutlined, UploadOutlined } from '@ant-design/icons-vue';
  import { BasicTable, useTable, BasicColumn, FormProps } from '@/components/Table';
  import { useModal } from '@/components/Modal';
  import { TemplateLibraryModal } from '@/components/TemplateLibrary';
  import { useMessage } from '@/hooks/web/useMessage';
  import { getEnterpriseRatingListApi } from '@/api/enterprise-rating';
  import type { EnterpriseRatingItem } from '@/api/enterprise-rating/model';
  import type { TemplateItem } from '@/api/template-library/model';
  import ListDashboard from './components/ListDashboard.vue';
  import { getColumns, getFormConfig } from './data';
  // import { getDictionaryItemListApi } from '@/api/sys/dictionary';
  defineOptions({
    name: 'EnterpriseRatingList',
  });

  const { createMessage } = useMessage();
  const router = useRouter();

  const [registerTemplateModal, { openModal: openTemplateModal }] = useModal();

  const [registerTable, { reload, setLoading }] = useTable({
    rowKey: 'enterpriseId',
    api: getEnterpriseRatingListApi,
    showIndexColumn: false,
    useSearchForm: true,
    bordered: false,
    striped: false,
    isTreeTable: true,
    showTableSetting: false,
    clickToRowSelect: false,
    canResize: false,
    scroll: {
      /* 列总宽约 1464px，避免 tableLayout:fixed 下靠后的列（含最新评级）被压成 0 宽 */
      x: 1580,
      y: 800,
    },
    pagination: {
      pageSize: 10,
    },
    /** 与 BasicTable 受控 expandedRowKeys 配合：有子节点时默认展开，否则易被视为平面表 */
    afterFetch: async () => {
      await nextTick();
      // expandAll();
    },
  });
  function handleRowClick(record: EnterpriseRatingItem) {
    router.push({
      name: 'EnterpriseRatingHistory',
      params: { id: record.enterpriseId },
    });
  }

  async function handleToggleFavorite(record: EnterpriseRatingItem) {
    try {
      setLoading(true);
      createMessage.success(record.collected ? '已取消收藏' : '已收藏');
      reload();
    } catch (error) {
      createMessage.error('操作失败');
    } finally {
      setLoading(false);
    }
  }

  const columns = ref<BasicColumn[]>(getColumns(handleToggleFavorite));
  const formConfig = ref<FormProps>(getFormConfig());

  function handleDeclare() {
    openTemplateModal(true);
  }

  function handleTemplateSelect(template: TemplateItem) {
    if (template.routeName) {
      router.push({ name: template.routeName });
    } else {
      createMessage.warning('该模板暂不支持创建');
    }
  }

  function handleExport() {
    /* TODO: 导出功能待实现 */
    createMessage.info('功能开发中');
  }
</script>

<style lang="less" scoped>
  .enterprise-rating-list-table {
    /* 与稿面一致：筛选项 + 右侧按钮同一行，Row 占满宽度以便 ml-auto 顶到右侧 */
    :deep(.vben-basic-form .ant-row) {
      width: 100%;
    }

    :deep(.ant-form-inline .ant-form-item) {
      /* 覆盖 BasicForm compact 模式的 8px 底边距，避免与 formFooter 按钮出现垂直错位 */
      margin-bottom: 0 !important;
    }

    :deep(.ant-form-item-label > label) {
      font-size: 13px;
      color: #4b5563;
    }

    :deep(.ant-input),
    :deep(.ant-select-selector) {
      border-color: #d1d5db !important;
      font-size: 13px;
    }

    :deep(.ant-table-thead > tr > th) {
      background: #fafafa !important;
      border-bottom: 1px solid #f0f0f0 !important;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      padding: 16px;
    }

    :deep(.ant-table-tbody > tr > td) {
      font-size: 13px;
      color: #374151;
      padding: 20px 16px;
      border-bottom: 1px solid #f9fafb;
    }

    /* 列表最小可视高度约为 3 行，避免数据较少时表格过短 */
    :deep(.ant-table-body) {
      min-height: 186px;
    }

    :deep(.ant-table-tbody > tr:hover > td) {
      background: #f9fafb !important;
    }

    :deep(.ant-table) {
      background: transparent;
    }

    :deep(.ant-table-container) {
      border-inline-start: none !important;
      border-top: none !important;
    }

    :deep(.ant-pagination) {
      margin: 16px 0 0;
    }
  }

  .rating-declare-btn {
    background-color: #0052d9 !important;
    border-color: #0052d9 !important;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 0 16px;
    height: 32px;
    font-size: 13px;
    border-radius: 4px;

    &:hover {
      background-color: #003ba8 !important;
      border-color: #003ba8 !important;
    }
  }

  .rating-export-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 0 16px;
    height: 32px;
    font-size: 13px;
    color: #4b5563;
    border-color: #d1d5db;
    border-radius: 4px;

    &:hover {
      color: #4b5563;
      border-color: #d1d5db;
      background: #f9fafb;
    }
  }
</style>
