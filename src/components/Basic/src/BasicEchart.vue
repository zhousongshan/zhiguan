<template>
  <div ref="chartRef" :style="getStyles"></div>
</template>

<script setup lang="ts">
  import { ref, watch, computed, nextTick, type PropType } from 'vue';

  import { useECharts } from '@/hooks/web/useECharts';

  const props = defineProps({
    // 宽度
    width: {
      type: String,
      default: '100%',
    },
    // 高度
    height: {
      type: String,
      default: '400px',
    },
    // echarts配置项
    options: {
      type: Object,
      default: () => ({}),
    },
    // echarts 主题
    theme: {
      type: String as PropType<'light' | 'dark' | 'default'>,
      default: 'default',
    },
  });

  const chartRef = ref();
  const chart = useECharts(chartRef, props.theme);

  const getStyles = computed(() => {
    return {
      width: props.width,
      height: props.height,
    };
  });

  // 每次数据变化时重新渲染
  watch(
    () => props.options,
    () => {
      chart.setOptions(props.options);
    },
    {
      deep: true,
      immediate: true,
    },
  );

  watch(
    () => [props.width, props.height],
    () => {
      // 需要等待 dom 更新后 resize 否则图表不会变化
      nextTick(() => {
        chart.resize();
      });
    },
  );

  defineExpose({
    ...chart,
  });
</script>
