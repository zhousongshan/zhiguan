<template>
    <BasicEchart
    theme="light"
    :options="options"
    :height="height"
    width="100%"
    class="min-h-64 overflow-visible"
  />
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { BasicEchart } from '@/components/Basic';
  import { buildListDashboardDonutOption } from './listDashboardChartOptions';
  import type { EnterpriseRatingListDashboardPieSlice } from '@/api/enterprise-rating/model';

  const props = withDefaults(
    defineProps<{
      items: EnterpriseRatingListDashboardPieSlice[];
      height?: string;
    }>(),
    { height: '256px' },
  );

  const options = computed(() => buildListDashboardDonutOption(props.items));

  defineOptions({ name: 'SubsidiaryCompositionDonutChart' });
</script>
