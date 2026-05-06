<template>
  <div class="enterprise-rating-history-page">
    <div class="history-spin-root">
      <ASpin :spinning="loading" tip="加载中...">
        <div class="history-spin-body">
          <div class="history-header">
            <div class="mb-4">
              <PageBackBreadcrumb
                root-label="项目管理评价"
                :root-to="{ name: 'EnterpriseRatingList' }"
                :segments="[{ label: '历史评分评级' }]"
              />
            </div>

            <div class="flex items-start justify-between gap-6">
              <div>
                <h1 class="mb-3 text-xl font-bold text-gray-900">{{ topItem.name || '-' }}</h1>
                <div class="mb-2 flex items-center gap-2">
                  <span class="text-sm font-semibold">
                    最新经营评级（{{ topItem.latestQuarter || '-' }}）
                  </span>
                  <RatingLevelTag  :level="topRatingKind" />
                  <!-- <span v-else-if="!topItem.latestRating">-</span>
                  <span v-else :style="RATING_LEVEL_TAG_FALLBACK_STYLE">{{
                    topItem.latestRating
                  }}</span> -->
                </div>
                <p class="max-w-[1100px] text-[13px] leading-relaxed text-gray-500">
                  <template v-if="summaryParts.lead">
                    <span class="font-medium text-gray-700">{{ summaryParts.lead }}</span>
                    <span>{{ summaryParts.rest }}</span>
                  </template>
                  <template v-else>{{ summaryParts.rest }}</template>
                </p>
              </div>
              <RouterLink
                v-if="topItem.reportId"
                :to="{
                  name: 'EnterpriseRatingDetail',
                  params: { enterpriseId: topItem.enterpriseId, period: topItem.reportId },
                }"
                class="mt-6 flex shrink-0 items-center text-[15px] text-blue-500 hover:text-blue-600 hover:underline"
              >
                详情
                <DoubleRightOutlined class="ml-1 text-[10px]" />
              </RouterLink>
            </div>
          </div>

          <div class="history-scroll">
            <div class="history-table-card">
              <div class="history-table-card-head">
                <div class="flex space-x-8">
                  <span class="py-4 text-sm font-500"> 过往评级情况 </span>
                </div>
              </div>

              <div class="enterprise-rating-history-table-wrap relative px-2 pb-4 pt-2">
                <BasicTable
                  class="enterprise-rating-history-table"
                  :columns="columns"
                  :locale="{ emptyText: '暂无历史评级数据' }"
                  @register="registerTable"
                  @fetch-error="handleFetchError"
                  @row-click="handleRowClick"
                />
              </div>
            </div>
          </div>
        </div>
      </ASpin>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, reactive, ref, watch } from 'vue';
  import { useRoute, useRouter, RouterLink } from 'vue-router';
  import { Spin as ASpin } from 'ant-design-vue';
  import { DoubleRightOutlined } from '@ant-design/icons-vue';
  import { BasicTable, useTable } from '@/components/Table';
  import { getEnterpriseRatingHistoryApi,getEnterpriseRatingDetailApi } from '@/api/enterprise-rating';
  import type { EnterpriseRatingHistoryItem } from '@/api/enterprise-rating/model';
  import { useMessage } from '@/hooks/web/useMessage';
  import { PageBackBreadcrumb } from '@/components/Page';
  
  import {
    RATING_LEVEL_TAG_LABEL,
    parseRatingLevelTagKind,
    type RatingLevelTagKind,
    RatingLevelTag,
  } from '@/components/RatingLevelTag';
  import { getHistoryColumns } from './data';

  defineOptions({
    name: 'EnterpriseRatingHistory',
  });

  const route = useRoute();
  const router = useRouter();
  const { createMessage } = useMessage();

  /** 与表格同一套请求：首屏与 reload 时顶栏蒙层与表格 loading 同步 */
  const loading = ref(true);

  /** 接口 list 第 0 条同步到此，供顶栏展示 */
  const topItem = reactive({
    enterpriseId: '',
    reportId: '',
    name: '',
    latestQuarter: '',
    latestRating: '',
    latestSummary: '',
    /** 顶栏标签用评级种类（与 egGrade 同步），须在 reactive 初始化中声明以保证依赖收集 */
    topRatingKind: '',
    id: '',
  });

  function resetTopItem() {
    topItem.enterpriseId = '';
    topItem.reportId = '';
    topItem.name = '';
    topItem.latestQuarter = '';
    topItem.latestRating = '';
    topItem.latestSummary = '';
    topItem.topRatingKind = '';
    topItem.id = '';
  }

  function syncTopItemFromFirstRow(row: Partial<EnterpriseRatingHistoryItem>) {
    topItem.enterpriseId = row.enterpriseId ?? '';
    topItem.reportId = row.quarterCycle ?? '';
    topItem.name = row.eiName ?? '';
    topItem.latestQuarter =row.quarterCycle;
    topItem.latestRating = String(row.businessRating ?? row.businessRatings ?? '');
    topItem.latestSummary = (row.egCoreBusinessProblems ?? []).join('');
    const gradeRaw = row.businessRating;
    topItem.topRatingKind = gradeRaw != null ? String(gradeRaw) : '';
    topItem.id = row.id ?? '';
  }

  function getEnterpriseId() {
    return String(route.params.id || 'er-001');
  }

  const topRatingKind = computed((): RatingLevelTagKind | null => {
    const r = topItem.topRatingKind?.trim();
    if (!r) return null;
    return parseRatingLevelTagKind(RATING_LEVEL_TAG_LABEL[r]);
  });

  const summaryParts = computed(() => {
    const s = topItem.latestSummary;
    if (!s || s === '-') {
      return { lead: '', rest: '-' };
    }
    const i = s.indexOf('。');
    if (i === -1) {
      return { lead: '', rest: s };
    }
    return {
      lead: s.slice(0, i + 1),
      rest: s.slice(i + 1),
    };
  });

  const columns = ref(getHistoryColumns(getEnterpriseId));

  const [registerTable, { reload }] = useTable({
    rowKey: 'id',
    api: getEnterpriseRatingHistoryApi,
    immediate: true,
    useSearchForm: false,
    showTableSetting: false,
    bordered: false,
    striped: false,
    canResize: false,
    clickToRowSelect: false,
    fetchSetting: {
      listField: 'list',
      totalField: 'total',
    },
    beforeFetch: (params) => {
      loading.value = true;
      const p = { ...(params as Record<string, unknown>) };
  
      if (p.current != null) {
        p.page = p.current;
        delete p.current;
      }
      p.enterpriseId = getEnterpriseId();
      return p;
    },
    afterFetch:async (list) => {
      const rows = (list || []) as EnterpriseRatingHistoryItem[];
      if (!rows.length) {
        resetTopItem();
        loading.value = false;
        return [];
      }
      // syncTopItemFromFirstRow(rows[0]);
      const detail = await getEnterpriseRatingDetailApi({ id: getEnterpriseId() });
      syncTopItemFromFirstRow(detail.gradeDetail ?? {});
      loading.value = false;
      return rows;
    },
    pagination: {
      pageSize: 10,
      showSizeChanger: false,
      showQuickJumper: true,
      showTotal: (total: number) => `共 ${total} 项数据`,
    },
  });

  function handleFetchError() {
    loading.value = false;
    createMessage.error('历史评级数据加载失败');
  }

  function handleRowClick(record: EnterpriseRatingHistoryItem) {
    const eid = getEnterpriseId();
    if (!eid || !record.id) return;
    router.push({
      name: 'EnterpriseRatingDetail',
      params: { id: eid, period: record.egQuarterCycle },
      query: { id: record.id },
    });
  }

  watch(
    () => route.params.id,
    () => {
      reload();
    },
  );
