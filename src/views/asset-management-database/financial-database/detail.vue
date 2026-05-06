<template>
  <div class="w-full">
    <div class="p-3 px-6 bg-white sticky top-0 z-10">
      <!-- 面包屑：详情态 或 数据校验态 -->
      <div
        class="flex items-center text-[#595959] text-sm cursor-pointer"
        @click="isValidationState ? handleBackToDetailState() : handleBack()"
      >
        <ArrowLeftOutlined class="mr-2 text-sm" />
        <span
          >财务数据库 /
          {{ isValidationState ? '数据校验' : detailData?.enterpriseName || '详情' }}</span
        >
      </div>

      <!-- 标题行：左侧公司名+季度，右侧按钮与附加信息 -->
      <div class="flex justify-between pt-4">
        <div>
          <div class="text-2xl font-bold">{{ detailData?.enterpriseName }}</div>
          <div v-if="isValidationState && selectedBalanceRow" class="text-xl font-bold mt-2">
            {{ formatReportPeriod(selectedBalanceRow.reportPeriod) }}
          </div>
        </div>

        <div v-if="isValidationState" class="h-full flex flex-col justify-between items-end">
          <div class="flex items-center gap-2">
            <a-button type="primary" @click="handleValidateAll">校验全表</a-button>
            <a-button @click="handleEdit" v-if="!isEditing && isValidationState">编辑</a-button>
            <a-button @click="handleSave" v-if="isEditing && isValidationState">确认修改</a-button>
            <a-button @click="handleCancelEdit" v-if="isEditing && isValidationState"
              >取消编辑</a-button
            >
            <a-button @click="handleReUpload" v-if="isEditing && isValidationState"
              >重新上传</a-button
            >
          </div>
          <div class="text-[#8c8c8c] text-xs mt-4 flex items-center justify-end gap-4">
            <Tooltip placement="bottom">
              <template #title>
                <div class="max-w-[320px] p-0 text-xs leading-normal text-white">
                  <div class="mb-2">
                    {{ reportDetail?.lastEditSummary
                    }}{{ reportDetail?.lastEditSummary ? ' [AI生成]' : '' }}
                  </div>
                  <div class="h-px bg-[#f0f0f0] my-2"></div>
                  <div class="text-xs">
                    {{ reportDetail?.lastEditPerson }} 更新于
                    {{ formatDateTimeForTooltip(reportDetail?.lastEditTime) }}
                  </div>
                </div>
              </template>
              <span class="cursor-pointer transition-colors duration-200 hover:text-[#1890ff]">
                {{ reportDetail?.lastEditVersion }} ·
                {{ formatRelativeTime(reportDetail?.lastEditTime) }}
              </span>
            </Tooltip>
            <span
              class="flex items-center gap-1 text-[#8c8c8c] text-xs cursor-pointer transition-colors duration-200 hover:text-[#1890ff]"
              @click="openEditHistoryModal"
            >
              <ClockCircleOutlined />
              更新 {{ reportDetail?.editCount }}次
            </span>
          </div>
        </div>
        <div class="flex items-center gap-2" v-else>
          <a-button @click="handleUploadFromDetail"> 财报上传 </a-button>
        </div>
      </div>
    </div>

    <div class="flex gap-4 p-4 pb-0 w-full h-[calc(100vh-200px)] overflow-hidden items-stretch">
      <div class="flex-1 flex flex-col min-h-0 min-w-0 bg-white p-4 overflow-hidden">
        <Tabs v-model:activeKey="activeTabKey" @change="handleTabChange" class="shrink-0">
          <template #rightExtra v-if="isValidationState">
            <a-button>单位：元</a-button>
          </template>
          <TabPane v-for="item in tabPaneConfig" :key="item.key" :tab="item.tab" />
        </Tabs>
        <div class="flex-1 min-h-0 overflow-hidden" v-show="!isValidationState">
          <BasicTable
            :columns="currentTableColumns"
            :isCanResizeParent="true"
            @register="registerBalanceSheetTable"
            @row-click="onBalanceSheetRowClick"
          />
        </div>
        <div class="flex-1 min-h-0 overflow-hidden" v-show="isValidationState">
          <BasicTable
            :columns="validationColumns"
            :isCanResizeParent="true"
            @register="registerValidationTable"
          />
        </div>
      </div>
      <div
        v-if="detailData && (selectedBalanceRow || isValidationFromUpload)"
        class="w-[600px] flex-shrink-0 flex flex-col min-h-0 bg-[#e8e8e8] overflow-hidden self-stretch"
      >
        <!-- 文件预览组件：支持 PDF / Excel / 图片 -->
        <FilePreview
          v-if="previewFileType === 'image' || previewFileType === 'excel'"
          :file-path="previewFilePath"
          :file-name="previewFileName"
          :file-type="previewFileType"
          :loading="loading"
        />
        <PdfPreview
          v-else
          :file-path="previewFilePath"
          :file-name="`财务报表_${formatReportPeriod(selectedBalanceRow?.reportPeriod) || '预览'}.pdf`"
          :loading="loading"
        />
      </div>
    </div>

    <EditHistoryModal @register="registerEditHistoryModal" />

    <UploadModal @register="registerUploadModal" @upload-start="handleUploadStartFromDetail" />

    <Loading :loading="loading" />
  </div>
