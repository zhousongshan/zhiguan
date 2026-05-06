<!--
  企业档案库页面
  ================
  树形表格展示企业档案数据，支持复选、排序、筛选等功能
-->
<template>
  <div class="enterprise-archive-container">
    <BasicTable
      :columns="columns"
      :form-config="formConfig"
      @register="registerTable"
      @row-click="handleRowClick"
    >
      <template #toolbar>
        <div class="flex w-full justify-between items-center">
          <div class="selection-info flex items-center gap-2">
            <template v-if="hasSelected">
              <span class="text-gray-600">
                已选中 <span class="text-primary font-medium">{{ selectedCount }}</span> 项
              </span>
              <a-button type="link" size="small" @click="handleClearSelection" class="px-1">
                清空
              </a-button>
            </template>
          </div>
          <div class="flex gap-[8px]">
            <a-button type="primary" @click="handleCreate">
              <template #icon><PlusOutlined /></template>
              新建
            </a-button>
            <a-button @click="handleExport">
              <template #icon><ExportOutlined /></template>
              {{ hasSelected ? `导出选中(${selectedCount})` : '导出' }}
            </a-button>
          </div>
        </div>
      </template>
    </BasicTable>

    <!-- 模板库弹窗 -->
    <TemplateLibraryModal @register="registerTemplateModal" @select="handleTemplateSelect" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted } from 'vue';
  import { useRouter } from 'vue-router';
  import { PlusOutlined, ExportOutlined } from '@ant-design/icons-vue';
  import { BasicTable, useTable, BasicColumn, FormProps } from '@/components/Table';
  import { useModal } from '@/components/Modal';
  import { TemplateLibraryModal } from '@/components/TemplateLibrary';
  import { useMessage } from '@/hooks/web/useMessage';
  import {
    getEnterpriseListApi,
    addUserCollectionApi,
    removeUserCollectionApi,
    exportEnterpriseProfileByFilterApi,
    exportEnterpriseProfileByIdsApi,
  } from '@/api/enterprise-archive';
  import type { EnterpriseItem, EnterpriseListParams } from '@/api/enterprise-archive/model';
  import type { TemplateItem } from '@/api/template-library/model';
  import { getColumns, getFormConfig } from './data';
  import type { Key } from 'ant-design-vue/lib/table/interface';

  defineOptions({
    name: 'EnterpriseArchive',
  });

  const { createMessage } = useMessage();
  const router = useRouter();

  // 模板库弹窗
  const [registerTemplateModal, { openModal: openTemplateModal }] = useModal();

  // 表格列配置
  const columns = ref<BasicColumn[]>([]);
  // 搜索表单配置
  const formConfig = ref<FormProps>({});
  // 选中项数量
  const selectedCount = ref(0);
  // 当前筛选参数
  const currentFilterParams = ref<Partial<EnterpriseListParams>>({});

  // 是否有选中项
  const hasSelected = computed(() => selectedCount.value > 0);

  // 注册表格
  const [
    registerTable,
    {
      reload,
      setLoading,
      getSelectRows,
      clearSelectedRowKeys,
      getSelectRowKeys,
      getSearchInfo,
    },
  ] = useTable({
    rowKey: 'id',
    api: getEnterpriseListApi,
    showIndexColumn: false,
    useSearchForm: true,
    bordered: true,
    isTreeTable: true,
    clickToRowSelect: false, // 禁用点击行选中，只能通过复选框选中
    pagination: {
      pageSize: 10,
    },
    rowSelection: {
      type: 'checkbox',
      checkStrictly: false,
      onChange: (_keys: Key[]) => {
        // 触发重新计算选中数量
        selectedCount.value = getSelectRowKeys().length;
      },
    },
    // 处理排序（后端 query：eiCapitalOrder / eiStockRightOrder，asc|desc）
    sortFn: (sortInfo) => {
      const { field, order } = sortInfo;
      if (!field || !order) {
        return {};
      }
      const dir = order === 'ascend' ? 'asc' : 'desc';
      if (field === 'registeredCapital') {
        return { eiCapitalOrder: dir };
      }
      if (field === 'shareholdingRatio') {
        return { eiStockRightOrder: dir };
      }
      return {};
    },
    // 请求前处理参数
    beforeFetch(params) {
      // 合并筛选参数
      return {
        ...params,
        ...currentFilterParams.value,
      };
    },
  });

  // 处理行点击（路由跳转）
  function handleRowClick(record: EnterpriseItem) {
    router.push({
      name: 'EnterpriseArchiveDetail',
      params: { id: record.id },
    });
  }

  // 切换收藏状态（OpenAPI：user-collection addCollection / removeCollection）
  async function handleToggleFavorite(record: EnterpriseItem) {
    const assetId = Number(record.id);
    if (Number.isNaN(assetId)) {
      createMessage.error('企业标识无效');
      return;
    }
    const body = {
      assetId,
      collectionType: 'ENTERPRISE_PROFILE' as const,
    };
    try {
      setLoading(true);
      if (record.isFavorite) {
        await removeUserCollectionApi(body);
        createMessage.success('已取消收藏');
      } else {
        await addUserCollectionApi(body);
        createMessage.success('已收藏');
      }
      reload();
    } catch (error) {
      createMessage.error('操作失败');
    } finally {
      setLoading(false);
    }
  }

  // 新建 - 打开模板库弹窗
  function handleCreate() {
    openTemplateModal(true);
  }

  // 处理模板选择
  function handleTemplateSelect(template: TemplateItem) {
    // 根据模板的路由名称跳转到对应的新建页面
    if (template.routeName) {
      router.push({ name: template.routeName });
    } else {
      createMessage.warning('该模板暂不支持创建');
    }
  }

  // 清空选中
  function handleClearSelection() {
    clearSelectedRowKeys();
    selectedCount.value = 0;
  }

  // 导出：有勾选则 POST id 列表；否则按当前筛选 GET 条件导出
  async function handleExport() {
    const selectedRows = getSelectRows() as EnterpriseItem[];
    try {
      setLoading(true);
      if (selectedRows.length > 0) {
        const ids = selectedRows
          .map((r) => Number(r.id))
          .filter((n) => Number.isFinite(n) && Number.isInteger(n));
        if (ids.length === 0) {
          createMessage.warning('所选行缺少有效主键，无法导出');
          return;
        }
        await exportEnterpriseProfileByIdsApi(ids);
        createMessage.success('导出成功');
      } else {
        const searchInfo = getSearchInfo<Record<string, unknown>>();
        await exportEnterpriseProfileByFilterApi(searchInfo ?? {});
        createMessage.success('导出成功');
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : '导出失败';
      createMessage.error(msg);
    } finally {
      setLoading(false);
    }
  }

  // 初始化
  onMounted(() => {
    columns.value = getColumns(handleToggleFavorite);
    formConfig.value = getFormConfig();
  });
</script>

<style lang="less" scoped>
  .enterprise-archive-container {
    /* 无数据 / 请求中 BasicTable 不计算表体高度时，避免占位区域过矮 */
    :deep(.ant-table-body) {
      min-height: 400px;
    }

    :deep(.enterprise-name-cell) {
      .enterprise-full-name {
        line-height: 1.4;
      }

      .enterprise-sub-info {
        line-height: 1.2;
      }
    }

    :deep(.status-cell) {
      .status-dot {
        flex-shrink: 0;
      }
    }

    :deep(.executives-cell) {
      .executive-row {
        &:not(:last-child) {
          margin-bottom: 2px;
        }
      }

      .legal-person-tag {
        margin-left: 4px;
      }
    }

    :deep(.favorite-btn) {
      display: inline-flex;
      align-items: center;
      justify-content: center;

      &:hover {
        transform: scale(1.1);
      }
    }
  }
</style>
