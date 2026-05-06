<template>
  <div
    class="screen-card mb-4 flex flex-row flex-wrap items-center gap-4 border border-gray-100 bg-white py-3 px-4"
  >
    <h3 class="shrink-0 text-sm font-bold text-gray-800">直属经营企业情况</h3>
    <div class="flex min-w-0 flex-1 flex-row flex-wrap items-center justify-around gap-4">
      <div class="flex items-center gap-3">
        <AppstoreOutlined class="text-xl text-blue-600" />
        <span class="text-[13px] text-gray-600">{{ directSubs.full.label }}</span>
        <span class="text-xl font-bold text-gray-800">{{ directSubs.full.count }}</span>
        <span class="text-xs text-gray-500">家</span>
      </div>
      <div class="hidden h-6 w-px bg-gray-200 sm:block"></div>
      <div class="flex items-center gap-3">
        <PieChartOutlined class="text-xl text-blue-600" />
        <span class="text-[13px] text-gray-600">{{ directSubs.control.label }}</span>
        <span class="text-xl font-bold text-gray-800">{{ directSubs.control.count }}</span>
        <span class="text-xs text-gray-500">家</span>
      </div>
      <div class="hidden h-6 w-px bg-gray-200 sm:block"></div>
      <div class="flex items-center gap-3">
        <BankOutlined class="text-xl text-blue-600" />
        <span class="text-[13px] text-gray-600">{{ directSubs.partial.label }}</span>
        <span class="text-xl font-bold text-gray-800">{{ directSubs.partial.count }}</span>
        <span class="text-xs text-gray-500">家</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { AppstoreOutlined, PieChartOutlined, BankOutlined } from '@ant-design/icons-vue';

  defineOptions({ name: 'ScreenDirectSubsBar' });

  defineProps<{
    directSubs: {
      full: { label: string; count: number };
      control: { label: string; count: number };
      partial: { label: string; count: number };
    };
  }>();
</script>
