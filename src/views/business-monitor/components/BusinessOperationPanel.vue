<!--
  企业经营情况面板组件
  ================
  包含：关键指标概览、胶囊标签筛选、趋势折线图（含时间粒度切换和缩放滑块）
-->
<template>
  <div class="operation-panel" v-if="data">
    <!-- 关键指标概览区 -->
    <div class="indicators-overview">
      <div v-for="(item, index) in data.indicators" :key="index" class="indicator-card">
        <div class="indicator-label">{{ item.label }}</div>
        <div class="indicator-value">{{ item.value }}</div>
      </div>
    </div>

    <!-- 筛选标签区 -->
    <div class="capsule-tags">
      <span
        v-for="tag in data.capsuleTags"
        :key="tag.value"
        :class="['capsule-tag', { active: selectedTags.includes(tag.value) }]"
        @click="handleToggleTag(tag.value)"
      >
        {{ tag.label }}
      </span>
    </div>

    <!-- 趋势图表区 -->
    <div class="chart-section">
      <!-- 时间粒度切换器 -->
      <div class="granularity-switcher">
        <span
          v-for="g in granularityOptions"
          :key="g.value"
          :class="['granularity-item', { active: granularity === g.value }]"
          @click="handleGranularityChange(g.value)"
        >
          {{ g.label }}
        </span>
      </div>

      <!-- 图表主体 -->
      <div class="chart-body">
        <BasicEchart :options="chartOptions" height="100%" />
      </div>
    </div>

    <!-- 底部图例区 -->
    <div class="chart-legend">
      <span v-for="series in filteredSeries" :key="series.name" class="legend-item">
        <span class="legend-line" :style="{ backgroundColor: series.color }"></span>
        {{ series.name }}
      </span>
    </div>
  </div>
  <div v-else class="loading-placeholder">
    <ASpin />
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, watch } from 'vue';
  import { Spin as ASpin } from 'ant-design-vue';
  import { BasicEchart } from '@/components/Basic';
  import { mergeBasicLineOption } from '@/components/Basic/src/props';
  import type { BusinessOperationData } from '@/api/business-monitor/model';

  const props = defineProps<{
    data: BusinessOperationData | null;
  }>();

  const emit = defineEmits<{
    (e: 'granularity-change', value: 'month' | 'quarter' | 'year'): void;
  }>();

  // 时间粒度
  const granularity = ref<'month' | 'quarter' | 'year'>('month');
  const granularityOptions = [
    { label: '月度', value: 'month' as const },
    { label: '季度', value: 'quarter' as const },
    { label: '年度', value: 'year' as const },
  ];

  // 选中的标签
  const selectedTags = ref<string[]>([]);

  // 初始化选中标签
  watch(
    () => props.data,
    (val) => {
      if (val?.defaultSelectedTags) {
        selectedTags.value = [...val.defaultSelectedTags];
      }
    },
    { immediate: true },
  );

  // 切换标签
  function handleToggleTag(value: string) {
    const idx = selectedTags.value.indexOf(value);
    if (idx > -1) {
      selectedTags.value.splice(idx, 1);
    } else {
      selectedTags.value.push(value);
    }
  }

  // 切换时间粒度
  function handleGranularityChange(value: 'month' | 'quarter' | 'year') {
    granularity.value = value;
    emit('granularity-change', value);
  }

  // 根据选中标签过滤的系列
  const filteredSeries = computed(() => {
    if (!props.data) return [];
    return props.data.chartSeries.filter((s) => s.key && selectedTags.value.includes(s.key));
  });

  // 动态 Y 轴范围
  const yAxisRange = computed(() => {
    const series = filteredSeries.value;
    if (!series.length) return { min: undefined, max: undefined };
    const allValues = series.flatMap((s) => s.data as number[]).filter((v) => v != null);
    if (!allValues.length) return { min: undefined, max: undefined };
    const minVal = Math.min(...allValues);
    const maxVal = Math.max(...allValues);
    const padding = (maxVal - minVal) * 0.15 || 100;
    return {
      min: Math.floor((minVal - padding) / 100) * 100,
      max: Math.ceil((maxVal + padding) / 100) * 100,
    };
  });

  // 折线图配置
  const chartOptions = computed(() => {
    if (!props.data) return {};
    const series = filteredSeries.value;
    return mergeBasicLineOption({
      legend: {
        show: false,
      },
      grid: {
        top: 40,
        bottom: 60,
        left: 60,
        right: 60,
      },
      xAxis: {
        data: props.data.chartXAxis,
        axisLabel: {
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        name: '万元',
        min: yAxisRange.value.min,
        max: yAxisRange.value.max,
        splitLine: {
          lineStyle: {
            type: 'dashed',
          },
        },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff',
        borderColor: '#e8e8e8',
        borderWidth: 1,
        textStyle: {
          color: '#333',
        },
        formatter: (params) => {
          if (!Array.isArray(params) || params.length === 0) return '';
          const title = params[0].axisValue;
          let html = `<div style="font-size:12px;color:#8c8c8c;margin-bottom:4px">${title}</div>`;
          params.forEach((p) => {
            html += `<div style="display:flex;align-items:center;gap:6px;margin:2px 0">
              <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.color}"></span>
              <span style="font-size:13px">${p.seriesName}</span>
              <span style="font-size:13px;font-weight:500;margin-left:auto">${p.value}万元</span>
            </div>`;
          });
          return html;
        },
      },
      dataZoom: [
        {
          type: 'slider',
          bottom: 10,
          height: 20,
          start: 0,
          end: 100,
          handleSize: '100%',
          handleStyle: {
            borderRadius: 10,
          },
        },
      ],
      series: series.map((s) => ({
        name: s.name,
        type: 'line' as const,
        data: s.data,
        smooth: true,
        itemStyle: {
          color: s.color,
        },
        lineStyle: {
          color: s.color,
          width: 2,
        },
        symbol: 'circle',
        symbolSize: 6,
      })),
    });
  });
</script>

<style lang="less" scoped>
  .operation-panel {
    // 关键指标概览
    .indicators-overview {
      display: flex;
      gap: 16px;
      margin-bottom: 20px;

      .indicator-card {
        flex: 1;
        text-align: center;

        .indicator-label {
          margin-bottom: 6px;
          color: #8c8c8c;
          font-size: 12px;
        }

        .indicator-value {
          color: #1f2937;
          font-size: 20px;
          font-weight: 600;
        }
      }
    }

    // 胶囊标签区
    .capsule-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;

      .capsule-tag {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 30px;
        padding: 0 14px;
        transition: all 0.2s;
        border: 1px solid #d9d9d9;
        border-radius: 15px;
        background: #fff;
        color: #8c8c8c;
        font-size: 12px;
        cursor: pointer;

        &:hover {
          border-color: #1890ff;
          color: #1890ff;
        }

        &.active {
          border-color: #1890ff;
          background: #e6f7ff;
          color: #1890ff;
        }
      }
    }

    // 图表区域
    .chart-section {
      position: relative;
      margin-bottom: 12px;

      .granularity-switcher {
        display: flex;
        gap: 16px;
        justify-content: flex-end;
        margin-bottom: 8px;

        .granularity-item {
          transition: color 0.2s;
          color: #8c8c8c;
          font-size: 13px;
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

      .chart-body {
        height: 260px;
      }
    }

    // 底部图例
    .chart-legend {
      display: flex;
      gap: 24px;
      justify-content: center;

      .legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: #595959;
        font-size: 12px;

        .legend-line {
          display: inline-block;
          width: 16px;
          height: 2px;
          border-radius: 1px;
        }
      }
    }
  }

  .loading-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400px;
  }
</style>
