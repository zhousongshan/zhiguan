<template>
  <div>
    <div class="mb-5 flex items-center gap-6 text-xs text-[#8c8c8c]">
      <div class="flex items-center gap-2">
        <span class="h-[3px] w-3 bg-[#3b82f6]" />
        营业收入
      </div>
      <div class="flex items-center gap-2">
        <span class="h-3 w-3 rounded-sm bg-[#cbd5e1]" />
        净利润
      </div>
    </div>
    <div class="pointer-events-none absolute left-6 top-[64px] text-xs text-[#bfbfbf]">(万元)</div>
    <BasicEchart :options="chartOptions" height="280px" />
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import type { EChartsOption } from 'echarts';
  import { BasicEchart } from '@/components/Basic';
  import type { BusinessMonitorHistoryOperationChart } from '@/api/business-monitor/model';

  defineOptions({ name: 'HistoryOperationChart' });

  const props = defineProps<{
    payload: BusinessMonitorHistoryOperationChart;
  }>();

  const chartOptions = computed<EChartsOption>(() => {
    const p = props.payload;
    if (!p.months.length) {
      return {};
    }
    const revenue = p.revenue;
    const netProfit = p.netProfit;
    const all = [...revenue, ...netProfit];
    const rawMax = Math.max(...all, 0);
    const rawMin = Math.min(...netProfit, ...revenue, 0);
    const pad = Math.max(Math.abs(rawMax), Math.abs(rawMin)) * 0.08 || 100;
    const yMax = Math.ceil((rawMax + pad) / 100) * 100;
    const yMin = Math.floor((rawMin - pad) / 100) * 100;

    return {
      grid: {
        left: '1%',
        right: '1%',
        bottom: '12%',
        top: '10%',
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        type: 'category',
        data: p.months,
        axisLine: { lineStyle: { color: '#e8e8e8' } },
        axisTick: { show: false },
        axisLabel: {
          color: '#8c8c8c',
          fontSize: 11,
          margin: 20,
        },
      },
      yAxis: {
        type: 'value',
        min: yMin,
        max: yMax,
        splitLine: {
          lineStyle: { type: 'dashed', color: '#f0f0f0' },
        },
        axisLabel: { color: '#bfbfbf', fontSize: 11 },
      },
      dataZoom: [
        {
          type: 'slider',
          show: true,
          bottom: 0,
          height: 30,
          handleIcon:
            'path://M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4v1.3h1.3v-1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z',
          handleSize: '80%',
          handleStyle: {
            color: '#fff',
            shadowBlur: 3,
            shadowColor: 'rgba(0, 0, 0, 0.1)',
          },
          textStyle: { color: 'transparent' },
          borderColor: 'transparent',
          backgroundColor: '#f5f5f5',
          fillerColor: 'rgba(0, 0, 0, 0.05)',
          start: 0,
          end: 100,
        },
      ],
      series: [
        {
          name: '净利润',
          type: 'bar',
          barWidth: '40%',
          itemStyle: { color: '#cbd5e1' },
          data: netProfit,
        },
        {
          name: '营业收入',
          type: 'line',
          symbol: 'circle',
          symbolSize: 8,
          z: 10,
          itemStyle: {
            color: '#3b82f6',
            borderWidth: 2,
            borderColor: '#fff',
          },
          lineStyle: { width: 2, color: '#3b82f6' },
          data: revenue,
        },
      ],
    };
  });
</script>
