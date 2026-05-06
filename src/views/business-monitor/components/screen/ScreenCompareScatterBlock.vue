<template>
  <div class="screen-card mb-4 bg-white p-4">
    <div class="mb-2 flex min-w-0 items-center justify-between gap-3">
      <h3 class="min-w-0 shrink-0 text-sm font-bold text-gray-800">各版块主要指标对比</h3>
      <div class="flex shrink-0 items-center gap-2">
        <ADatePicker
          v-model:value="compareMonthValue"
          picker="month"
          format="YYYY年M月"
          size="small"
          :allow-clear="false"
          :bordered="true"
          placement="bottomRight"
          class="screen-compare-month-picker mr-[210px]"
          @change="onCompareMonthPickChange"
        >
          <template #suffixIcon>
            <CaretDownOutlined class="text-[10px] text-gray-500" />
          </template>
        </ADatePicker>
        <button
          type="button"
          class="rounded bg-[#165dff] px-3 py-1 text-xs font-medium text-white hover:bg-blue-600"
          @click="onMoreDataClick"
        >
          更多数据
        </button>
      </div>
    </div>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div class="min-w-0 lg:col-span-2">
        <BasicEchart :options="barCompareOptions" height="228px" />
      </div>
      <div
        class="flex min-h-0 flex-col justify-center space-y-8 rounded-lg bg-gradient-to-br from-white to-gray-50/50 p-6"
      >
        <div>
          <div class="mb-1 text-xs text-gray-500">本月累计资产 (万元)</div>
          <div class="text-[32px] font-bold tracking-tight text-gray-800">
            {{ sectionCompare.monthAsset }}
          </div>
          <div class="mt-1 flex items-center text-xs">
            <span class="mr-2 text-gray-500">环比</span>
            <ArrowUpOutlined
              v-if="sectionCompare.monthAssetMomUp"
              class="mr-0.5 text-xs text-[#f53f3f]"
            />
            <ArrowDownOutlined
              v-if="sectionCompare.monthAssetMomDown"
              class="mr-0.5 text-xs text-[#00b42a]"
            />
            <span
              :class="sectionCompare.monthAssetMomUp ? 'text-[#f53f3f]' : 'text-[#00b42a]'"
            >{{ sectionCompare.monthAssetMom }}</span>
          </div>
        </div>
        <div class="border-t border-gray-100 pt-6">
          <div class="mb-1 text-xs text-gray-500">本日净利金额 (万元)</div>
          <div class="text-[32px] font-bold tracking-tight text-gray-800">
            {{ sectionCompare.dayProfit }}
          </div>
          <div class="mt-1 flex items-center text-xs">
            <span class="mr-2 text-gray-500">环比</span>
            <ArrowUpOutlined
              v-if="sectionCompare.dayProfitMomUp"
              class="mr-0.5 text-xs text-[#f53f3f]"
            />
            <ArrowDownOutlined
              v-if="sectionCompare.dayProfitMomDown"
              class="mr-0.5 text-xs text-[#00b42a]"
            />
            <span
              :class="sectionCompare.dayProfitMomUp ? 'text-[#f53f3f]' : 'text-[#00b42a]'"
            >{{ sectionCompare.dayProfitMom }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="relative mt-4 pt-4">
      <h3 class="mb-2 text-sm font-bold text-gray-800">关键下属企业经营监控</h3>
      <BasicEchart :options="scatterOptions" height="280px" />
      <div class="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2 pb-2 text-xs text-gray-500">
        <span
          v-for="item in scatterLegend"
          :key="item.name"
          class="flex items-center gap-1.5"
        >
          <i class="h-2 w-2 shrink-0 rounded-full" :style="{ backgroundColor: item.color }"></i>
          {{ item.name }}
        </span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import type { EChartsOption } from 'echarts';
  import { DatePicker as ADatePicker } from 'ant-design-vue';
  import dayjs, { type Dayjs } from 'dayjs';
  import { watch, ref } from 'vue';
  import {
    ArrowDownOutlined,
    ArrowUpOutlined,
    CaretDownOutlined,
  } from '@ant-design/icons-vue';
  import { BasicEchart } from '@/components/Basic';
  import { useMessage } from '@/hooks/web/useMessage';

  defineOptions({ name: 'ScreenCompareScatterBlock' });

  const emit = defineEmits<{
    /** 对比月份变更，YYYY-MM，用于柱图/散点/运营区接口 */
    compareMonthChange: [month: string];
  }>();

  const { createMessage } = useMessage();

  function onMoreDataClick() {
    createMessage.info('功能正在开发中');
  }

  const props = defineProps<{
    /** 对比月 YYYY-MM，与接口查询一致 */
    compareMonth: string;
    sectionCompare: {
      monthAsset: string;
      monthAssetMom: string;
      monthAssetMomUp?: boolean;
      monthAssetMomDown?: boolean;
      dayProfit: string;
      dayProfitMom: string;
      dayProfitMomUp?: boolean;
      dayProfitMomDown?: boolean;
    };
    barCompareOptions: EChartsOption;
    scatterOptions: EChartsOption;
    scatterLegend: { name: string; color: string }[];
  }>();

  const compareMonthValue = ref<Dayjs>(dayjs(`${props.compareMonth}-01`));

  watch(
    () => props.compareMonth,
    (v) => {
      const d = dayjs(`${v}-01`);
      if (d.isValid()) compareMonthValue.value = d;
    },
  );

  function onCompareMonthPickChange() {
    emit('compareMonthChange', compareMonthValue.value.format('YYYY-MM'));
  }
</script>

<style lang="less" scoped>
  .screen-compare-month-picker {
    width: auto;
    min-width: 102px;

    :deep(.ant-picker) {
      border-color: #e5e7eb;
      background: #fff;
      border-radius: 4px;
      padding: 1px 6px;
    }

    :deep(.ant-picker-input > input) {
      font-size: 12px;
      line-height: 1.25;
      color: #4b5563;
    }

    :deep(.ant-picker-suffix) {
      color: #6b7280;
    }

    :deep(.ant-picker-suffix .anticon) {
      font-size: 10px;
    }
  }
</style>
