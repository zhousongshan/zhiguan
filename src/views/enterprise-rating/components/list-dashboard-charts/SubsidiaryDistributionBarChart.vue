<template>
    <BasicEchart
    theme="light"
    :options="options"
    :height="height"
    width="100%"
    class="min-h-64"
  />
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { BasicEchart } from '@/components/Basic';
  import { buildListDashboardBarOption } from './listDashboardChartOptions';

  const props = withDefaults(
    defineProps<{
      categories: string[];
      values: number[];
      height?: string;
    }>(),
    { height: '256px' },
  );

  const options = computed(() => buildListDashboardBarOption(props.categories, props.values));

  defineOptions({ name: 'SubsidiaryDistributionBarChart' });
</script>
