<!--
  历史经营详情 · 利润表（倒置折叠表格）

  职责简述：
  - 行定义（科目/分组）固定在前端：PROFIT_STATEMENT_ROWS，见 invertedFoldableProfitStatementMock。
  - 数值来源：父组件传入 valueMatrix，或根据 monitorId 请求 getHistoryInvertedFoldableProfitApi。

  两种使用方式（互斥）：
  1) 传入 valueMatrix：不请求接口。
  2) 只传 monitorId 且不传 valueMatrix：拉取模式，接口只返回 valueMatrix；行定义仍用前端常量。

  模板显示顺序：拉取中 → 加载；失败 → 错误文案；否则 → InvertedFoldableTransposedTable。
  利润表不展示「较上期变动」列，故 show-value-delta 为 false。
-->
<template>
  <div class="bm-inv-table-wrap">
    <!-- 仅拉取模式且请求进行中 -->
    <InvertedFoldableTableLoading v-if="fetchMode && loading" />
    <template v-else>
      <div v-if="showFetchError" class="bm-inv-fetch-msg">{{ errorText }}</div>
      <!-- 非错误分支：展示转置倒置折叠表 -->
      <InvertedFoldableTransposedTable
        v-else-if="showTable"
        :definitions="PROFIT_STATEMENT_ROWS"
        :value-matrix="matrix"
        :first-column-title="PROFIT_FIRST_COLUMN_TITLE"
        :show-value-delta="false"
      />
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { getHistoryInvertedFoldableProfitApi } from '@/api/business-monitor';
  import {
    PROFIT_STATEMENT_ROWS,
    PROFIT_STATEMENT_VALUE_MATRIX,
  } from '../invertedFoldableProfitStatementMock';
  import type { ValueMatrix } from '../invertedFoldableIndicatorTypes';
  import { useInvertedFoldableValueMatrix } from '../useInvertedFoldableValueMatrix';
  import InvertedFoldableTableLoading from './InvertedFoldableTableLoading.vue';
  import InvertedFoldableTransposedTable from './InvertedFoldableTransposedTable.vue';

  defineOptions({ name: 'InvertedFoldableProfitStatementTable' });

  const props = withDefaults(
    defineProps<{
      /** 若传入则优先使用，不再请求接口 */
      valueMatrix?: ValueMatrix;
      /** 有值且未传 valueMatrix 时请求历史利润表接口 */
      monitorId?: string;
    }>(),
    {
      valueMatrix: undefined,
      monitorId: undefined,
    },
  );

  /** 左上角表头：第一列为指标名，其余列为各报告期 */
  const PROFIT_FIRST_COLUMN_TITLE = '指标\\报告期';

  /** 需要 monitorId 且父组件未直接传入矩阵时，走拉取模式 */
  const fetchMode = computed(() => !!props.monitorId && props.valueMatrix === undefined);

  const { loading, errorText, valueMatrix: fetchedMatrix } = useInvertedFoldableValueMatrix(
    () => props.monitorId ?? '',
    () => fetchMode.value,
    getHistoryInvertedFoldableProfitApi,
  );

  const showFetchError = computed(
    () => fetchMode.value && !!errorText.value && !loading.value,
  );

  const showTable = computed(
    () => !showFetchError.value && (!fetchMode.value || !loading.value),
  );

  /**
   * 最终矩阵：props → 接口成功 → 无 monitorId 用本地 mock；有 monitorId 但未拿到数据用 {}。
   */
  const matrix = computed<ValueMatrix>(() => {
    if (props.valueMatrix) return props.valueMatrix;
    if (fetchedMatrix.value) return fetchedMatrix.value;
    if (!props.monitorId) return PROFIT_STATEMENT_VALUE_MATRIX;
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
