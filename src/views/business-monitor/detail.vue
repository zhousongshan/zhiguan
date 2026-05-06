<!--
  经营监测详情页面
  ================
  展示企业经营监测的详细信息，包含：
  - 上半部分：企业基本信息（PageHeader、评级、核心问题、经营亮点）
  - 下半部分：多个 panel（经营情况/基本情况/资质/资产负债/利润/能力分析/大事记）
-->
<template>
  <div class="business-monitor-detail">
    <!-- 顶部面包屑（与 enterprise-rating/history 同风格，三层） -->
    <div class="page-header border-b border-gray-200 bg-white px-6 py-3">
      <PageBackBreadcrumb
        root-label="集团经营监测"
        :root-to="{ name: 'BusinessMonitorList' }"
        :segments="detailBreadcrumbSegments"
      />
    </div>

    <div class="scroll-container">
      <!-- 企业名称行 + 操作按钮 -->
      <div class="info-header">
        <div class="company-name-row">
          <span class="company-name">{{ detailData.name }}</span>
          <div class="header-actions">
            <AButton type="primary" @click="handleExportReport">
              <template #icon><ExportOutlined /></template>
              导出报告
            </AButton>
            <ASelect
              v-model:value="selectedMonth"
              :options="monthOptions"
              style="width: 160px; margin-left: 12px"
              @change="handleMonthChange"
            />
          </div>
        </div>

        <!-- 评级信息 -->
        <div class="rating-row">
          <span class="rating-label">当前经营评级</span>
          <span class="rating-score">{{ detailData.ratingScore }}分</span>
          <ATag :color="getRatingColor(detailData.ratingLevel)">{{ detailData.ratingLevel }}</ATag>
        </div>
        <div class="rating-desc">{{ detailData.ratingDescription }}</div>

        <!-- 核心经营问题 -->
        <div class="section-title">核心经营问题</div>
        <div class="issue-list">
          <span
            v-for="(issue, index) in detailData.coreIssues || []"
            :key="index"
            class="issue-item"
          >
            <InfoCircleFilled class="issue-icon" />
            {{ issue }}
          </span>
        </div>

        <!-- 经营亮点 -->
        <div class="section-title">经营亮点</div>
        <div class="highlight-list">
          <span
            v-for="(highlight, index) in detailData.highlights || []"
            :key="index"
            class="highlight-item"
          >
            <CheckCircleFilled class="highlight-icon" />
            {{ highlight }}
          </span>
        </div>
      </div>

      <!-- 下半部分：Panel 区域 -->
      <div class="panels-section">
        <!-- 第一排：企业经营情况 + 右侧两个panel -->
        <div class="row-1">
          <div class="panel left-panel">
            <div class="panel-header">
              <span class="panel-title">企业经营情况</span>
            </div>
            <div class="panel-body">
              <BusinessOperationPanel
                :data="businessOperationData"
                @granularity-change="handleOperationGranularityChange"
              />
            </div>
          </div>
          <div class="right-panels">
            <!-- 企业基本情况 -->
            <div class="panel">
              <div class="panel-header">
                <span class="panel-title">企业基本情况</span>
              </div>
              <div class="panel-body basic-info-grid">
                <div class="info-grid-row">
                  <div class="info-grid-cell">
                    <div class="cell-label">持股比例</div>
                    <div class="cell-value">{{ detailData.shareholdingRatio }}%</div>
                  </div>
                  <div class="info-grid-cell">
                    <div class="cell-label">所属行业</div>
                    <div class="cell-value">{{ detailData.industry }}</div>
                  </div>
                </div>
                <div class="info-grid-row">
                  <div class="info-grid-cell">
                    <div class="cell-label">成立时间</div>
                    <div class="cell-value">{{ detailData.establishDate }}</div>
                  </div>
                  <div class="info-grid-cell">
                    <div class="cell-label">注册资金</div>
                    <div class="cell-value">{{ detailData.registeredCapital }}万</div>
                  </div>
                </div>
                <div class="info-grid-row">
                  <div class="info-grid-cell">
                    <div class="cell-label">企业状态</div>
                    <div class="cell-value">{{ detailData.status }}</div>
                  </div>
                  <div class="info-grid-cell">
                    <div class="cell-label">员工人数</div>
                    <div class="cell-value">{{ detailData.employeeCount }}人</div>
                  </div>
                </div>
                <div class="info-grid-row single">
                  <div class="info-grid-cell full-width">
                    <div class="cell-label">主营业务</div>
                    <div class="cell-value wrap">{{ detailData.mainBusiness }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 企业资质 -->
            <div class="panel">
              <div class="panel-header">
                <span class="panel-title">企业资质</span>
              </div>
              <div class="panel-body qualification-list">
                <div
                  v-for="(qual, index) in detailData.qualifications || []"
                  :key="index"
                  class="qualification-item"
                >
                  {{ qual }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 第二排：资产负债表 + 资产负债结构分析 -->
        <div class="row-2">
          <div class="panel table-panel">
            <div class="panel-header">
              <span class="panel-title">资产负债表</span>
              <AButton type="link" size="small" @click="handleBalanceSheetDetail">详情</AButton>
            </div>
            <div class="panel-body">
              <ATable
                :columns="balanceSheetColumns"
                :data-source="balanceSheetData"
                :pagination="false"
                size="small"
                bordered
                row-key="project"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.dataIndex === 'changeRate'">
                    <span :style="{ color: getChangeColor(record.changeRate) }">
                      {{ formatChangeRate(record.changeRate) }}
                    </span>
                  </template>
                  <template
                    v-else-if="column.dataIndex === 'endValue' || column.dataIndex === 'beginValue'"
                  >
                    {{
                      typeof record[column.dataIndex] === 'number'
                        ? record[column.dataIndex].toLocaleString()
                        : record[column.dataIndex]
                    }}
                  </template>
                </template>
              </ATable>
            </div>
          </div>
          <div class="panel chart-panel">
            <div class="panel-header">
              <span class="panel-title">资产负债结构分析</span>
            </div>
            <div class="panel-body dual-chart-container">
              <div class="chart-half">
                <div class="chart-sub-title">资产结构</div>
                <BasicEchart :options="assetChartOptions" height="260px" />
              </div>
              <div class="chart-half">
                <div class="chart-sub-title">负债结构</div>
                <BasicEchart :options="liabilityChartOptions" height="260px" />
              </div>
            </div>
          </div>
        </div>

        <!-- 第三排：利润表 + 利润趋势 -->
        <div class="row-3">
          <div class="panel table-panel">
            <div class="panel-header">
              <span class="panel-title">利润表</span>
              <AButton type="link" size="small" @click="handleProfitStatementDetail">详情</AButton>
            </div>
            <div class="panel-body">
              <ATable
                :columns="profitColumns"
                :data-source="profitStatementData"
                :pagination="false"
                size="small"
                bordered
                row-key="project"
              />
            </div>
          </div>
          <div class="panel chart-panel">
            <div class="panel-header">
              <span class="panel-title">利润趋势</span>
              <div class="granularity-switcher">
                <span
                  v-for="g in profitTrendGranularityOptions"
                  :key="g.value"
                  :class="['granularity-item', { active: profitTrendGranularity === g.value }]"
                  @click="handleProfitTrendGranularityChange(g.value)"
                >
                  {{ g.label }}
                </span>
              </div>
            </div>
            <div class="panel-body">
              <BasicEchart :options="profitTrendOptions" height="350px" />
            </div>
          </div>
        </div>

        <!-- 第四排：能力分析 Tabs -->
        <div class="row-4">
          <div class="panel">
            <ATabs v-model:activeKey="activeCapabilityTab" @change="handleCapabilityTabChange">
              <ATabPane key="profitability" tab="盈利能力">
                <CapabilityPanel :data="capabilityData.profitability" />
              </ATabPane>
              <ATabPane key="solvency" tab="偿债能力">
                <CapabilityPanel :data="capabilityData.solvency" />
              </ATabPane>
              <ATabPane key="operation" tab="营运能力">
                <CapabilityPanel :data="capabilityData.operation" />
              </ATabPane>
              <ATabPane key="development" tab="发展能力">
                <CapabilityPanel :data="capabilityData.development" />
              </ATabPane>
            </ATabs>
          </div>
        </div>

        <!-- 第五排：大事记 -->
        <div class="row-5">
          <div class="panel">
            <div class="panel-header">
              <span class="panel-title">大事记</span>
            </div>
            <div class="panel-body placeholder-content">
              <!-- TODO: 大事记需求尚未明确，使用占位符 -->
              <div class="placeholder-text">需求确认中</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { ExportOutlined, InfoCircleFilled, CheckCircleFilled } from '@ant-design/icons-vue';
  import {
    Button as AButton,
    Select as ASelect,
    Tag as ATag,
    Table as ATable,
    Tabs as ATabs,
    message,
  } from 'ant-design-vue';
  import type { SelectValue } from 'ant-design-vue/es/select';
  import { useLoading } from '@/components/Loading';
  import { BasicEchart } from '@/components/Basic';
  import { mergeBasicPieOption, mergeBasicBarOption } from '@/components/Basic/src/props';
  import {
    getBusinessMonitorDetailApi,
    getMonthOptionsApi,
    getBalanceSheetApi,
    getProfitStatementApi,
    getCapabilityDataApi,
    getBusinessOperationApi,
    getAssetStructureApi,
    getProfitTrendApi,
  } from '@/api/business-monitor';
  import type {
    BusinessMonitorDetail,
    MonthOption,
    BalanceSheetItem,
    ProfitStatementItem,
    CapabilityTabData,
    BusinessOperationData,
    AssetStructureData,
    ProfitTrendData,
  } from '@/api/business-monitor/model';
  import { PageBackBreadcrumb } from '@/components/Page';
  import CapabilityPanel from './components/CapabilityPanel.vue';
  import BusinessOperationPanel from './components/BusinessOperationPanel.vue';

  const ATabPane = ATabs.TabPane;

  defineOptions({
    name: 'BusinessMonitorDetail',
  });

  const route = useRoute();
  const router = useRouter();
  const [openFullLoading, closeFullLoading] = useLoading({ tip: '加载中...' });

  // 企业ID
  const id = ref<string>('');

  /** 路由 period：与月度下拉 value 一致，如 2025-11 */
  const routePeriod = computed(() => String(route.params.period ?? ''));

  // 详情数据
  const detailData = ref<Partial<BusinessMonitorDetail>>({});
  // 选中月度
  const selectedMonth = ref<string>('');
  // 月度选项
  const monthOptions = ref<MonthOption[]>([]);

  const detailBreadcrumbSegments = computed(() => {
    const segments: { label: string; to?: { name: string; params: Record<string, string> } }[] = [
      {
        label: '历史经营详情',
        to: { name: 'BusinessMonitorHistory', params: { id: id.value } },
      },
    ];
    segments.push({
      label: '当期经营详情'
    });
    return segments;
  });
  // 资产负债表数据
  const balanceSheetData = ref<BalanceSheetItem[]>([]);
  // 利润表数据
  const profitStatementData = ref<ProfitStatementItem[]>([]);
  // 当前能力标签页
  const activeCapabilityTab = ref<string>('profitability');
  // 能力分析数据
  const capabilityData = reactive<Record<string, CapabilityTabData | null>>({
    profitability: null,
    solvency: null,
    operation: null,
    development: null,
  });
  // 企业经营情况数据
  const businessOperationData = ref<BusinessOperationData | null>(null);
  // 资产负债结构分析数据
  const assetStructureRawData = ref<AssetStructureData | null>(null);
  // 利润趋势数据
  const profitTrendRawData = ref<ProfitTrendData | null>(null);

  // 资产结构环形图配置（独立）
  const assetChartOptions = computed(() => {
    const raw = assetStructureRawData.value;
    if (!raw) return mergeBasicPieOption({});
    const assetColors = ['#1890ff', '#52c41a', '#13c2c2', '#faad14', '#ff4d4f'];
    return mergeBasicPieOption({
      legend: {
        icon: 'circle',
        orient: 'horizontal',
        bottom: 0,
        left: 'center',
        itemWidth: 8,
        itemHeight: 8,
        itemGap: 12,
        data: raw.assetItems.map((i) => i.name),
        textStyle: { fontSize: 11 },
      },
      series: [
        {
          name: '资产结构',
          type: 'pie',
          radius: ['35%', '60%'],
          center: ['50%', '42%'],
          label: { formatter: '{d}%', fontSize: 11 },
          data: raw.assetItems.map((item, idx) => ({
            name: item.name,
            value: item.value,
            itemStyle: { color: assetColors[idx % assetColors.length] },
          })),
        },
      ],
    });
  });

  // 负债结构环形图配置（独立）
  const liabilityChartOptions = computed(() => {
    const raw = assetStructureRawData.value;
    if (!raw) return mergeBasicPieOption({});
    const liabilityColors = ['#1890ff', '#13c2c2', '#69c0ff', '#003a8c'];
    return mergeBasicPieOption({
      legend: {
        icon: 'circle',
        orient: 'horizontal',
        bottom: 0,
        left: 'center',
        itemWidth: 8,
        itemHeight: 8,
        itemGap: 12,
        data: raw.liabilityItems.map((i) => i.name),
        textStyle: { fontSize: 11 },
      },
      series: [
        {
          name: '负债结构',
          type: 'pie',
          radius: ['35%', '60%'],
          center: ['50%', '42%'],
          label: { formatter: '{d}%', fontSize: 11 },
          data: raw.liabilityItems.map((item, idx) => ({
            name: item.name,
            value: item.value,
            itemStyle: { color: liabilityColors[idx % liabilityColors.length] },
          })),
        },
      ],
    });
  });

  // 利润趋势条形图配置
  const profitTrendGranularity = ref<'month' | 'quarter' | 'year'>('month');
  const profitTrendOptions = computed(() => {
    const raw = profitTrendRawData.value;
    if (!raw) return mergeBasicBarOption({});
    return mergeBasicBarOption({
      legend: {
        top: 0,
        left: 0,
        data: raw.series.map((s) => s.name),
        icon: 'rect',
        itemWidth: 12,
        itemHeight: 12,
        textStyle: { fontSize: 12 },
      },
      grid: {
        top: 40,
        bottom: 30,
        left: 60,
        right: 20,
      },
      xAxis: {
        data: raw.xAxis,
      },
      /* TODO: [真实数据集成] Y 轴范围（-600~600）为硬编码演示值，对接真实 API 后应根据数据动态计算或移除固定范围 */
      yAxis: {
        type: 'value',
        min: -600,
        max: 600,
        interval: 200,
        splitLine: {
          lineStyle: { type: 'dashed' },
        },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff',
        borderColor: '#e8e8e8',
        borderWidth: 1,
        textStyle: { color: '#333' },
        /* TODO: [真实数据集成] tooltip 中的 "2025年" 为硬编码，应根据实际数据年份动态生成 */
        formatter: (params) => {
          if (!Array.isArray(params) || params.length === 0) return '';
          const title = `2025年${params[0].axisValue}`;
          let html = `<div style="font-size:12px;color:#8c8c8c;margin-bottom:4px">${title}</div>`;
          params.forEach((p) => {
            html += `<div style="display:flex;align-items:center;gap:6px;margin:2px 0">
              <span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${p.color}"></span>
              <span style="font-size:13px">${p.seriesName}</span>
              <span style="font-size:13px;font-weight:500;margin-left:auto">${p.value}万元</span>
            </div>`;
          });
          return html;
        },
      },
      series: raw.series.map((s) => ({
        name: s.name,
        type: 'bar' as const,
        data: s.data,
        barMaxWidth: 30,
        itemStyle: {
          color: s.color,
          borderRadius: [2, 2, 0, 0],
        },
      })),
    });
  });

  /* TODO: [真实数据集成] 资产负债表列标题中的日期（"2025年11月期末"、"2025年年初"）为硬编码，
     对接真实 API 后应根据 selectedMonth 动态生成列标题 */
  const balanceSheetColumns = [
    { title: '项目', dataIndex: 'project', width: 200 },
    { title: '2025年11月期末', dataIndex: 'endValue', width: 150, align: 'right' as const },
    { title: '2025年年初', dataIndex: 'beginValue', width: 150, align: 'right' as const },
    { title: '变动率', dataIndex: 'changeRate', width: 100, align: 'right' as const },
  ];

  /* TODO: [真实数据集成] 利润表列标题中的日期（"2025年11月"）为硬编码，
     对接真实 API 后应根据 selectedMonth 动态生成列标题 */
  const profitColumns = [
    { title: '项目', dataIndex: 'project', width: 150 },
    { title: '2025年11月', dataIndex: 'currentValue', width: 130, align: 'right' as const },
    { title: '本年累计', dataIndex: 'yearTotal', width: 130, align: 'right' as const },
    { title: '占营收比例', dataIndex: 'revenueRatio', width: 100, align: 'right' as const },
  ];

  /* TODO: [真实数据集成] 评级颜色映射为硬编码，与 data.ts 中 ratingLevelColorMap 重复，
     建议抽取为公共配置；如后端提供评级配置接口则改为动态获取 */
  function getRatingColor(level?: string): string {
    const colorMap: Record<string, string> = {
      优秀级: 'green',
      安全级: 'blue',
      发展级: 'cyan',
      关注级: 'orange',
      风险级: 'volcano',
      响应级: 'red',
    };
    return colorMap[level || ''] || 'default';
  }

  // 变动率颜色
  function getChangeColor(rate: number): string {
    if (rate > 0) return '#52c41a';
    if (rate < 0) return '#ff4d4f';
    return '#8c8c8c';
  }

  // 格式化变动率
  function formatChangeRate(rate: number): string {
    if (rate === 0) return '0%';
    const prefix = rate > 0 ? '+' : '';
    return `${prefix}${rate.toFixed(2)}%`;
  }

  // 导出报告
  function handleExportReport() {
    /* TODO: 导出报告功能待实现 */
    message.info('导出报告需求确认中');
  }

  // 资产负债表详情
  function handleBalanceSheetDetail() {
    /* TODO: 资产负债表详情功能待实现 */
    message.info('资产负债表详情需求确认中');
  }

  // 利润表详情
  function handleProfitStatementDetail() {
    /* TODO: 利润表详情功能待实现 */
    message.info('利润表详情需求确认中');
  }

  // 利润趋势时间粒度选项
  const profitTrendGranularityOptions = [
    { label: '月度', value: 'month' as const },
    { label: '季度', value: 'quarter' as const },
    { label: '年度', value: 'year' as const },
  ];

  // 利润趋势时间粒度切换
  async function handleProfitTrendGranularityChange(value: 'month' | 'quarter' | 'year') {
    profitTrendGranularity.value = value;
    await loadProfitTrend();
  }

  // 企业经营情况时间粒度切换
  async function handleOperationGranularityChange(value: 'month' | 'quarter' | 'year') {
    await loadBusinessOperation(value);
  }

  // 月度切换：同步到 history/:id/:period，由路由 watch 统一拉数
  async function handleMonthChange(value: SelectValue) {
    const v =
      value == null
        ? ''
        : typeof value === 'string' || typeof value === 'number'
          ? String(value)
          : '';
    if (!id.value || !v) return;
    await router.push({
      name: 'BusinessMonitorHistoryDetail',
      params: { id: id.value, period: v },
    });
  }

  // 能力标签页切换
  async function handleCapabilityTabChange(key: string | number) {
    const tabKey = String(key);
    if (!capabilityData[tabKey]) {
      await loadCapabilityData(
        tabKey as 'profitability' | 'solvency' | 'operation' | 'development',
      );
    }
  }

  // 加载详情数据
  async function loadDetail() {
    if (!id.value) return;
    const res = await getBusinessMonitorDetailApi({
      id: id.value,
      month: selectedMonth.value || undefined,
    });
    detailData.value = res;
  }

  // 加载月度选项
  async function loadMonthOptions() {
    const res = await getMonthOptionsApi({ id: id.value });
    monthOptions.value = res;
    if (res.length > 0 && !selectedMonth.value) {
      selectedMonth.value = res[0].value;
    }
  }

  // 加载资产负债表
  async function loadBalanceSheet() {
    const res = await getBalanceSheetApi({
      id: id.value,
      month: selectedMonth.value || undefined,
    });
    balanceSheetData.value = res;
  }

  // 加载利润表
  async function loadProfitStatement() {
    const res = await getProfitStatementApi({
      id: id.value,
      month: selectedMonth.value || undefined,
    });
    profitStatementData.value = res;
  }

  // 加载能力分析数据
  async function loadCapabilityData(
    tab: 'profitability' | 'solvency' | 'operation' | 'development',
  ) {
    const res = await getCapabilityDataApi({
      id: id.value,
      tab,
      month: selectedMonth.value || undefined,
    });
    capabilityData[tab] = res;
  }

  // 加载企业经营情况数据
  async function loadBusinessOperation(granularity?: 'month' | 'quarter' | 'year') {
    const res = await getBusinessOperationApi({
      id: id.value,
      granularity,
      month: selectedMonth.value || undefined,
    });
    businessOperationData.value = res;
  }

  // 加载资产负债结构分析数据
  async function loadAssetStructure() {
    const res = await getAssetStructureApi({
      id: id.value,
      month: selectedMonth.value || undefined,
    });
    assetStructureRawData.value = res;
  }

  // 加载利润趋势数据
  async function loadProfitTrend() {
    const res = await getProfitTrendApi({
      id: id.value,
      granularity: profitTrendGranularity.value,
      month: selectedMonth.value || undefined,
    });
    profitTrendRawData.value = res;
  }

  // 加载所有数据
  async function loadAllData() {
    await Promise.all([
      loadDetail(),
      loadBalanceSheet(),
      loadProfitStatement(),
      loadCapabilityData('profitability'),
      loadBusinessOperation(),
      loadAssetStructure(),
      loadProfitTrend(),
    ]);
  }

  watch(
    () => `${String(route.params.id ?? '')}::${String(route.params.period ?? '')}`,
    async () => {
      const rid = route.params.id as string;
      if (!rid) return;

      const per = String(route.params.period ?? '');
      id.value = rid;
      selectedMonth.value = per;

      openFullLoading();
      try {
        await loadMonthOptions();

        if (monthOptions.value.length === 0) {
          message.error('暂无可用月份');
          return;
        }

        const hasPer = (v: string) => monthOptions.value.some((o) => o.value === v);

        if (!per || !hasPer(per)) {
          if (per && !hasPer(per)) {
            message.warning('所选月份不可用，已切换到最新一期');
          }
          selectedMonth.value = monthOptions.value[0]!.value;
          await router.replace({
            name: 'BusinessMonitorHistoryDetail',
            params: { id: rid, period: selectedMonth.value },
            replace: true,
          });
          return;
        }

        await loadAllData();
      } catch {
        message.error('加载详情失败');
      } finally {
        closeFullLoading();
      }
    },
    { immediate: true },
  );
</script>

<style lang="less" scoped>
  .business-monitor-detail {
    display: flex;
    flex-direction: column;
    height: 100%;
    background-color: #f0f2f5;

    .page-header {
      flex-shrink: 0;
    }

    .scroll-container {
      flex: 1;
      overflow: auto;

      .info-header {
        margin-bottom: 16px;
        padding: 20px 24px;
        background: #fff;

        .company-name-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;

          .company-name {
            color: #1f2937;
            font-size: 20px;
            font-weight: 600;
          }

          .header-actions {
            display: flex;
            flex-shrink: 0;
            align-items: center;
          }
        }

        .rating-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;

          .rating-label {
            color: #595959;
            font-size: 14px;
          }

          .rating-score {
            color: #1f2937;
            font-size: 18px;
            font-weight: 600;
          }
        }

        .rating-desc {
          margin-bottom: 16px;
          color: #8c8c8c;
          font-size: 13px;
          line-height: 1.6;
        }

        .section-title {
          margin-top: 12px;
          margin-bottom: 8px;
          color: #1f2937;
          font-size: 14px;
          font-weight: 500;
        }

        .issue-list,
        .highlight-list {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 8px;
        }

        .issue-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #595959;
          font-size: 13px;

          .issue-icon {
            color: #1890ff;
            font-size: 14px;
          }
        }

        .highlight-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #595959;
          font-size: 13px;

          .highlight-icon {
            color: #52c41a;
            font-size: 14px;
          }
        }
      }

      .panels-section {
        padding: 0 16px 16px;

        .panel {
          overflow: hidden;
          border-radius: 6px;
          background: #fff;

          .panel-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            border-bottom: 1px solid #f0f0f0;
            font-size: 15px;
            font-weight: 500;

            .panel-title {
              color: #1f2937;
            }

            .granularity-switcher {
              display: flex;
              gap: 12px;

              .granularity-item {
                transition: color 0.2s;
                color: #8c8c8c;
                font-size: 13px;
                font-weight: 400;
                cursor: pointer;

                &:hover {
                  color: #1890ff;
                }

                &.active {
                  color: #1890ff;
                  font-weight: 500;
                }
              }
            }
          }

          .panel-body {
            padding: 16px;
          }
        }

        .placeholder-content {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 200px;

          .placeholder-text {
            color: #bfbfbf;
            font-size: 14px;
          }
        }

        // 第一排
        .row-1 {
          display: flex;
          align-items: stretch;
          gap: 16px;
          margin-bottom: 16px;

          .left-panel {
            flex: 1 1 0;
            min-width: 400px;
          }

          .right-panels {
            display: flex;
            flex: 0 0 320px;
            flex-direction: column;
            gap: 16px;

            > .panel:first-child {
              flex: 6;
              overflow: hidden;

              > .panel-body {
                max-height: calc(100% - 48px);
                overflow-y: auto;
              }
            }

            > .panel:last-child {
              flex: 4;
              overflow: hidden;

              > .panel-body {
                max-height: calc(100% - 48px);
                overflow-y: auto;
              }
            }
          }
        }

        // 基本情况Grid
        .basic-info-grid {
          .info-grid-row {
            display: flex;
            gap: 16px;
            margin-bottom: 16px;

            &.single {
              .info-grid-cell {
                flex: 1;
              }
            }

            .info-grid-cell {
              flex: 1;
              text-align: center;

              &.full-width {
                text-align: center;
              }

              .cell-label {
                margin-bottom: 4px;
                color: #8c8c8c;
                font-size: 12px;
              }

              .cell-value {
                color: #1f2937;
                font-size: 14px;

                &.wrap {
                  line-height: 1.5;
                  text-align: left;
                }
              }
            }
          }
        }

        // 资质列表
        .qualification-list {
          .qualification-item {
            padding: 8px 0;
            border-bottom: 1px solid #f5f5f5;
            color: #595959;
            font-size: 13px;

            &:last-child {
              border-bottom: none;
            }
          }
        }

        // 第二排、第三排
        .row-2,
        .row-3 {
          display: flex;
          gap: 16px;
          margin-bottom: 16px;

          .table-panel {
            flex: 0 0 60%;
          }

          .chart-panel {
            flex: 1;

            .dual-chart-container {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;

              .chart-half {
                flex: 1 1 160px;
                min-width: 160px;

                .chart-sub-title {
                  color: #1f2937;
                  font-size: 13px;
                  font-weight: 500;
                  text-align: center;
                }
              }
            }
          }
        }

        // 第四排
        .row-4 {
          margin-bottom: 16px;

          .panel {
            padding: 0 16px 16px;
          }
        }

        // 第五排
        .row-5 {
          margin-bottom: 16px;
        }
      }
    }
  }
</style>
