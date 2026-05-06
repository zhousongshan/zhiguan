<template>
  <div class="screen-card overflow-hidden bg-white p-0">
    <div class="border-b border-gray-100 bg-white px-4 py-3">
      <h3 class="text-sm font-bold text-gray-800">投资企业经营概况</h3>
    </div>
    <BasicTable
      class="investment-table-with-search"
      :columns="investmentColumns"
      :form-config="formConfig"
      @register="registerInvestmentTable"
      @row-click="handleRowClick"
    >
      <template #form-formFooter>
        <div class="ml-auto flex shrink-0 items-center gap-2">
          <AButton type="primary" @click="handleExportPlaceholder">导出</AButton>
        </div>
      </template>
    </BasicTable>
  </div>
</template>

<script lang="ts" setup>
  import { ref, nextTick } from 'vue';
  import { useRouter } from 'vue-router';
  import { Button as AButton } from 'ant-design-vue';
  import { BasicTable, useTable, type BasicColumn, type FormProps } from '@/components/Table';
  import { useMessage } from '@/hooks/web/useMessage';
  import {
    getBusinessMonitorListApi,
    toggleBusinessMonitorFavoriteApi,
  } from '@/api/business-monitor';
  import type { BusinessMonitorListItem } from '@/api/business-monitor/model';
  import { createInvestmentColumns } from '../../screenTableColumns';
  import { getInvestmentSearchFormConfig } from '../../investmentTableForm';

  defineOptions({ name: 'ScreenInvestmentSection' });

  const INVESTMENT_PAGE_SIZE = 6;

  const router = useRouter();
  const { createMessage } = useMessage();

  const formConfig = ref<FormProps>(getInvestmentSearchFormConfig());

  function handleRowClick(record: BusinessMonitorListItem) {
    router.push({ name: 'BusinessMonitorHistory', params: { id: record.id } });
  }

  async function toggleFavorite(row: BusinessMonitorListItem) {
    await toggleBusinessMonitorFavoriteApi({
      id: row.id,
      isFavorite: !row.isFavorite,
    });
    await reloadInvestment();
  }

  const investmentColumns: BasicColumn[] = createInvestmentColumns({
    onToggleFavorite: toggleFavorite,
  });

  async function fetchInvestmentPage(params: Record<string, unknown>) {
    return getBusinessMonitorListApi({
      current: Number(params.current) || 1,
      size: Number(params.size) || INVESTMENT_PAGE_SIZE,
      keyword: params.keyword ? String(params.keyword) : undefined,
      industry: params.industry ? String(params.industry) : undefined,
      enterpriseCategory: params.enterpriseCategory ? String(params.enterpriseCategory) : undefined,
      managementLevel: params.managementLevel ? String(params.managementLevel) : undefined,
    });
  }

  let reloadInvestment: () => Promise<unknown> = async () => Promise.resolve();

  const [registerInvestmentTable, { reload, expandAll }] = useTable({
    rowKey: 'id',
    columns: investmentColumns,
    api: fetchInvestmentPage,
    pagination: {
      pageSize: INVESTMENT_PAGE_SIZE,
      showSizeChanger: false,
      showQuickJumper: true,
    },
    bordered: true,
    useSearchForm: true,
    showIndexColumn: false,
    /** 与项目内 enterprise-rating / enterprise-archive 列表一致：树形投资关系表 */
    isTreeTable: true,
    clickToRowSelect: false,
    scroll: { x: 1200 },
    striped: true,
    size: 'small',
    afterFetch: async () => {
      await nextTick();
      expandAll();
    },
  });

  function handleExportPlaceholder() {
    createMessage.info('功能开发中');
  }

  reloadInvestment = reload;
</script>

<style lang="less" scoped>
  .investment-table-with-search {
    :deep(.vben-basic-form .ant-row) {
      width: 100%;
    }

    :deep(.ant-form-inline .ant-form-item) {
      margin-bottom: 0 !important;
    }

    :deep(.ant-form-item-label > label) {
      font-size: 12px;
      color: #6b7280;
    }

    :deep(.ant-input),
    :deep(.ant-select-selector) {
      font-size: 12px;
    }
  }
</style>