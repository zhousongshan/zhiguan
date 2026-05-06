<template>
  <PageWrapper contentFullHeight fixedHeight :content-class="contentClass">
    <FinancialReportOverview
      v-if="overviewList.length"
      :overview-list="overviewList"
      class="shrink-0"
      @expanded-change="isOverviewExpanded = $event"
    />
    <!-- 未展开：表格占满剩余空间；展开：表格固定高度，页面可滚动 -->
    <div
      class="flex flex-col"
      :class="
        isOverviewExpanded && overviewList.length
          ? 'shrink-0 h-[calc(100%-180px)]'
          : 'flex-1 min-h-0'
      "
    >
      <BasicTable
        :columns="columns"
        :form-config="formConfig"
        @register="registerTable"
        @row-click="handleRowClick"
      >
        <template #toolbar>
          <a-button type="primary" @click="handleUpload">
            <template #icon><PlusOutlined /></template>
            上传
          </a-button>
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'favorite'">
            <span class="cursor-pointer" @click.stop="handleToggleFavorite(record)">
              <StarFilled v-if="record.isFavorite" style="color: #f7e545; font-size: 20px" />
              <StarOutlined v-else style="color: #d9d9d9; font-size: 20px" />
            </span>
          </template>
        </template>
      </BasicTable>
    </div>

    <UploadModal @register="registerUploadModal" @upload-start="handleUploadStart" />
    <TemplateLibraryModal @register="registerTemplateModal" @select="handleTemplateSelect" />
  </PageWrapper>
</template>

