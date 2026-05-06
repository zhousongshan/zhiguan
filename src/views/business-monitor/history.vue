<template>
  <div class="business-monitor-history-page">
    <div class="bm-history-spin-root">
      <ASpin :spinning="loading" tip="加载中...">
        <div class="bm-history-spin-body">
          <div class="bm-history-header">
            <div class="mb-4">
              <PageBackBreadcrumb
                root-label="集团经营监测"
                :root-to="{ name: 'BusinessMonitorList' }"
                :segments="[{ label: '历史经营详情' }]"
              />
            </div>

            <div class="mb-4 flex items-center justify-between gap-4">
              <h1
                class="m-0 min-w-0 flex-1 truncate text-[22px] font-bold leading-tight text-[#262626]"
                :title="displayCompanyName"
              >
                {{ displayCompanyName }}
              </h1>
              <button
                type="button"
                class="flex shrink-0 items-center gap-1 border-0 bg-transparent p-0 text-xs text-[#595959] hover:text-blue-500"
                @click="handleExportPlaceholder"
              >
                <BarChartOutlined class="text-sm" />
                <span>导出</span>
              </button>
            </div>

            <!-- 单行不换行；统一行高 vertical 居中，避免 items-end + 不同 pb 导致「不在一条线」 -->
            <div
              class="flex w-full flex-nowrap items-center justify-between gap-4 text-sm text-[#595959] sm:gap-6"
            >
              <div class="flex min-h-10 min-w-0 flex-1 items-center gap-8 sm:gap-10">
                <button
                  type="button"
                  :class="[
                    'inline-flex h-10 shrink-0 items-center border-0 border-b-2 border-transparent bg-transparent p-0',
                    mainView === 'fundamentals'
                      ? 'font-medium text-[#2563eb] [border-bottom-color:#2563eb]'
                      : 'text-[#595959] hover:text-gray-800',
                  ]"
                  @click="handleFundamentalsTabClick"
                >
                  经营基本面
                </button>
                <Dropdown
                  :trigger="['click']"
                  placement="bottomLeft"
                  overlay-class-name="bm-statements-dropdown"
                >
                  <button
                    type="button"
                    :title="statementsTriggerLabel"
                    :class="[
                      'inline-flex h-10 min-w-0 max-w-[min(100%,280px)] cursor-pointer items-center gap-1 border-0 border-b-2 border-transparent bg-transparent p-0',
                      isStatementsMainView
                        ? 'font-medium text-[#2563eb] [border-bottom-color:#2563eb]'
                        : 'text-[#595959] hover:text-gray-800',
                    ]"
                  >
                    <span class="min-w-0 truncate text-left">{{ statementsTriggerLabel }}</span>
                    <DownOutlined class="shrink-0 text-[10px] leading-none" />
                  </button>
                  <template #overlay>
                    <Menu @click="handleStatementsMenuClick">
                      <Menu.Item key="main">主要指标</Menu.Item>
                      <Menu.Item key="balance">资产负债表</Menu.Item>
                      <Menu.Item key="income">利润表</Menu.Item>
                      <Menu.Item key="cashflow">现金流量表</Menu.Item>
                    </Menu>
                  </template>
                </Dropdown>
              </div>
              <button
                type="button"
                class="inline-flex h-10 shrink-0 items-center border-0 bg-transparent p-0 text-sm text-[#1890ff] hover:opacity-80"
                @click="goLatestDetail"
              >
                最新经营情况
                <DoubleRightOutlined class="ml-1 text-[10px] leading-none" />
              </button>
            </div>
          </div>

          <div v-if="mainView === 'fundamentals'" class="bm-history-scroll">
            <div class="bm-history-chart-wrap">
              <div class="bm-history-chart-card">
                <HistoryOperationChart
                  v-if="chartPayload && chartPayload.months.length"
                  :payload="chartPayload"
                />
                <div
                  v-else-if="!loading"
                  class="flex min-h-[220px] items-center justify-center text-sm text-gray-400"
                >
                  {{ emptyHint }}
                </div>
              </div>
            </div>

            <div class="bm-history-table-wrap">
              <div class="bm-history-table-card">
                <div class="bm-history-table-card-head text-sm font-medium text-[#262626]">
                  经营监测历史
                </div>
                <div class="bm-history-table-inner">
                  <BasicTable
                    class="bm-history-operation-table"
                    :columns="operationTableColumns"
                    :locale="{ emptyText: '暂无经营监测历史数据' }"
                    @register="registerOperationTable"
                    @row-click="handleOperationTableRowClick"
                    @fetch-error="handleOperationTableFetchError"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 三表主要指标 →「主要指标」：倒置折叠财务指标表（接口 + mock） -->
          <div v-else-if="mainView === 'main'" class="bm-history-scroll bm-history-scroll--statements">
            <div class="bm-history-statements-placeholder-wrap">
              <div class="bm-history-statements-placeholder-card bm-history-statements-main-card">
                <InvertedFoldableIndicatorTable :monitor-id="monitorId" />
              </div>
            </div>
          </div>

          <div v-else-if="mainView === 'balance'" class="bm-history-scroll bm-history-scroll--statements">
            <div class="bm-history-statements-placeholder-wrap">
              <div class="bm-history-statements-placeholder-card bm-history-statements-main-card">
                <InvertedFoldableBalanceSheetTable :monitor-id="monitorId" />
              </div>
            </div>
          </div>

          <div v-else-if="mainView === 'income'" class="bm-history-scroll bm-history-scroll--statements">
            <div class="bm-history-statements-placeholder-wrap">
              <div class="bm-history-statements-placeholder-card bm-history-statements-main-card">
                <InvertedFoldableProfitStatementTable :monitor-id="monitorId" />
              </div>
            </div>
          </div>

          <div v-else-if="mainView === 'cashflow'" class="bm-history-scroll bm-history-scroll--statements">
            <div class="bm-history-statements-placeholder-wrap">
              <div class="bm-history-statements-placeholder-card bm-history-statements-main-card">
                <InvertedFoldableCashFlowTable :monitor-id="monitorId" />
              </div>
            </div>
          </div>
        </div>
      </ASpin>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, reactive, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { Dropdown, Menu, Spin as ASpin } from 'ant-design-vue';
  import type { MenuProps } from 'ant-design-vue';
  import { BarChartOutlined, DoubleRightOutlined, DownOutlined } from '@ant-design/icons-vue';
  import {
    getBusinessMonitorHistoryOperationChartApi,
    getHistoryOperationTableApi,
    getMonthOptionsApi,
  } from '@/api/business-monitor';
  import type {
    BusinessMonitorHistoryOperationChart,
    HistoryOperationTableRow,
  } from '@/api/business-monitor/model';
  import { useMessage } from '@/hooks/web/useMessage';
  import { PageBackBreadcrumb } from '@/components/Page';
  import { BasicTable, useTable } from '@/components/Table';
  import HistoryOperationChart from './components/HistoryOperationChart.vue';
  /** 历史详情 · 主要指标：转置时间列可折叠（年→季→月） */
  import InvertedFoldableIndicatorTable from './components/InvertedFoldableIndicatorTable.vue';
  /** 历史详情 · 资产负债表：通用倒置折叠表 + mock */
  import InvertedFoldableBalanceSheetTable from './components/InvertedFoldableBalanceSheetTable.vue';
  /** 历史详情 · 利润表：通用倒置折叠表 + mock */
  import InvertedFoldableCashFlowTable from './components/InvertedFoldableCashFlowTable.vue';
  import InvertedFoldableProfitStatementTable from './components/InvertedFoldableProfitStatementTable.vue';
  import { monthToRoutePeriod } from './historyOperationTableMock';
  import {
    createHistoryOperationTableColumns,
    type HistoryOperationHeaderChecks,
  } from './historyOperationTableColumns';

  defineOptions({ name: 'BusinessMonitorHistory' });

  type HistoryMainView = 'fundamentals' | 'main' | 'balance' | 'income' | 'cashflow';

  const STATEMENTS_VIEW_KEYS = ['main', 'balance', 'income', 'cashflow'] as const;
  type StatementsViewKey = (typeof STATEMENTS_VIEW_KEYS)[number];

  function isStatementsViewKey(key: string): key is StatementsViewKey {
    return (STATEMENTS_VIEW_KEYS as readonly string[]).includes(key);
  }

  const STATEMENTS_VIEW_LABELS: Record<StatementsViewKey, string> = {
    main: '主要指标',
    balance: '资产负债表',
    income: '利润表',
    cashflow: '现金流量表',
  };

  const route = useRoute();
  const router = useRouter();
  const { createMessage } = useMessage();

  const mainView = ref<HistoryMainView>('fundamentals');

  const isStatementsMainView = computed(() => mainView.value !== 'fundamentals');

  const statementsTriggerLabel = computed(() => {
    const v = mainView.value;
    // 「主要指标」与父级名称重复，不追加后缀
    if (v === 'fundamentals' || v === 'main') {
      return '三表主要指标';
    }
    return `三表主要指标 - ${STATEMENTS_VIEW_LABELS[v]}`;
  });

  const loading = ref(true);
  const chartPayload = ref<BusinessMonitorHistoryOperationChart | null>(null);
  const emptyHint = ref('暂无图表数据');

  const monitorId = computed(() => String(route.params.id ?? ''));

  const displayCompanyName = computed(() => chartPayload.value?.companyName || '-');

  const operationHeaderChecks = reactive<HistoryOperationHeaderChecks>({
    revenue: true,
    netProfit: true,
    nrNetProfit: true,
    roe: true,
  });

  const operationTableColumns = computed(() =>
    createHistoryOperationTableColumns(
      {
        revenue: operationHeaderChecks.revenue,
        netProfit: operationHeaderChecks.netProfit,
        nrNetProfit: operationHeaderChecks.nrNetProfit,
        roe: operationHeaderChecks.roe,
      },
      (patch) => {
        Object.assign(operationHeaderChecks, patch);
      },
    ),
  );

  async function fetchHistoryOperationTablePage(params: Record<string, unknown>) {
    const id = monitorId.value;
    if (!id) {
      return { items: [] as HistoryOperationTableRow[], total: 0 };
    }
    return getHistoryOperationTableApi({
      id,
      current: Number(params.current) || 1,
      size: Number(params.size) || 10,
    });
  }

  const [registerOperationTable, { reload: reloadOperationTable }] = useTable({
    rowKey: 'month',
    api: fetchHistoryOperationTablePage,
    pagination: {
      pageSize: 10,
      showSizeChanger: false,
      showQuickJumper: true,
      showTotal: (total: number) => `共 ${total} 条数据`,
    },
    useSearchForm: false,
    showTableSetting: false,
    bordered: true,
    striped: false,
    canResize: false,
    clickToRowSelect: false,
    showIndexColumn: false,
    size: 'small',
    scroll: { x: 2200 },
    immediate: true,
  });

  function handleOperationTableFetchError() {
    createMessage.error('经营监测历史列表加载失败');
  }

  function handleOperationTableRowClick(record: HistoryOperationTableRow) {
    const id = monitorId.value;
    if (!id || !record?.month) return;
    router.push({
      name: 'BusinessMonitorHistoryDetail',
      params: { id, period: monthToRoutePeriod(record.month) },
    });
  }

  async function loadChart() {
    const id = monitorId.value;
    if (!id) {
      loading.value = false;
      chartPayload.value = null;
      emptyHint.value = '缺少企业监测 id';
      return;
    }
    loading.value = true;
    try {
      const data = await getBusinessMonitorHistoryOperationChartApi({ id });
      const ok =
        data &&
        Array.isArray(data.months) &&
        data.months.length > 0 &&
        Array.isArray(data.revenue) &&
        Array.isArray(data.netProfit);
      if (!ok) {
        chartPayload.value = null;
        emptyHint.value = '暂无图表数据';
        return;
      }
      chartPayload.value = data;
    } catch {
      chartPayload.value = null;
      emptyHint.value = '加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  }

  async function goLatestDetail() {
    const id = monitorId.value;
    if (!id) return;
    try {
      const options = await getMonthOptionsApi({ id });
      const period = options[0]?.value;
      if (!period) {
        createMessage.warning('暂无可用月份');
        return;
      }
      router.push({
        name: 'BusinessMonitorHistoryDetail',
        params: { id, period },
      });
    } catch {
      createMessage.error('加载失败，请稍后重试');
    }
  }

  function handleExportPlaceholder() {
    createMessage.info('需求正在确认中');
  }

  function handleFundamentalsTabClick() {
    mainView.value = 'fundamentals';
  }

  const handleStatementsMenuClick: MenuProps['onClick'] = ({ key }) => {
    const k = String(key);
    if (isStatementsViewKey(k)) {
      mainView.value = k;
    }
  };

  watch(
    () => route.params.id,
    (newId, oldId) => {
      void loadChart();
      // 首次由 useTable immediate 拉表；仅在企业 id 变化时再次 reload，避免重复请求
      if (oldId !== undefined && String(oldId) !== String(newId)) {
        void reloadOperationTable();
      }
    },
    { immediate: true },
  );
</script>

<style lang="less" scoped>
  /* 与 enterprise-rating/history 一致：顶栏固定，仅下方图表区域滚动 */
  .business-monitor-history-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    background: #f0f2f5;
  }

  .bm-history-spin-root {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;

    :deep(.ant-spin-nested-loading) {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
    }

    :deep(.ant-spin-container) {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 200px;
    }
  }

  .bm-history-spin-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  .bm-history-header {
    flex-shrink: 0;
    border-bottom: 1px solid #f3f4f6;
    background: #fff;
    padding: 16px 24px 0;
  }

  .bm-history-scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  /**
   * 三表 Tab：在顶栏 + bm-history-header 之下，让白卡片与表体区域吃满剩余视口高度，
   * 加载态（bm-inv-loading-centered）才能纵向铺满而非固定 320px。
   */
  .bm-history-scroll--statements {
    display: flex;
    flex-direction: column;

    .bm-history-statements-placeholder-wrap {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      margin: 20px;
    }

    .bm-history-statements-placeholder-card {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
    }

    .bm-history-statements-main-card {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      align-items: stretch;
      justify-content: flex-start;
    }
  }

  .bm-history-statements-placeholder-wrap {
    margin: 20px;
  }

  .bm-history-statements-placeholder-card {
    display: flex;
    min-height: 360px;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    background: #fff;
    padding: 32px;
    font-size: 16px;
    font-weight: 500;
    color: #262626;
    box-shadow: 0 1px 2px 0 rgb(0 0 0 / 5%);
  }

  /* 主要指标卡片：内嵌宽表，取消居中占位，改为上左贴边留白 */
  .bm-history-statements-main-card {
    display: block;
    align-items: stretch;
    justify-content: flex-start;
    padding: 16px 16px 20px;
  }

  .bm-history-chart-wrap {
    margin: 20px;
  }

  .bm-history-chart-card {
    position: relative;
    min-height: 360px;
    border-radius: 6px;
    background: #fff;
    padding: 24px;
    box-shadow: 0 1px 2px 0 rgb(0 0 0 / 5%);
  }

  .bm-history-table-wrap {
    margin: 0 20px 20px;
  }

  .bm-history-table-card {
    border-radius: 6px;
    background: #fff;
    box-shadow: 0 1px 2px 0 rgb(0 0 0 / 5%);
    overflow: hidden;
  }

  .bm-history-table-card-head {
    border-bottom: 1px solid #f3f4f6;
    padding: 16px 24px 12px;
  }

  .bm-history-table-inner {
    padding: 0 16px 16px;
  }

  .bm-history-operation-table {
    :deep(.ant-table-tbody > tr) {
      cursor: pointer;
    }

    :deep(.ant-table-tbody > tr:hover > td) {
      background: #e8f8e0 !important;
    }
  }
</style>

<style lang="less">
  /* 下拉挂载在 body，需非 scoped */
  .bm-statements-dropdown {
    .ant-dropdown-menu {
      min-width: 160px;
      padding: 4px 0;
      border: 1px solid #f0f0f0;
      border-radius: 6px;
      background: #fff;
      box-shadow:
        0 6px 16px 0 rgb(0 0 0 / 8%),
        0 3px 6px -4px rgb(0 0 0 / 12%),
        0 9px 28px 8px rgb(0 0 0 / 5%);
    }

    .ant-dropdown-menu-item {
      margin: 0;
      padding: 10px 16px;
      line-height: 1.5;
      color: #262626;
    }

    .ant-dropdown-menu-item:hover {
      background: #f5f5f5;
    }
  }
</style>
