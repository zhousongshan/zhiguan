<template>
  <div class="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
    <template v-for="kpi in kpis" :key="kpi.key">
      <div
        v-if="kpi.variant === 'primary'"
        class="screen-card relative min-h-[128px] overflow-hidden bg-[#0052d9] p-4 text-white"
      >
        <div class="flex items-center text-[13px] opacity-80">
          {{ kpi.title }}
        </div>
        <div class="mt-1 flex items-baseline gap-1">
          <span class="text-lg">{{ kpi.prefix }}</span>
          <span class="text-[28px] font-bold">{{ kpi.value }}</span>
          <span class="text-xs opacity-80">{{ kpi.unit }}</span>
        </div>
        <div
          v-if="kpi.yoyPercent"
          class="mt-2 flex w-fit items-center rounded-sm bg-white/10 px-1.5 text-xs"
        >
          <span class="mr-1 opacity-80">{{ kpi.yoyLabel }}</span>
          <ArrowUpOutlined v-if="kpi.yoyUp" class="mr-0.5 text-xs text-[#f53f3f]" />
          <ArrowDownOutlined v-if="kpi.yoyDown" class="mr-0.5 text-xs text-[#00b42a]" />
          <span
            class="font-medium"
            :class="kpi.yoyUp ? 'text-[#f53f3f]' : 'text-[#00b42a]'"
          >{{ kpi.yoyPercent }}</span>
        </div>
      </div>
      <div v-else class="screen-card min-h-[128px] bg-white p-4">
        <div class="flex justify-between text-[13px] text-gray-500">
          <span>{{ kpi.title }}</span>
        </div>
        <div class="mt-1 flex items-baseline gap-1 text-gray-900">
          <span class="text-base">{{ kpi.prefix }}</span>
          <span class="text-2xl font-bold">{{ kpi.value }}</span>
          <span class="text-xs text-gray-500">{{ kpi.unit }}</span>
        </div>
        <div v-if="kpi.yoyPercent" class="mt-2 flex items-center text-xs">
          <span class="mr-1 text-gray-500">{{ kpi.yoyLabel }}</span>
          <ArrowUpOutlined v-if="kpi.yoyUp" class="mr-0.5 text-xs text-[#f53f3f]" />
          <ArrowDownOutlined v-if="kpi.yoyDown" class="mr-0.5 text-xs text-[#00b42a]" />
          <span :class="kpi.yoyUp ? 'text-[#f53f3f]' : 'text-[#00b42a]'">{{ kpi.yoyPercent }}</span>
        </div>
        <div v-if="kpi.footnote" class="mt-2 text-[11px] text-gray-400">
          {{ kpi.footnote }}
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons-vue';
  import type { ScreenKpiItem } from '@/api/business-monitor/model';

  defineOptions({ name: 'ScreenKpiCards' });

  defineProps<{
    kpis: ScreenKpiItem[];
  }>();
</script>
