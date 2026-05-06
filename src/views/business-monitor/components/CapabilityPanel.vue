<!--
  能力分析面板组件
  ================
  左侧：进度条指标数据
  右侧：折线图 + Alert 提示
-->
<template>
  <div class="capability-panel" v-if="data">
    <div class="panel-left">
      <div v-for="(indicator, index) in data.indicators" :key="index" class="indicator-item">
        <div class="indicator-header">
          <div class="indicator-name">{{ indicator.name }}</div>
          <div class="indicator-value">{{ indicator.value || '-' }}</div>
        </div>
        <div class="indicator-formula">
          <span class="formula-text">{{ indicator.formula }}</span>
          <span class="formula-substitution" v-if="indicator.substitution">{{
            indicator.substitution
          }}</span>
        </div>
        <div class="indicator-progress">
          <AProgress
            :percent="indicator.progress"
            :show-info="false"
            stroke-color="#1890ff"
            :stroke-linecap="'round'"
            size="small"
          />
        </div>
      </div>
    </div>
    <div class="panel-right">
      <div class="chart-area">
        <BasicEchart :options="chartOptions" height="100%" />
      </div>
      <div class="alert-area">
        <AAlert
          :type="data.alert.type"
          :message="data.alert.title"
          :description="data.alert.content"
          show-icon
        >
          <template #icon>
            <InfoCircleFilled
              v-if="
                data.alert.type === 'error' ||
                data.alert.type === 'warning' ||
                data.alert.type === 'info'
              "
            />
            <CheckCircleFilled v-else />
          </template>
        </AAlert>
      </div>
    </div>
  </div>
  <div v-else class="loading-placeholder">
    <ASpin />
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { InfoCircleFilled, CheckCircleFilled } from '@ant-design/icons-vue';
  import { Progress as AProgress, Alert as AAlert, Spin as ASpin } from 'ant-design-vue';
  import { BasicEchart } from '@/components/Basic';
  import { mergeBasicLineOption } from '@/components/Basic/src/props';
  import type { CapabilityTabData } from '@/api/business-monitor/model';

  const props = defineProps<{
    data: CapabilityTabData | null;
  }>();

  // 折线图配置
  const chartOptions = computed(() => {
    if (!props.data) return {};
    return mergeBasicLineOption({
      title: {
        text: props.data.chartTitle,
        textStyle: {
          fontSize: 14,
          fontWeight: 500,
        },
        left: 'center',
        top: 0,
      },
      legend: {
        top: 30,
        left: 'center',
        data: props.data.chartSeries.map((s) => s.name),
      },
      grid: {
        top: 80,
        bottom: 30,
        left: 50,
        right: 20,
      },
      xAxis: {
        data: props.data.chartXAxis,
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: '{value}%',
        },
      },
      series: props.data.chartSeries.map((s) => ({
        name: s.name,
        type: 'line' as const,
        data: s.data,
        smooth: true,
        itemStyle: {
          color: s.color,
        },
        lineStyle: {
          color: s.color,
        },
      })),
    });
  });
</script>

<style lang="less" scoped>
  .capability-panel {
    display: flex;
    gap: 24px;
    min-height: 400px;

    .panel-left {
      flex: 1;
      min-width: 0;
      overflow: hidden auto;

      .indicator-item {
        margin-bottom: 4px;

        .indicator-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          margin-bottom: 4px;

          .indicator-name {
            color: #1f2937;
            font-size: 14px;
            font-weight: 500;
          }

          .indicator-value {
            margin-left: 16px;
            color: #595959;
            font-size: 18px;
            font-weight: 500;
            white-space: nowrap;
          }
        }

        .indicator-formula {
          display: flex;
          gap: 8px;
          align-items: baseline;
          margin-bottom: 6px;
          overflow: hidden;

          .formula-text,
          .formula-substitution {
            overflow: hidden;
            color: #bfbfbf;
            font-size: 12px;
            line-height: 1.4;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }

        .indicator-progress {
          :deep(.ant-progress-bg) {
            border-radius: 100px;
          }

          :deep(.ant-progress-inner) {
            border-radius: 100px;
          }
        }
      }
    }

    .panel-right {
      display: flex;
      flex: 1;
      flex-direction: column;

      .chart-area {
        flex: 1;
        min-height: 200px;
      }

      .alert-area {
        display: flex;
        align-items: flex-start;
        min-height: 100px;
        padding-top: 12px;

        :deep(.ant-alert) {
          width: 100%;
        }
      }
    }
  }

  .loading-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 300px;
  }
</style>