</template>

<script lang="ts" setup>
  import { Tabs, TabPane, Tooltip } from 'ant-design-vue';
  import { ArrowLeftOutlined, ClockCircleOutlined } from '@ant-design/icons-vue';
  import { ref, onMounted, h, computed } from 'vue';
  import { useRoute, useRouter } from 'vue-router';

  import {
    getFinancialDataDetailApi,
    getBalanceSheetListApi,
    getIncomeStatementListApi,
    getCashFlowStatementListApi,
    getBalanceSheetReportDetailApi,
    getIncomeStatementReportDetailApi,
    getCashFlowStatementReportDetailApi,
    getEnterpriseFinancialStatementFilesApi,
    updateFinancialReportListApi,
    getEnterpriseBalanceApi,
    getEnterpriseProfitLossApi,
    getEnterpriseCashflowApi,
    validateFinancialDataApi,
  } from '@/api/asset-management-database/financial-database';
  import type {
    FinancialDataItem,
    BalanceSheetItem,
    BalanceSheetReportDetail,
    FinancialReportListItem,
    EnterpriseBalanceData,
    EnterpriseProfitLossData,
    EnterpriseCashflowData,
  } from '@/api/asset-management-database/financial-database/model';
  import { BasicTable, useTable, BasicColumn } from '@/components/Table';
  import { Loading } from '@/components/Loading';
  import { useModal } from '@/components/Modal';
  import { useMessage } from '@/hooks/web/useMessage';
  import PdfPreview from '@/components/PdfPreview/index.vue';

  import EditHistoryModal from './components/EditHistoryModal.vue';
  import UploadModal from './components/UploadModal.vue';
  import FilePreview from './components/FilePreview.vue';
  import {
    uploadedFileType,
    uploadedFileName,
  } from './uploadFileStore';
  import {
    getBalanceSheetColumns,
    getBalanceSheetFinancialReportListColumns,
    getIncomeStatementColumns,
    getCashFlowStatementColumns,
    getProfitLossValidationColumns,
    getCashflowValidationColumns,
    transformBalanceDataToRows,
    transformProfitLossDataToRows,
    transformCashflowDataToRows,
  } from './data';

  defineOptions({
    name: 'AssetManagementDatabaseFinancialDatabaseDetail',
  });

  const route = useRoute();
  const router = useRouter();
  const routeEnterpriseId = computed(() => (route.params.id as string) || '');

  /** 加载状态 */
  const loading = ref(false);
  /** 详情数据 */
  const detailData = ref<FinancialDataItem | null>(null);
  /** 校验表格列（根据 Tab 动态切换） */
  const validationColumns = ref<BasicColumn[]>([]);
  /** 是否处于编辑状态 */
  const isEditing = ref(false);
  /** 是否处于数据校验状态 */
  const isValidationState = ref(false);
  /** 是否从上传流程进入校验（带 ?validation=1 参数） */
  const isValidationFromUpload = ref(false);
  /** 当前选中的报告行 */
  const selectedBalanceRow = ref<BalanceSheetItem | Recordable | null>(null);
  /** 当前选中报告对应的详情 */
  const reportDetail = ref<BalanceSheetReportDetail | null>(null);
  /** 当前激活的 Tab */
  const activeTabKey = ref<string>('balance');
  /** 当前表格列配置（根据 Tab 切换更新） */
  const currentTableColumns = ref<BasicColumn[]>([]);
  /** 三表原始 API 数据 */
  const balanceData = ref<EnterpriseBalanceData | null>(null);
  const profitLossData = ref<EnterpriseProfitLossData | null>(null);
  const cashflowData = ref<EnterpriseCashflowData | null>(null);
  /** 当前校验用的企业 ID */
  const currentEnterpriseId = ref('');
  /** 接口返回的预览文件地址 */
  const previewServerFilePath = ref('');

  /** 文件预览路径 */
  const previewFilePath = computed(() => {
    // 从上传流程进入时，优先使用存储的上传文件 URL
    // if (isValidationFromUpload.value && uploadedFileUrl.value) {
    //   return uploadedFileUrl.value;
    // }
    return previewServerFilePath.value || reportDetail.value?.filePath || '';
  });
  /** 文件预览名称 */
  const previewFileName = computed(() => {
    if (isValidationFromUpload.value && uploadedFileName.value) {
      return uploadedFileName.value;
    }
    return `财务报表_${formatReportPeriod((selectedBalanceRow.value as any)?.reportPeriod) || '预览'}`;
  });
  /** 文件预览类型 */
  const previewFileType = computed(() => {
    // 从上传流程进入时，优先使用存储的文件类型
    if (isValidationFromUpload.value && uploadedFileType.value) {
      return uploadedFileType.value === 'excel' ? 'excel' : detectFileType(uploadedFileName.value);
    }
    const path = (previewServerFilePath.value || '').toLowerCase();
    return detectFileType(path);
  });

  /** 根据文件名/路径检测文件类型 */
  function detectFileType(nameOrPath: string): string {
    const s = (nameOrPath || '').toLowerCase();
    if (s.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/)) return 'image';
    if (s.match(/\.(xlsx?|csv)$/)) return 'excel';
    return 'pdf';
  }

  /** Tab 配置 */
  const tabPaneConfig = [
    { key: 'balance', tab: '资产负债表' },
    { key: 'income', tab: '利润表' },
    { key: 'cashflow', tab: '现金流量表' },
  ];

  const { createInfoModal, createMessage } = useMessage();
  const [registerEditHistoryModal, { openModal: openEditHistoryModalFn }] = useModal();
  const [registerUploadModal, { openModal: openUploadModal }] = useModal();

  const [
    registerBalanceSheetTable,
    { reload: reloadMainTable, setProps: setMainTableProps, setTableData: setMainTableData },
  ] =
    useTable({
      rowKey: 'id',
      showIndexColumn: false,
      useSearchForm: false,
      bordered: true,
      pagination: false,
      searchInfo: {
        id: route.params.id as string,
      },
    });

  const [
    registerValidationTable,
    {
      setTableData: setValidationTableData,
      getDataSource: getValidationTableData,
      setLoading: setValidationTableLoading,
    },
  ] = useTable({
    rowKey: 'rowIndex',
    showIndexColumn: false,
    useSearchForm: false,
    bordered: true,
    pagination: false,
  });

  /** 根据 Tab key 获取对应的表格列配置（详情列表态） */
  function getColumnsByTabKey(key: string): BasicColumn[] {
    switch (key) {
      case 'income':
        setMainTableProps({ api: getIncomeStatementListApi });
        return getIncomeStatementColumns();
      case 'cashflow':
        setMainTableProps({ api: getCashFlowStatementListApi });
        return getCashFlowStatementColumns();
      default:
        setMainTableProps({ api: getBalanceSheetListApi });
        return getBalanceSheetColumns();
    }
  }

  /** 根据 Tab key 获取校验态列配置 */
  function getValidationColumnsByTabKey(key: string): BasicColumn[] {
    switch (key) {
      case 'income':
        return getProfitLossValidationColumns();
      case 'cashflow':
        return getCashflowValidationColumns();
      default:
        return getBalanceSheetFinancialReportListColumns();
    }
  }

  /** 加载校验态下当前 Tab 对应的数据 */
  function loadValidationDataForTab(key: string) {
    switch (key) {
      case 'income':
        if (profitLossData.value) {
          setValidationTableData(transformProfitLossDataToRows(profitLossData.value) as any[]);
        }
        break;
      case 'cashflow':
        if (cashflowData.value) {
          setValidationTableData(transformCashflowDataToRows(cashflowData.value) as any[]);
        }
        break;
      default:
        if (balanceData.value) {
          setValidationTableData(transformBalanceDataToRows(balanceData.value) as any[]);
        }
        break;
    }
  }

  onMounted(async () => {
    currentTableColumns.value = getColumnsByTabKey(activeTabKey.value);
    await loadDetail();

    // 从上传进度页跳转来，自动进入校验态
    if (route.query.validation === '1') {
      isValidationFromUpload.value = true;
      currentEnterpriseId.value = (route.query.enterprise_id as string) || '';
      await enterValidationStateFromUpload();
    }
  });

  /** 从上传流程自动进入校验态 */
  async function enterValidationStateFromUpload() {
    isValidationState.value = true;
    validationColumns.value = getValidationColumnsByTabKey(activeTabKey.value);
    await loadThreeTableData();
  }

  /** 加载三表数据 */
  async function loadThreeTableData() {
    const enterpriseId = currentEnterpriseId.value || routeEnterpriseId.value;
    if (!enterpriseId) return;
    setValidationTableLoading(true);
    try {
      const [balance, profitLoss, cashflow] = await Promise.all([
        getEnterpriseBalanceApi({ enterprise_id: enterpriseId }),
        getEnterpriseProfitLossApi({ enterprise_id: enterpriseId }),
        getEnterpriseCashflowApi({ enterprise_id: enterpriseId }),
      ]);
      balanceData.value = balance;
      profitLossData.value = profitLoss;
      cashflowData.value = cashflow;
      loadValidationDataForTab(activeTabKey.value);
    } finally {
      setValidationTableLoading(false);
    }
  }

  /** Tab 切换事件 */
  function handleTabChange(activeKey: string | number) {
    if (isValidationState.value) {
      // 切换校验 Tab 先清空旧数据，避免请求返回前闪现上一个 Tab 的内容
      reportDetail.value = null;
      setValidationTableData([]);
      validationColumns.value = getValidationColumnsByTabKey(String(activeKey));
      if (isValidationFromUpload.value) {
        loadValidationDataForTab(String(activeKey));
      } else {
        loadReportDetail(selectedBalanceRow.value?.id as string);
      }
      if (isEditing.value) {
        isEditing.value = false;
      }
    } else {
      // 切换详情列表 Tab 先清空旧行数据，再重新加载目标 Tab 数据
      setMainTableData([]);
      currentTableColumns.value = getColumnsByTabKey(String(activeKey));
      reloadMainTable();
    }
  }

  /** 返回上一页 */
  function handleBack() {
    router.back();
  }

  /** 从数据校验态回退到详情页状态 */
  function handleBackToDetailState() {
    isValidationState.value = false;
    isValidationFromUpload.value = false;
    selectedBalanceRow.value = null;
    reportDetail.value = null;
    isEditing.value = false;
    balanceData.value = null;
    profitLossData.value = null;
    cashflowData.value = null;
    setValidationTableData([]);
    currentTableColumns.value = getColumnsByTabKey(activeTabKey.value);
    reloadMainTable();
  }

  /** 最后编辑时间格式化为相对时间 */
  function formatRelativeTime(lastEditTime?: string): string {
    if (!lastEditTime) return '';
    const date = new Date(lastEditTime.replace(' ', 'T'));
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    if (diffDays < 1) return '今日';
    if (diffDays < 30) return `${diffDays}日前`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths}月前`;
    const diffYears = Math.floor(diffDays / 365);
    return `${diffYears}年前`;
  }

  /** 气泡内时间格式 */
  function formatDateTimeForTooltip(lastEditTime?: string): string {
    if (!lastEditTime) return '';
    const s = lastEditTime.replace(' ', 'T').slice(0, 16);
    return s.replace('T', ' ');
  }

  /** 报告期格式化 */
  function formatReportPeriod(reportPeriod?: string): string {
    if (!reportPeriod) return '';
    const [y, m] = reportPeriod.split('-').map(Number);
    if (!y || !m) return reportPeriod;
    const quarter = m <= 3 ? 1 : m <= 6 ? 2 : m <= 9 ? 3 : 4;
    return `${y}年第${['一', '二', '三', '四'][quarter - 1]}季度`;
  }



  /** 按企业+报告期拉取财报预览文件 */
  async function loadPreviewFileByReportPeriod(reportPeriod?: string) {
    const enterpriseId = Number(routeEnterpriseId.value);
    const [yearStr, monthStr] = (reportPeriod || '').split('-');
    const reportYear = Number(yearStr);
    const reportMonth = Number(monthStr);
    if (!enterpriseId || !reportYear || !reportMonth) {
      previewServerFilePath.value = '';
      return;
    }
    try {
      const raw = await getEnterpriseFinancialStatementFilesApi({
        enterpriseId,
        reportYear,
        reportMonth,
      });
      console.log('raw', raw);
      previewServerFilePath.value = (raw as any).documentUrl;
    } catch {
      previewServerFilePath.value = '';
    }
  }

  /** 点击表格行进入数据校验态（从详情列表进入） */
  function onBalanceSheetRowClick(record: BalanceSheetItem | Recordable) {
    selectedBalanceRow.value = record;
    isValidationState.value = true;
    reportDetail.value = null;
    previewServerFilePath.value = '';
    validationColumns.value = getValidationColumnsByTabKey(activeTabKey.value);
    if (record?.id) {
      loadReportDetail(record.id as string);
    }
  }

  /** 根据当前 Tab 加载对应报告详情（从列表行点击进入时） */
  async function loadReportDetail(reportId: string) {
    if (!reportId) {
      reportDetail.value = null;
      return;
    }
    loading.value = true;
    try {
      const enterpriseId = routeEnterpriseId.value;
      let res: BalanceSheetReportDetail | null = null;
      switch (activeTabKey.value) {
        case 'income':
          res = await getIncomeStatementReportDetailApi({ reportId, enterpriseId });
          break;
        case 'cashflow':
          res = await getCashFlowStatementReportDetailApi({ reportId, enterpriseId });
          break;
        default:
          res = await getBalanceSheetReportDetailApi({ reportId, enterpriseId });
      }
      reportDetail.value = res ?? null;
      await loadPreviewFileByReportPeriod((selectedBalanceRow.value as any)?.reportPeriod);
      if (res?.financialReportList?.length) {
        setValidationTableData(res.financialReportList);
      }
    } finally {
      loading.value = false;
    }
  }

  /** 校验全表 */
  async function handleValidateAll() {
    loading.value = true;
    try {
      const params = {
        enterprise_id: currentEnterpriseId.value || routeEnterpriseId.value,
        reportYear: balanceData.value?.reportYear ?? new Date().getFullYear(),
        reportMonth: balanceData.value?.reportMonth ?? 1,
        tableType:
          activeTabKey.value === 'income'
            ? ('profitLoss' as const)
            : (activeTabKey.value as 'balance' | 'cashflow'),
      };
      const result = await validateFinancialDataApi(params);
      if (result.valid) {
        createInfoModal({
          title: '校验结果',
          content: '经校验确认数据无误',
          okText: '确定',
        });
      } else {
        const errorMessages = result.errors.map((e) => `${e.tableName}：${e.message}`);
        createInfoModal({
          title: '校验结果',
          content: () =>
            h('div', {}, [
              h('p', { style: { marginBottom: '8px' } }, '经校验发现以下问题：'),
              h(
                'ul',
                { style: { paddingLeft: '20px', listStyleType: 'disc' } },
                errorMessages.map((msg) => h('li', { style: { marginBottom: '4px' } }, msg)),
              ),
            ]),
          okText: '确定',
        });
      }
    } catch {
      createMessage.error('校验请求失败');
    } finally {
      loading.value = false;
    }
  }

  /** 编辑 */
  function handleEdit() {
    isEditing.value = true;
    const currentCols = getValidationColumnsByTabKey(activeTabKey.value);
    const editableCols = currentCols.map((col) => {
      if (col.dataIndex !== 'rowIndex' && col.dataIndex !== 'itemName') {
        return { ...col, edit: true };
      }
      return col;
    });
    validationColumns.value = editableCols as BasicColumn[];
  }

  /** 确认修改 */
  async function handleSave() {
    const raw = getValidationTableData();
    if (!raw?.length) return;
    loading.value = true;
    try {
      if (isValidationFromUpload.value) {
        /* TODO: 从上传流程的数据保存，后续对接确认提交 API */
        createMessage.success('修改已保存');
      } else {
        const reportId = selectedBalanceRow.value?.id;
        if (!reportId) return;
        const financialReportList: FinancialReportListItem[] = raw.map((item: Recordable) => ({
          rowIndex: item.rowIndex,
          itemName: item.itemName,
          periodEndAmount: item.periodEndAmount,
          beginningAmount: item.beginningAmount,
        }));
        const res = await updateFinancialReportListApi({ reportId, financialReportList });
        reportDetail.value = res;
        setValidationTableData(res?.financialReportList ?? []);
      }
      isEditing.value = false;
      validationColumns.value = getValidationColumnsByTabKey(activeTabKey.value);
    } finally {
      loading.value = false;
    }
  }

  /** 取消编辑 */
  function handleCancelEdit() {
    isEditing.value = false;
    validationColumns.value = getValidationColumnsByTabKey(activeTabKey.value);
    if (isValidationFromUpload.value) {
      loadValidationDataForTab(activeTabKey.value);
    } else {
      setValidationTableData(reportDetail.value?.financialReportList ?? []);
    }
  }

  /** 打开修改历史弹窗 */
  function openEditHistoryModal() {
    const reportId = selectedBalanceRow.value?.id;
    if (reportId) {
      openEditHistoryModalFn(true, { reportId });
    }
  }

  /** 加载详情 */
  async function loadDetail() {
    const id = route.params.id as string;
    if (!id) {
      detailData.value = null;
      return;
    }
    loading.value = true;
    try {
      const res = await getFinancialDataDetailApi({ id });
      detailData.value = res ?? null;
    } finally {
      loading.value = false;
    }
  }

  /** 详情页中的财报上传按钮 */
  function handleUploadFromDetail() {
    openUploadModal(true);
  }

  /** 校验态重新上传 */
  function handleReUpload() {
    openUploadModal(true);
  }

  /** 从详情页发起的上传完成后 */
  function handleUploadStartFromDetail(payload: {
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
</script>
