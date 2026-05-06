<template>
  <div class="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
    <div class="screen-card bg-white p-4 xl:col-span-2">
      <div class="mb-2 flex items-center justify-between">
        <h3 class="text-sm font-bold text-gray-800">经营情况</h3>
        <div
          class="screen-ops-range-wrap flex cursor-pointer items-center rounded border border-solid bg-white px-2 py-1 text-xs text-gray-600"
        >
          <ARangePicker
            v-model:value="rangeValue"
            picker="month"
            format="YYYY/MM"
            separator=" - "
            size="small"
            :allow-clear="false"
            :bordered="false"
            :input-read-only="true"
            placement="bottomRight"
            class="screen-ops-range-picker"
            @change="onOpsRangeChange"
          >
            <template #suffixIcon>
              <CalendarOutlined class="ml-2 text-[10px] text-gray-500" />
            </template>
          </ARangePicker>
        </div>
      </div>
      <BasicEchart :options="mainLineOptions" height="240px" />
      <div
        class="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        role="group"
        aria-label="经营情况系列筛选"
      >
        <button
          v-for="name in MAIN_LINE_SERIES_NAMES"
          :key="name"
          type="button"
          class="flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-left outline-none"
          @click="toggleSeries(name)"
        >
          <span
            class="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border border-solid bg-white"
            :style="{ borderColor: seriesVisible[name] ? MAIN_LINE_SERIES_META[name].color : '#c9cdd4' }"
          >
            <CheckOutlined
              v-if="seriesVisible[name]"
              class="text-[10px] leading-none"
              :style="{ color: MAIN_LINE_SERIES_META[name].color }"
            />
          </span>
          <!-- 与图中折线一致：色条 + 实线/虚线（虚线用渐变模拟，避免 border dashed 过短看不清） -->
          <span
            class="inline-block shrink-0 self-center rounded-sm"
            :style="lineSwatchStyle(name)"
            aria-hidden="true"
          />
          <span
            class="text-xs leading-none"
            :style="{ color: seriesVisible[name] ? MAIN_LINE_SERIES_META[name].color : '#86909c' }"
          >
            {{ name }}
          </span>
        </button>
      </div>
    </div>

    <div class="screen-card flex min-h-0 flex-col overflow-hidden bg-white p-4">
      <div class="mb-4 flex items-start justify-between gap-2">
        <h2 class="text-[15px] font-bold leading-tight tracking-tight text-gray-800">
          全体体系资产结构
        </h2>
        <div class="shrink-0 space-y-0.5 text-right text-[11px] text-gray-500">
          <p>
            本年度新增
            <span class="ml-1 font-semibold text-gray-800">{{ assetNewCount }}家</span>
          </p>
          <p>
            本年度退出
            <span class="ml-1 font-semibold text-gray-800">{{ assetExitCount }}家</span>
          </p>
        </div>
      </div>

      <div class="mb-4 flex items-center justify-between px-1">
        <div class="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 36 36" class="h-full w-full -rotate-90 transform">
            <circle cx="18" cy="18" r="15.9" fill="transparent" stroke="#e5e7eb" stroke-width="3.5" />
            <circle
              v-for="(seg, si) in assetDonut.segments"
              :key="si"
              cx="18"
              cy="18"
              r="15.9"
              fill="transparent"
              :stroke="seg.color"
              stroke-width="4"
              :stroke-dasharray="seg.dash"
              :stroke-dashoffset="seg.offset"
            />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span class="text-lg font-bold text-gray-800">
              {{ donutCenterCount }}
              <span class="text-xs font-normal">家</span>
            </span>
          </div>
        </div>
        <div class="ml-3 min-w-0 flex-1 space-y-2">
          <div
            v-for="leg in assetDonut.legend"
            :key="leg.label"
            class="flex items-center text-xs text-gray-600"
          >
            <span
              class="mr-2 h-2 w-3 shrink-0 rounded-full"
              :style="{ backgroundColor: leg.color }"
            ></span>
            <span>{{ leg.label }}</span>
            <span class="ml-auto font-semibold text-gray-800">{{ leg.count }}</span>
          </div>
          <p class="mt-1 text-[10px] leading-tight text-gray-400">
            {{ assetDonut.footnote }}
          </p>
        </div>
      </div>

      <div class="relative flex min-h-[168px] flex-1">
        <div
          class="z-10 flex shrink-0 flex-col justify-center space-y-1.5 pr-1 pt-6 text-[10px] leading-tight text-gray-500"
        >
          <div v-for="(lb, li) in roseLabels" :key="li" class="flex items-center gap-1.5">
            <span class="h-2 w-2 shrink-0 rounded-full" :style="{ background: lb.color }"></span>
            {{ lb.text }}
          </div>
        </div>
        <div class="min-h-[160px] flex-1">
          <BasicEchart :options="roseOptions" height="160px" />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import type { EChartsOption } from 'echarts';
  import { computed, reactive, ref, watch } from 'vue';
  import type { GroupScreenMainLineChart } from '@/api/business-monitor/model';
  import { RangePicker as ARangePicker } from 'ant-design-vue';
  import dayjs, { type Dayjs } from 'dayjs';
  import { CalendarOutlined, CheckOutlined } from '@ant-design/icons-vue';
  import { BasicEchart } from '@/components/Basic';
  import {
    getMainLineChartOption,
    MAIN_LINE_SERIES_META,
    MAIN_LINE_SERIES_NAMES,
    type MainLineSeriesName,
  } from '../../chartScreenOptions';

  defineOptions({ name: 'ScreenOperationsAssetRow' });

  const emit = defineEmits<{
    /** 经营情况月份范围变更后，携带 YYYY-MM 供接口查询 */
    rangeChange: [payload: { startMonth: string; endMonth: string }];
  }>();

  const props = defineProps<{
    /** 与接口查询一致的起止月 YYYY-MM */
    rangeStartMonth: string;
    rangeEndMonth: string;
    assetNewCount: number;
    assetExitCount: number;
    donutCenterCount: number;
    assetDonut: {
      segments: { color: string; dash: string; offset: number }[];
      legend: { label: string; color: string; count: number }[];
      footnote: string;
    };
    roseLabels: { color: string; text: string }[];
    roseOptions: EChartsOption;
    mainLineChart: GroupScreenMainLineChart;
  }>();

  const rangeValue = ref<[Dayjs, Dayjs]>([
    dayjs(`${props.rangeStartMonth}-01`),
    dayjs(`${props.rangeEndMonth}-01`),
  ]);

  watch(
    () => [props.rangeStartMonth, props.rangeEndMonth] as const,
    ([start, end]) => {
      const a = dayjs(`${start}-01`);
      const b = dayjs(`${end}-01`);
      if (a.isValid() && b.isValid()) rangeValue.value = [a, b];
    },
  );

  function onOpsRangeChange(value: [string, string] | [Dayjs, Dayjs] | null) {
    if (!value?.[0] || !value?.[1]) return;
    const start = typeof value[0] === 'string' ? dayjs(value[0]) : value[0];
    const end = typeof value[1] === 'string' ? dayjs(value[1]) : value[1];
    if (!start.isValid() || !end.isValid()) return;
    const startMonth = start.format('YYYY-MM');
    const endMonth = end.format('YYYY-MM');
    if (startMonth === props.rangeStartMonth && endMonth === props.rangeEndMonth) return;
    emit('rangeChange', { startMonth, endMonth });
  }

  const seriesVisible = reactive<Record<MainLineSeriesName, boolean>>(
    Object.fromEntries(MAIN_LINE_SERIES_NAMES.map((n) => [n, true])) as Record<
      MainLineSeriesName,
      boolean
    >,
  );

  function lineSwatchStyle(name: MainLineSeriesName) {
    const m = MAIN_LINE_SERIES_META[name];
    const on = seriesVisible[name];
    const c = on ? m.color : '#c9cdd4';
    const opacity = on ? 1 : 0.45;
    if (m.dashed) {
      return {
        width: '26px',
        height: '3px',
        opacity,
        border: 'none',
        // 4px 实段 + 4px 间隔，重复可见「- - -」
        background: `repeating-linear-gradient(to right, ${c} 0, ${c} 4px, transparent 4px, transparent 8px)`,
      };
    }
    return {
      width: '16px',
      height: '3px',
      opacity,
      backgroundColor: c,
      borderRadius: '1px',
    };
  }

  function toggleSeries(name: MainLineSeriesName) {
    if (seriesVisible[name]) {
      const othersOn = MAIN_LINE_SERIES_NAMES.filter((n) => n !== name && seriesVisible[n]).length;
      if (othersOn === 0) return;
    }
    seriesVisible[name] = !seriesVisible[name];
  }

  const mainLineOptions = computed(() =>
    getMainLineChartOption(seriesVisible, props.mainLineChart),
  );
