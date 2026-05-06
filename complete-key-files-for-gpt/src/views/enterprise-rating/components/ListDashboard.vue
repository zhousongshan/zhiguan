<!--
  评分评级列表页顶部看板 — 色值与 docs/private/项目管理评价图表2.html 一致
  （内联色为 Tailwind CDN 默认 palette，与稿中 class 对应：gray-400/700/800、blue-500）
-->
<template>
  <div class="p-5 text-[#333] mx-auto max-w-[1400px] rounded-sm border border-gray-100 bg-white shadow-sm">
    <ASpin :spinning="loading">
      <!-- 有数据：正常看板 -->
      <div v-if="dashboard" class="list-dashboard-root">
        <div class="mb-6 flex items-center">
          <h1 class="text-xl font-bold text-[#1f2937]">{{ dashboard.title }}</h1>
        </div>

        <!-- 小屏换行：默认 2 列 → sm 3 列 → lg 与稿一致 6 列 -->
        <div class="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div
            v-for="(card, idx) in dashboard.statCards"
            :key="idx"
            class="relative rounded border border-[#e8f0ff] bg-[#f7f8fa] py-5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.01)]"
          >
            <div class="mb-2 text-xs font-medium text-[#9ca3af]">{{ card.label }}</div>
            <div class="text-2xl font-bold text-[#3b82f6]">
              {{ card.value }}
              <span class="text-xs font-normal text-[#9ca3af]">{{ card.unit ?? '家' }}</span>
            </div>
          </div>
        </div>

        <!-- 与下方子企业/参股卡片同套：圆角 + 边框 + 浅阴影；内部三列大屏竖线分隔 -->
        <div
          class="mb-5 rounded-lg border border-[#e5eefb] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
        >
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-0">
            <div
              class="min-w-0 lg:border-r lg:border-[#f3f4f6] lg:pr-5"
            >
              <h2 class="mb-4 text-sm font-bold text-[#374151]">
                二级管理企业评级分布（共{{ dashboard.secondaryManagement.totalCount }}家）
              </h2>
              <SecondaryManagementBarChart
                :categories="dashboard.secondaryManagement.distribution.categories"
                :values="dashboard.secondaryManagement.distribution.values"
              />
            </div>
            <div
              class="min-w-0 lg:border-r lg:border-[#f3f4f6] lg:px-5"
            >
              <h2 class="mb-4 text-sm font-bold text-[#374151]">
                三级及以下企业评级分布（共{{ dashboard.tertiaryAndBelow.totalCount }}家）
              </h2>
              <TertiaryBelowBarChart
                :categories="dashboard.tertiaryAndBelow.distribution.categories"
                :values="dashboard.tertiaryAndBelow.distribution.values"
              />
            </div>
            <div class="min-w-0 lg:pl-5">
              <h2 class="mb-4 text-sm font-bold text-[#374151]">
                全量企业评级分布（总计 {{ dashboard.fullEnterprise.totalCount }} 家）
              </h2>
              <FullEnterpriseRoseChart :items="dashboard.fullEnterprise.rose" />
            </div>
          </div>
        </div>

        <!-- 小屏一行一卡 → md 起一行两卡并排；lg 起每卡内柱图+环形横排（一行四个图位，仍两卡一组不变） -->
        <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div
            class="rounded-lg border border-[#e5eefb] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
          >
            <div class="flex flex-col gap-4 lg:flex-row">
              <div
                class="w-full border-b border-[#f3f4f6] pb-4 lg:w-1/2 lg:border-b-0 lg:border-r lg:pr-2 lg:pb-0"
              >
                <h2 class="mb-4 text-sm font-bold text-[#374151]">
                  子企业评级分布（共 {{ dashboard.subsidiary.totalCount }} 家）
                </h2>
                <SubsidiaryDistributionBarChart
                  :categories="dashboard.subsidiary.distribution.categories"
                  :values="dashboard.subsidiary.distribution.values"
                />
              </div>
              <div class="w-full min-w-0 overflow-visible lg:w-1/2 lg:pl-2">
                <h2 class="mb-4 text-center text-sm font-bold text-[#374151]">子企业评级构成</h2>
                <SubsidiaryCompositionDonutChart :items="dashboard.subsidiary.composition" />
              </div>
            </div>
          </div>

          <div
            class="rounded-lg border border-[#e5eefb] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
          >
            <div class="flex flex-col gap-4 lg:flex-row">
              <div
                class="w-full border-b border-[#f3f4f6] pb-4 lg:w-1/2 lg:border-b-0 lg:border-r lg:pr-2 lg:pb-0"
              >
                <h2 class="mb-4 text-sm font-bold text-[#374151]">
                  参股企业评级分布（共 {{ dashboard.equityParticipation.totalCount }} 家）
                </h2>
                <EquityDistributionBarChart
                  :categories="dashboard.equityParticipation.distribution.categories"
                  :values="dashboard.equityParticipation.distribution.values"
                />
              </div>
              <div class="w-full min-w-0 overflow-visible lg:w-1/2 lg:pl-2">
                <h2 class="mb-4 text-center text-sm font-bold text-[#374151]">参股企业评级构成</h2>
                <EquityCompositionDonutChart :items="dashboard.equityParticipation.composition" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 加载中：占位高度与真实看板接近，避免图表区从 0 突然增高 -->
      <div
        v-else-if="loading"
        class="list-dashboard-skeleton animate-pulse"
        aria-hidden="true"
      >
        <div class="mb-6 h-8 w-48 rounded bg-[#eef2f6]" />
        <div class="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div
            v-for="i in 6"
            :key="i"
            class="h-[88px] rounded border border-[#e8f0ff] bg-[#f7f8fa]"
          />
        </div>
        <div
          class="mb-5 rounded-lg border border-[#e5eefb] bg-[#fafbfc] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
        >
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div v-for="i in 3" :key="i" class="min-w-0">
              <div class="mb-4 h-4 max-w-[min(100%,16rem)] rounded bg-[#e8edf3]" />
              <div class="h-64 rounded bg-[#eef4ff]/90" />
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div
            v-for="i in 2"
            :key="'sk-' + i"
            class="rounded-lg border border-[#e5eefb] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
          >
            <div class="flex flex-col gap-4 lg:flex-row">
              <div
                class="w-full border-b border-[#f3f4f6] pb-4 lg:w-1/2 lg:border-b-0 lg:border-r lg:pr-2 lg:pb-0"
              >
                <div class="mb-4 h-4 max-w-[min(100%,18rem)] rounded bg-[#e8edf3]" />
                <div class="h-64 rounded bg-[#f0f5ff]" />
              </div>
              <div class="w-full min-w-0 lg:w-1/2 lg:pl-2">
                <div class="mb-4 mx-auto h-4 w-2/3 rounded bg-[#e8edf3]" />
                <div class="h-64 rounded bg-[#f0f5ff]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ASpin>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import { Spin as ASpin } from 'ant-design-vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import { getEnterpriseRatingListDashboardApi } from '@/api/enterprise-rating';
  import type { EnterpriseRatingListDashboard } from '@/api/enterprise-rating/model';
  import SecondaryManagementBarChart from './list-dashboard-charts/SecondaryManagementBarChart.vue';
  import TertiaryBelowBarChart from './list-dashboard-charts/TertiaryBelowBarChart.vue';
  import FullEnterpriseRoseChart from './list-dashboard-charts/FullEnterpriseRoseChart.vue';
  import SubsidiaryDistributionBarChart from './list-dashboard-charts/SubsidiaryDistributionBarChart.vue';
  import SubsidiaryCompositionDonutChart from './list-dashboard-charts/SubsidiaryCompositionDonutChart.vue';
  import EquityDistributionBarChart from './list-dashboard-charts/EquityDistributionBarChart.vue';
  import EquityCompositionDonutChart from './list-dashboard-charts/EquityCompositionDonutChart.vue';

  defineOptions({
    name: 'EnterpriseRatingListDashboard',
  });

  const { createMessage } = useMessage();

  const loading = ref(false);
  const dashboard = ref<EnterpriseRatingListDashboard | null>(null);

  async function fetchDashboard() {
    loading.value = true;
    try {
      const data = await getEnterpriseRatingListDashboardApi({});
      dashboard.value = data;
    } catch {
      createMessage.error('看板数据加载失败');
      dashboard.value = null;
    } finally {
      loading.value = false;
    }
  }

  onMounted(() => {
    fetchDashboard();
  });
</script>