<script lang="ts" setup>
  import { PlusOutlined, StarFilled, StarOutlined } from '@ant-design/icons-vue';
  import dayjs from 'dayjs';
  import { computed, nextTick, onActivated, onMounted, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';

  import {
    getFinancialDataListApi,
    getFinancialReportOverviewApi,
    setFavoriteApi,
  } from '@/api/asset-management-database/financial-database';
  import type { FinancialReportOverviewByYear } from '@/api/asset-management-database/financial-database/model';
  import { PageWrapper } from '@/components/Page';
  import { BasicTable, useTable, FormProps, BasicColumn } from '@/components/Table';
  import { useModal } from '@/components/Modal';
  import { useMessage } from '@/hooks/web/useMessage';
  import { TemplateLibraryModal } from '@/components/TemplateLibrary';
  import type { TemplateItem } from '@/api/template-library/model';

  import FinancialReportOverview from './components/FinancialReportOverview.vue';
  import UploadModal from './components/UploadModal.vue';
  import { getColumns, getFormConfig } from './data';

  // 页面缓存，name需要和 router 配置一致，否则无法缓存
  defineOptions({
    name: 'AssetManagementDatabaseFinancialDatabase',
  });

  const route = useRoute();
  const router = useRouter();
  const { createMessage } = useMessage();
  /** 表格行主键字段 */
  const rowKey = 'id';
  /** 表格列配置 */
  const columns = ref<BasicColumn[]>([]);
  /** 搜索表单配置 */
  const formConfig = ref<FormProps>({});
  /** 财务报表概览数据（按年份分组），供顶部概览组件展示 */
  const overviewList = ref<FinancialReportOverviewByYear[]>([]);
  /** 概览区是否展开（>5 张卡片时），用于控制页面滚动条：仅展开时出现 */
  const isOverviewExpanded = ref(false);
  /** 上传弹窗 */
  const [registerUploadModal, { openModal: openUploadModal }] = useModal();
  /** 模板库弹窗 */
  const [registerTemplateModal, { openModal: openTemplateModal }] = useModal();

  /** 内容区 class：未展开 overflow-hidden 无滚动条，展开 overflow-y-auto 可滚动 */
  const contentClass = computed(
    () =>
      `flex flex-col ${isOverviewExpanded.value ? 'overflow-y-auto overflow-x-hidden' : 'overflow-hidden'}`,
  );

  /** 将搜索表单参数转为概览接口参数（时间范围、剔除分页字段） */
  function buildOverviewParams(info: Recordable): Recordable {
    const params: Recordable = { ...info };
    if (params.rangeTime && params.rangeTime.length > 0) {
      params.createStartTime = dayjs(params.rangeTime[0]).format('YYYY-MM-DD 00:00:00');
      params.createEndTime = dayjs(params.rangeTime[1]).format('YYYY-MM-DD 23:59:59');
      delete params.rangeTime;
    }
    params.page = params.current ?? 1;
    delete params.current;
    delete params.size;
    return params;
  }

  /** 拉取财务报表概览数据，搜索时传入表单参数以联动筛选 */
  async function fetchOverview(info?: Recordable) {
    const params = info ? buildOverviewParams(info) : undefined;

    try {
      const list = await getFinancialReportOverviewApi(params);
      overviewList.value = list ?? [];
    } catch {
      overviewList.value = [];
    }
  }

  /** 财务报表列表表格：支持搜索、分页、收藏、行点击跳转详情 */
  const [registerTable, { updateTableDataRecord }] = useTable({
    rowKey,
    api: getFinancialDataListApi,
    showIndexColumn: false,
    useSearchForm: true,
    bordered: true,
    canResize: true,
    isCanResizeParent: true,
    beforeFetch(params) {
      console.log('查询参数',params)
      if (params.rangeTime && params.rangeTime.length > 0) {
        params.createStartTime = dayjs(params.rangeTime[0]).format('YYYY-MM-DD 00:00:00');
        params.createEndTime = dayjs(params.rangeTime[1]).format('YYYY-MM-DD 23:59:59');
        delete params.rangeTime;
      }
      return params;
    },
    handleSearchInfoFn(info: Recordable) {
      fetchOverview(info);
      return info;
    },
  });

  onMounted(async () => {
    columns.value = getColumns();
    formConfig.value = getFormConfig();
    await fetchOverview();
    openUploadIfQuery();
  });

  onActivated(() => {
    openUploadIfQuery();
  });

  /** 切换收藏/取消收藏，更新本地表格数据并提示 */
  async function handleToggleFavorite(record: Recordable) {
    const nextFavorite = !record.isFavorite;
    try {
      await setFavoriteApi({ id: record[rowKey], isFavorite: nextFavorite });
      updateTableDataRecord(record[rowKey], { ...record, isFavorite: nextFavorite });
      createMessage.success(nextFavorite ? '已收藏' : '已取消收藏');
    } catch {
      createMessage.error('操作失败');
    }
  }

  /** 打开模板库弹窗 */
  function handleUpload() {
    openTemplateModal(true);
  }

  /** 选择模板：财报上传模板打开上传弹窗，其他模板跳转对应路由 */
  function handleTemplateSelect(template: TemplateItem) {
    if (template.routeName === '__upload_financial_report__') {
      openUploadModal(true);
    } else if (template.routeName) {
      router.push({ name: template.routeName });
    } else {
      createMessage.warning('该模板暂不支持操作');
    }
  }

  /** 任务详情「执行」跳转时带 openUpload=1 时打开上传弹窗。
   * 注意：不要用 router.replace 立刻去掉 query。布局里 Page 对 RouterView 使用了 :key="route.fullPath"，
   * 去掉 query 会改变 fullPath，整页会卸载重挂，弹窗刚打开就被销毁。
   */
  function openUploadIfQuery() {
    const raw = route.query.openUpload;
    const v = Array.isArray(raw) ? raw[0] : raw;
    if (v !== '1') return;
    nextTick(() => {
      openUploadModal(true);
    });
  }

  /** 上传接口响应后仅提示，不轮询进度 */
  function handleUploadStart(payload: {
    taskId?: string;
    enterprise_id: string;
    fileName: string;
    fileType: string;
    fileUrl: string;
    uploadedUrl?: string;
  }) {
    if (payload.taskId) {
      createMessage.success('文件已提交，正在上传处理中，请稍后刷新查看结果');
    } else {
      createMessage.warning('上传已发起，请稍后刷新查看结果');
    }
  }

  /** 表格行点击：跳转至财务报表详情页 */
  function handleRowClick(record: Recordable) {
    router.push({
      name: 'AssetManagementDatabaseFinancialDatabaseDetail',
      params: { id: record[rowKey] },
    });
  }
</script>