</script>

<style lang="less" scoped>
  /* 与 enterprise-archive/detail、enterprise-rating/detail 一致：顶栏不随内容滚动，仅下方区域滚动 */
  .enterprise-rating-history-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    background: #f6f7f9;
  }

  .history-spin-root {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;

    :deep(.ant-spin-nested-loading) {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
    }

    :deep(.ant-spin-container) {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 168px;
    }
  }

  .history-spin-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  .history-header {
    flex-shrink: 0;
    border-bottom: 1px solid #e5e7eb;
    background: #fff;
    padding: 12px 24px;
  }

  .history-scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  .history-table-card {
    margin: 24px;
    border-radius: 2px;
    border: 1px solid #f3f4f6;
    background: #fff;
    box-shadow: 0 1px 2px 0 rgb(0 0 0 / 5%);
  }

  .history-table-card-head {
    border-bottom: 1px solid #f3f4f6;
    padding-inline: 24px;
  }

  /* 用 Less 固定 min-height：Tailwind 任意值 min-h-[420px] 可能未被扫描进产物，导致不生效 */
  .enterprise-rating-history-table-wrap {
    min-height: 420px;
    box-sizing: border-box;

    /* BasicTable 根节点，避免仅表格内容区变高而外层仍显矮 */
    :deep([class*='-basic-table']) {
      min-height: 400px;
    }

    :deep(.ant-spin-nested-loading) {
      min-height: 400px;
    }

    :deep(.ant-spin-container) {
      min-height: inherit;
    }
  }

  .enterprise-rating-history-table {
    :deep(.ant-table-thead > tr > th) {
      background: #fafafa !important;
      border-bottom: 1px solid #f0f0f0 !important;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      padding: 16px;
    }

    :deep(.ant-table-tbody > tr > td) {
      font-size: 13px;
      color: #374151;
      padding: 20px 16px;
      border-bottom: 1px solid #f9fafb;
    }

    :deep(.ant-table-tbody > tr) {
      cursor: pointer;
    }

    :deep(.ant-table-tbody > tr:hover > td) {
      background: #f9fafb !important;
    }

    :deep(.ant-table) {
      background: transparent;
    }

    :deep(.ant-table-container) {
      border-inline-start: none !important;
      border-top: none !important;
    }

    :deep(.ant-pagination) {
      margin: 0;
      padding: 16px 8px 8px;
      border-top: 1px solid #f9fafb;
    }
  }
</style>
