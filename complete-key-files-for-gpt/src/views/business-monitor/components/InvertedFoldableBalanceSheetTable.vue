<!--
  历史经营详情 · 资产负债表（倒置折叠表格）

  职责简述：
  - 行定义（科目/分组）固定在前端：BALANCE_SHEET_ROWS，见 invertedFoldableBalanceSheetMock。
  - 单元格数值来自两种来源之一：父组件传入 valueMatrix，或根据 monitorId 请求接口。

  两种使用方式（互斥）：
  1) 传入 valueMatrix：不请求接口，直接展示该矩阵（用于本地预览或父级已拉好数据）。
  2) 只传 monitorId 且不传 valueMatrix：进入「拉取模式」，用 useInvertedFoldableValueMatrix 调
     getHistoryInvertedFoldableBalanceSheetApi，只拿到 valueMatrix；行定义仍用前端常量。

  模板显示顺序：拉取中 → 加载；拉取失败且无加载中 → 错误文案；否则 → 表格。
  资产负债表不展示「较上期变动」列，故 show-value-delta 为 false。
-->
<template>
  <div class="bm-inv-table-wrap">
    <!-- 仅「拉取模式」且请求进行中时显示骨架/加载态 -->
    <InvertedFoldableTableLoading v-if="fetchMode && loading" />
    <template v-else>
      <!-- 拉取失败且已结束 loading：展示错误信息，不渲染表格 -->
      <div v-if="showFetchError" class="bm-inv-fetch-msg">{{ errorText }}</div>
      <!-- 非加载失败分支：展示转置后的倒置折叠表 -->
      <InvertedFoldableTransposedTable
        v-else-if="showTable"
        :definitions="BALANCE_SHEET_ROWS"
        :value-matrix="matrix"
        :first-column-title="BALANCE_SHEET_FIRST_COLUMN_TITLE"
        :show-value-delta="false"
      />
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { getHistoryInvertedFoldableBalanceSheetApi } from '@/api/business-monitor';
  import {
    BALANCE_SHEET_ROWS,
    BALANCE_SHEET_VALUE_MATRIX,
  } from '../invertedFoldableBalanceSheetMock';
  import type { ValueMatrix } from '../invertedFoldableIndicatorTypes';
  import { useInvertedFoldableValueMatrix } from '../useInvertedFoldableValueMatrix';
  import InvertedFoldableTableLoading from './InvertedFoldableTableLoading.vue';
  import InvertedFoldableTransposedTable from './InvertedFoldableTransposedTable.vue';

  defineOptions({ name: 'InvertedFoldableBalanceSheetTable' });

  const props = withDefaults(
    defineProps<{
      /** 若传入，则优先使用，不再走接口（与 monitorId 二选一的数据来源） */
      valueMatrix?: ValueMatrix;
      /** 有值且未传 valueMatrix 时，会请求历史资产负债表接口拉取矩阵 */
      monitorId?: string;
    }>(),
    {
      valueMatrix: undefined,
      monitorId: undefined,
    },
  );

  /** 左上角表头：第一列是指标名，其余列为各报告期 */
  const BALANCE_SHEET_FIRST_COLUMN_TITLE = '指标\\报告期';

  /**
   * 是否处于「拉取模式」：需要 monitorId，且父组件没有把矩阵直接塞进来。
   * 此时 composable 会 watch monitorId 并调用接口；若只传 valueMatrix 则不会请求。
   */
  const fetchMode = computed(() => !!props.monitorId && props.valueMatrix === undefined);

  const { loading, errorText, valueMatrix: fetchedMatrix } = useInvertedFoldableValueMatrix(
    () => props.monitorId ?? '',
    () => fetchMode.value,
    getHistoryInvertedFoldableBalanceSheetApi,
  );

  /** 仅在拉取模式下且请求结束仍有错误文案时展示错误（与 loading 互斥） */
  const showFetchError = computed(
    () => fetchMode.value && !!errorText.value && !loading.value,
  );

  /**
   * 是否可渲染表格：
   * - 非拉取模式：始终可渲染（除非上面已被其它逻辑覆盖，这里用 mock 或传入矩阵）；
   * - 拉取模式：需等 loading 结束，且不是 showFetchError 那条分支。
   */
  const showTable = computed(
    () => !showFetchError.value && (!fetchMode.value || !loading.value),
  );

  /**
   * 最终交给表格的数值矩阵，优先级：
   * 1) props.valueMatrix — 父组件显式传入；
   * 2) fetchedMatrix — 接口返回（拉取模式成功时）；
   * 3) 无 monitorId — 开发/演示用本地 BALANCE_SHEET_VALUE_MATRIX；
   * 4) 有 monitorId 但拉取尚未成功或失败 — 空对象 {}，避免用错旧 mock。
   */
  const matrix = computed<ValueMatrix>(() => {
    if (props.valueMatrix) return props.valueMatrix;
    if (fetchedMatrix.value) return fetchedMatrix.value;
    if (!props.monitorId) return BALANCE_SHEET_VALUE_MATRIX;
    return {};
  });
</script>

<style lang="less" scoped>
  @import '../invertedFoldableSpinShell.less';

  .bm-inv-fetch-msg {
    padding: 24px;
    font-size: 13px;
    color: #8c8c8c;
    text-align: center;
  }
</style>