</script>

<style lang="less" scoped>
  /* 默认仅灰色描边；打开面板 / 聚焦选择时出现蓝色描边（与 ant-picker-focused 同步） */
  .screen-ops-range-wrap {
    border-color: #e5e7eb;
    transition: border-color 0.15s ease;

    &:has(.ant-picker-focused) {
      border-color: #165dff;
    }
  }

  /* 外层 div 与原先「日期 + 日历图标」条一致；内层 RangePicker 去边框，避免双层描边 */
  .screen-ops-range-picker {
    width: auto;
    min-width: 200px;

    :deep(.ant-picker) {
      border: none;
      background: transparent;
      box-shadow: none;
      padding: 0;
    }

    :deep(.ant-picker-focused),
    :deep(.ant-picker:hover) {
      border: none;
      box-shadow: none;
    }

    :deep(.ant-picker-input) {
      min-width: 0;
    }

    :deep(.ant-picker-input > input) {
      min-width: 5.5em;
      font-size: 12px;
      line-height: 1.25;
      color: #4b5563;
      cursor: pointer;
      outline: none;
    }

    /* 默认 separator 左右仅 2px，与两侧月份贴得过近 */
    :deep(.ant-picker-range-separator) {
      flex-shrink: 0;
      padding: 0 10px;
      color: #6b7280;
    }

    :deep(.ant-picker-suffix) {
      margin-left: 0;
      color: #6b7280;
    }

    :deep(.ant-picker-suffix .anticon) {
      font-size: 10px;
    }

    :deep(.ant-picker-active-bar) {
      background: transparent;
      opacity: 0;
    }
  }

  .screen-ops-range-wrap:has(.ant-picker-focused) .screen-ops-range-picker {
    :deep(.ant-picker-active-bar) {
      background: #165dff;
      opacity: 0.45;
    }
  }
</style>
