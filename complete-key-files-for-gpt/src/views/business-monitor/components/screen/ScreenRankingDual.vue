<template>
  <div class="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
    <div class="screen-card bg-white p-4">
      <div class="mb-4 flex items-center justify-between">
        <h3 class="text-sm font-bold text-gray-800">下属企业营收排名</h3>
        <div class="flex rounded bg-[#f2f3f5] p-0.5 text-xs">
          <div
            :class="tabClassRevenue('quarter')"
            @click="setRevenuePeriod('quarter')"
          >
            季度
          </div>
          <div
            :class="tabClassRevenue('month')"
            @click="setRevenuePeriod('month')"
          >
            月份
          </div>
        </div>
      </div>
      <BasicTable @register="registerRevenueTable" />
    </div>
    <div class="screen-card bg-white p-4">
      <div class="mb-4 flex items-center justify-between">
        <h3 class="text-sm font-bold text-gray-800">下属企业利润排名</h3>
        <div class="flex rounded bg-[#f2f3f5] p-0.5 text-xs">
          <div
            :class="tabClassProfit('quarter')"
            @click="setProfitPeriod('quarter')"
          >
            季度
          </div>
          <div
            :class="tabClassProfit('month')"
            @click="setProfitPeriod('month')"
          >
            月份
          </div>
        </div>
      </div>
      <BasicTable @register="registerProfitTable" />
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { onMounted, ref, watch } from 'vue';
  import { BasicTable, useTable } from '@/components/Table';
  import { createRankingColumns } from '../../screenTableColumns';
  import type { MonitorRankingRow } from '@/api/business-monitor/model';

  defineOptions({ name: 'ScreenRankingDual' });

  type RankingPeriod = 'month' | 'quarter';

  const props = defineProps<{
    revenueRanking: MonitorRankingRow[];
    revenueRankingQuarter: MonitorRankingRow[];
    profitRanking: MonitorRankingRow[];
    profitRankingQuarter: MonitorRankingRow[];
  }>();

  /** 营收 / 利润各自独立切换，互不联动 */
  const revenuePeriod = ref<RankingPeriod>('month');
  const profitPeriod = ref<RankingPeriod>('month');

  function tabClassRevenue(period: RankingPeriod) {
    const active = revenuePeriod.value === period;
    return active
      ? 'cursor-pointer rounded bg-white px-3 py-1 text-blue-600 shadow-sm'
      : 'cursor-pointer px-3 py-1 text-gray-500 hover:text-gray-700';
  }

  function tabClassProfit(period: RankingPeriod) {
    const active = profitPeriod.value === period;
    return active
      ? 'cursor-pointer rounded bg-white px-3 py-1 text-blue-600 shadow-sm'
      : 'cursor-pointer px-3 py-1 text-gray-500 hover:text-gray-700';
  }

  const [registerRevenueTable, { setTableData: setRevenueData, setColumns: setRevenueColumns }] =
    useTable({
      rowKey: 'id',
      columns: createRankingColumns('本月营业总收入 (万元)'),
      pagination: false,
      bordered: false,
      useSearchForm: false,
      showIndexColumn: false,
      canResize: false,
      striped: true,
      size: 'small',
    });

  const [registerProfitTable, { setTableData: setProfitData, setColumns: setProfitColumns }] =
    useTable({
      rowKey: 'id',
      columns: createRankingColumns('本月利润总额 (万元)'),
      pagination: false,
      bordered: false,
      useSearchForm: false,
      showIndexColumn: false,
      canResize: false,
      striped: true,
      size: 'small',
    });

  function applyRevenuePeriod() {
    const isMonth = revenuePeriod.value === 'month';
    const compareTitle = isMonth ? '较上月' : '较上季';
    setRevenueColumns(
      createRankingColumns(
        isMonth ? '本月营业总收入 (万元)' : '本季度营业总收入 (万元)',
        compareTitle,
      ),
    );
    setRevenueData(isMonth ? props.revenueRanking : props.revenueRankingQuarter);
  }

  function applyProfitPeriod() {
    const isMonth = profitPeriod.value === 'month';
    const compareTitle = isMonth ? '较上月' : '较上季';
    setProfitColumns(
      createRankingColumns(
        isMonth ? '本月利润总额 (万元)' : '本季度利润总额 (万元)',
        compareTitle,
      ),
    );
    setProfitData(isMonth ? props.profitRanking : props.profitRankingQuarter);
  }

  function setRevenuePeriod(period: RankingPeriod) {
    if (revenuePeriod.value === period) return;
    revenuePeriod.value = period;
    applyRevenuePeriod();
  }

  function setProfitPeriod(period: RankingPeriod) {
    if (profitPeriod.value === period) return;
    profitPeriod.value = period;
    applyProfitPeriod();
  }

  onMounted(() => {
    applyRevenuePeriod();
    applyProfitPeriod();
  });

  watch(
    () =>
      [
        props.revenueRanking,
        props.revenueRankingQuarter,
        props.profitRanking,
        props.profitRankingQuarter,
      ] as const,
    () => {
      applyRevenuePeriod();
      applyProfitPeriod();
    },
    { deep: true },
  );
</script>
