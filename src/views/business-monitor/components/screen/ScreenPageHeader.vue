<template>
  <div class="mb-4 flex items-end justify-between">
    <div>
      <div class="mb-4">
        <PageBackBreadcrumb :show-root-back="false" :segments="[{ label: breadcrumbCurrent }]" />
      </div>
      <h1 class="text-xl font-bold leading-tight text-gray-900">{{ groupName }}</h1>
    </div>
    <div class="flex items-center gap-1 text-xs text-gray-500">
      {{ periodLabel }}
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { PageBackBreadcrumb } from '@/components/Page';

  defineOptions({ name: 'ScreenPageHeader' });

  defineProps<{
    breadcrumbCurrent: string;
    groupName: string;
    periodLabel: string;
  }>();
</script>
