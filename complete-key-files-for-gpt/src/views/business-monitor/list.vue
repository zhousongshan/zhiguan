<!--
  经营监测 — 集团首屏（数据来自接口 + mock）
-->
<template>
  <div class="business-monitor-screen min-h-full bg-[#f2f3f5] p-4 text-[#1d2129]">
    <div v-if="loadError" class="screen-card flex flex-col items-center gap-4 bg-white p-10">
      <p class="text-sm text-gray-600">{{ loadError }}</p>
      <AButton type="primary" @click="loadScreen">重新加载</AButton>
    </div>

    <template v-else-if="loading">
      <ASkeleton active :paragraph="{ rows: 1 }" class="mb-4" />
      <div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ASkeleton v-for="i in 4" :key="i" active :paragraph="{ rows: 3 }" />
      </div>
      <ASkeleton active :paragraph="{ rows: 8 }" />
    </template>

    <template
      v-else-if="
        meta &&
        kpisBlock &&
        operations &&
        rankings &&
        mainLineChartData &&
        roseChartData &&
        barCompareChartData &&
        scatterChartData &&
        screenMonthRange &&
        screenCompareMonth
      "
    >
      <ScreenPageHeader
        :breadcrumb-current="groupScreenBreadcrumbLabel"
        :group-name="meta.groupName"
        :period-label="meta.periodLabel"
      />

      <ScreenKpiCards :kpis="kpisBlock.kpis" />

      <ScreenOperationsAssetRow
        :range-start-month="screenMonthRange.startMonth"
        :range-end-month="screenMonthRange.endMonth"
        :asset-new-count="operations.assetNewCount"
        :asset-exit-count="operations.assetExitCount"
        :donut-center-count="operations.donutCenterCount"
        :asset-donut="assetDonutView"
        :rose-labels="roseLabelsView"
        :rose-options="roseOptions"
        :main-line-chart="mainLineChartData"
        @range-change="onScreenRangeChange"
      />

      <ScreenCompareScatterBlock
        :compare-month="screenCompareMonth"
        :section-compare="operations.sectionCompare"
        :bar-compare-options="barCompareOptions"
        :scatter-options="scatterOptions"
        :scatter-legend="scatterLegendItems"
        @compare-month-change="onCompareMonthChange"
      />

      <ScreenDirectSubsBar :direct-subs="operations.directSubs" />

      <ScreenRankingDual
        :revenue-ranking="rankings.revenueRanking"
        :revenue-ranking-quarter="rankings.revenueRankingQuarter"
        :profit-ranking="rankings.profitRanking"
        :profit-ranking-quarter="rankings.profitRankingQuarter"
      />

      <ScreenInvestmentSection />

      <div class="h-6"></div>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { Button as AButton, Skeleton as ASkeleton } from 'ant-design-vue';
  import {
    getGroupScreenMetaApi,
    getGroupScreenKpisApi,
    getGroupScreenOperationsApi,
    getGroupScreenRankingsApi,
    getGroupScreenMonthRangeChartBundleApi,
    getGroupScreenCompareMonthBundleApi,
  } from '@/api/business-monitor';
  import type {
    GroupScreenKpis,
    GroupScreenMeta,
    GroupScreenOperations,
    GroupScreenRankings,
    GroupScreenMainLineChart,
    GroupScreenRoseChart,
    GroupScreenBarCompareChart,
    GroupScreenScatterChart,
  } from '@/api/business-monitor/model';
  import type { EChartsOption } from 'echarts';
  import {
    getRoseChartOption,
    getBarCompareOption,
    getScatterChartOption,
  } from './chartScreenOptions';
  import {
    mergeAssetDonutForView,
    mergeRoseLabelsForView,
    type AssetDonutView,
  } from './groupScreenUi';
  import ScreenPageHeader from './components/screen/ScreenPageHeader.vue';
  import ScreenKpiCards from './components/screen/ScreenKpiCards.vue';
  import ScreenOperationsAssetRow from './components/screen/ScreenOperationsAssetRow.vue';
  import ScreenCompareScatterBlock from './components/screen/ScreenCompareScatterBlock.vue';
  import ScreenDirectSubsBar from './components/screen/ScreenDirectSubsBar.vue';
  import ScreenRankingDual from './components/screen/ScreenRankingDual.vue';
  import ScreenInvestmentSection from './components/screen/ScreenInvestmentSection.vue';

  defineOptions({
    name: 'BusinessMonitorList',
  });

  /** 首屏面包屑固定文案，不依赖 getGroupScreenMeta 返回 */
  const groupScreenBreadcrumbLabel = '集团经营监测';

  const loading = ref(true);
  const loadError = ref('');

  const meta = ref<GroupScreenMeta | null>(null);
  const kpisBlock = ref<GroupScreenKpis | null>(null);
  const operations = ref<GroupScreenOperations | null>(null);
  const rankings = ref<GroupScreenRankings | null>(null);
  const mainLineChartData = ref<GroupScreenMainLineChart | null>(null);
  const roseChartData = ref<GroupScreenRoseChart | null>(null);
  const barCompareChartData = ref<GroupScreenBarCompareChart | null>(null);
  const scatterChartData = ref<GroupScreenScatterChart | null>(null);
  /** 经营情况折线/玫瑰图：月份范围 YYYY-MM，与 RangePicker、接口一致 */
  const screenMonthRange = ref<{ startMonth: string; endMonth: string } | null>(null);
  /** 版块对比/柱图/散点：对比月 YYYY-MM */
  const screenCompareMonth = ref<string | null>(null);

  function parseDateRangeLabelToRange(label: string): { startMonth: string; endMonth: string } | null {
    const m = label.trim().match(/^(\d{4})\/(\d{2})\s*-\s*(\d{4})\/(\d{2})$/);
    if (!m) return null;
    return { startMonth: `${m[1]}-${m[2]}`, endMonth: `${m[3]}-${m[4]}` };
  }

  function parseCompareMonthLabelToMonth(label: string): string | null {
    const m = label.trim().match(/^(\d{4})年(\d{1,2})月$/);
    if (!m) return null;
    return `${m[1]}-${m[2]!.padStart(2, '0')}`;
  }

  async function loadScreen() {
    loading.value = true;
    loadError.value = '';
    try {
      const m = await getGroupScreenMetaApi();
      meta.value = m;
      const dr = parseDateRangeLabelToRange(m.dateRangeLabel);
      const cm = parseCompareMonthLabelToMonth(m.compareMonthLabel);
      if (!dr || !cm) {
        loadError.value = '数据配置异常';
        return;
      }
      screenMonthRange.value = dr;
      screenCompareMonth.value = cm;

      const [k, o, r, rangeBundle, compareBundle] = await Promise.all([
        getGroupScreenKpisApi(),
        getGroupScreenOperationsApi({ compareMonth: cm }),
        getGroupScreenRankingsApi(),
        getGroupScreenMonthRangeChartBundleApi(dr),
        getGroupScreenCompareMonthBundleApi({ compareMonth: cm }),
      ]);
      kpisBlock.value = k;
      operations.value = { ...o, sectionCompare: compareBundle.sectionCompare };
      rankings.value = r;
      mainLineChartData.value = rangeBundle.mainLine;
      roseChartData.value = rangeBundle.rose;
      barCompareChartData.value = compareBundle.barCompare;
      scatterChartData.value = compareBundle.scatterChart;
    } catch (e) {
      console.error(e);
      loadError.value = '数据加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  }

  /** 经营情况月份范围变更 → 一次请求拉折线 + 玫瑰图 */
  async function onScreenRangeChange(payload: { startMonth: string; endMonth: string }) {
    screenMonthRange.value = payload;
    try {
      const rangeBundle = await getGroupScreenMonthRangeChartBundleApi(payload);
      mainLineChartData.value = rangeBundle.mainLine;
      roseChartData.value = rangeBundle.rose;
    } catch (e) {
      console.error(e);
    }
  }

  /** 对比月变更 → 一次请求拉版块对比文案 + 柱图 + 散点（不重复拉资产环形等静态运营区） */
  async function onCompareMonthChange(month: string) {
    screenCompareMonth.value = month;
    try {
      const compareBundle = await getGroupScreenCompareMonthBundleApi({ compareMonth: month });
      const prev = operations.value;
      if (prev) {
        operations.value = { ...prev, sectionCompare: compareBundle.sectionCompare };
      }
      barCompareChartData.value = compareBundle.barCompare;
      scatterChartData.value = compareBundle.scatterChart;
    } catch (e) {
      console.error(e);
    }
  }

  onMounted(() => {
    void loadScreen();
  });

  const roseOptions = computed((): EChartsOption => {
    const d = roseChartData.value;
    return d ? getRoseChartOption(d) : {};
  });
  const barCompareOptions = computed((): EChartsOption => {
    const d = barCompareChartData.value;
    return d ? getBarCompareOption(d) : {};
  });
  const scatterOptions = computed((): EChartsOption => {
    const d = scatterChartData.value;
    return d ? getScatterChartOption(d) : {};
  });

  const scatterLegendItems = computed(() =>
    scatterChartData.value?.series.map((s) => ({ name: s.name, color: s.color })) ?? [],
  );

  /** 无 operations 时占位，仅用于类型收窄；首屏内容区仅在元数据/KPI/运营区/排名与四类图表数据就绪后渲染 */
  const assetDonutView = computed((): AssetDonutView => {
    const o = operations.value;
    if (!o) {
      return mergeAssetDonutForView({ legend: [], footnote: '' });
    }
    return mergeAssetDonutForView(o.assetDonut);
  });

  const roseLabelsView = computed(() =>
    operations.value ? mergeRoseLabelsForView(operations.value.roseLabels) : [],
  );
</script>

<style lang="less" scoped>
  .business-monitor-screen {
    /* 勿写死 background，否则会覆盖子组件里蓝底 KPI（如 bg-[#0052d9]） */
    :deep(.screen-card) {
      border-radius: 4px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    }

    :deep(.ant-table-tbody > tr:hover > td) {
      background: #f7f8fa !important;
    }
  }
</style>
