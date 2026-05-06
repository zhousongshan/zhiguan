<!--
  历史经营详情 · 主指标倒置折叠表（经营监测默认大表）

  职责简述：
  - 行定义与本地 mock 矩阵见 invertedFoldableIndicatorMock（INVERTED_FOLDABLE_INDICATORS）。
  - 数值来源：父组件传入 valueMatrix，或根据 monitorId 请求 getHistoryInvertedFoldableMainApi。

  两种使用方式（互斥）：
  1) 传入 valueMatrix：不请求接口。
  2) 只传 monitorId：拉取模式，接口返回 valueMatrix。

  与 InvertedFoldableTransposedTable 的关系：
  - 本组件内置同一套「时间列展开 + 涨跌副行」逻辑，但行定义写死为 INVERTED_FOLDABLE_INDICATORS；
  - 资产负债表 / 利润表 / 现金流等复用 TransposedTable + 各自 mock 行定义。
  - 分组行 rowKey 与各行的 groupMatrixKey 一致；本表分组行周期列为占位，不读取 valueMatrix。

  技术选型：使用 ant-design-vue Table（ATable）而非 BasicTable，避免分页/请求封装与动态列冲突。
  布局：指标为行、时间为列；年可展开为季、季可展开为月（见 invertedFoldableIndicatorPeriods）。

  模板顺序：拉取中 → Loading；失败 → 文案；否则 → ATable。
-->
<template>
  <!-- 外层占满容器宽度，横向滚动由 Table scroll.x 承担 -->
  <div ref="tableWrapRef" class="bm-inv-table-wrap">
    <!-- 仅拉取模式且请求进行中 -->
    <InvertedFoldableTableLoading v-if="fetchMode && loading" />
    <template v-else>
      <div v-if="showFetchError" class="bm-inv-fetch-msg">{{ errorText }}</div>
      <!-- 非错误分支：主指标倒置折叠表（内置行定义） -->
      <ATable
        v-else-if="showTable"
        class="bm-inv-table"
        :columns="tableColumns"
        :data-source="tableRows"
        :pagination="false"
        :scroll="tableScroll"
        row-key="rowKey"
        :row-class-name="rowClassName"
        bordered
        size="small"
      >
      <!--
        单元格渲染：分组行仅首列显示分组名，周期列用占位保持格线；
        数据行首列指标名，周期列主值+涨跌副行。
      -->
      <template #bodyCell="{ column, record }">
        <template v-if="isGroupRow(record)">
          <template v-if="column.key === 'indicator'">
            <span class="bm-inv-group-name">{{ record.groupName }}</span>
          </template>
          <template v-else-if="isPeriodColumn(column)">
            <span class="bm-inv-group-cell-fill" aria-hidden="true">&nbsp;</span>
          </template>
        </template>
        <template v-else>
          <template v-if="column.key === 'indicator'">
            {{ record.indicatorTitle }}
          </template>
          <template v-else-if="isPeriodColumn(column)">
            <!-- v-for 单次求值，避免模板内多次调用 periodCellView -->
            <template v-for="pv in [periodCellViewForBody(record, column.periodId)]" :key="pv.key">
              <div class="bm-inv-cell-inner">
                <div class="bm-inv-main">{{ pv.mainText }}</div>
                <div v-if="pv.delta" class="bm-inv-delta" :class="pv.delta.cls">
                  {{ pv.delta.text }}
                </div>
              </div>
            </template>
          </template>
        </template>
      </template>
      <!--
        表头：指标名列纯文本；周期列可展开的使用按钮+AntD 行展开同款图标类名；
        月报列不可展开，用纯文本避免无意义可点击区域。
      -->
      <template #headerCell="{ column }">
        <template v-if="column.key === 'indicator'">
          {{ column.title }}
        </template>
        <template v-else-if="isPeriodColumn(column)">
          <button
            v-if="column.expandable"
            type="button"
            class="bm-inv-head-btn is-expandable"
            :aria-expanded="isPeriodExpanded(column.periodId)"
            :aria-label="`${column.title}，${isPeriodExpanded(column.periodId) ? '已展开' : '已折叠'}`"
            @click.prevent="handlePeriodActivate(column.periodId)"
          >
            <span class="bm-inv-head-btn-text">{{ column.title }}</span>
            <!-- 复用全局 ant-table-row-expand-icon 样式；外层固定槽位避免旋转时撑动布局 -->
            <span class="bm-inv-head-expand-slot" aria-hidden="true">
              <span
                class="ant-table-row-expand-icon"
                :class="{
                  'ant-table-row-expand-icon-collapsed': !isPeriodExpanded(column.periodId),
                }"
              ></span>
            </span>
          </button>
          <span v-else class="bm-inv-head-plain">{{ column.title }}</span>
        </template>
      </template>
    </ATable>
    </template>
  </div>
</template>

<script lang="ts" setup>
  /**
   * 脚本说明：
   * - expanded：哪些周期 id 处于展开（Set），驱动 buildVisiblePeriods。
   * - flashingPeriodIds：新出现的 periodId + 本次点击展开的年/季 id，驱动列头/单元格短时高亮动画。
   * - tableColumns：首列固定左对齐 + 动态周期列（来自 visiblePeriods）。
   * - tableRows：分组占位行 + 指标行，分组行勿用首列 colSpan=总列数（与 fixed 列冲突）。
   */
  import { Table as ATable } from 'ant-design-vue';
  import type { ColumnType } from 'ant-design-vue/es/table/interface';
  import { computed, onBeforeUnmount, ref } from 'vue';
  import { getHistoryInvertedFoldableMainApi } from '@/api/business-monitor';
  import {
    INVERTED_FOLDABLE_INDICATORS,
    INVERTED_FOLDABLE_VALUE_MATRIX,
  } from '../invertedFoldableIndicatorMock';
  import { useInvertedFoldableValueMatrix } from '../useInvertedFoldableValueMatrix';
  import {
    indicatorGroupSectionKey,
    indicatorGroupMatrixRowKey,
    type IndicatorDef,
    type ValueMatrix,
  } from '../invertedFoldableIndicatorTypes';
  import { buildVisiblePeriods, togglePeriodExpanded } from '../invertedFoldableIndicatorPeriods';
  import {
    useInvertedFoldableTableHeaderBodySync,
    useInvertedFoldableTableScrollProps,
    useInvertedFoldableTableScrollY,
  } from '../invertedFoldableTableScroll';
  import InvertedFoldableTableLoading from './InvertedFoldableTableLoading.vue';

  defineOptions({ name: 'InvertedFoldableIndicatorTable' });

  const props = withDefaults(
    defineProps<{
      /** 显式覆盖矩阵（不走请求） */
      valueMatrix?: ValueMatrix;
      /** 经营监测企业 id；传入时请求接口拉取矩阵 */
      monitorId?: string;
    }>(),
    {
      valueMatrix: undefined,
      monitorId: undefined,
    },
  );

  /** 有 monitorId 且父组件未直接传入矩阵时走接口 */
  const fetchMode = computed(() => !!props.monitorId && props.valueMatrix === undefined);

  const { loading, errorText, valueMatrix: fetchedMatrix } = useInvertedFoldableValueMatrix(
    () => props.monitorId ?? '',
    () => fetchMode.value,
    getHistoryInvertedFoldableMainApi,
  );

  /** 拉取失败且已结束 loading 时展示错误文案 */
  const showFetchError = computed(
    () => fetchMode.value && !!errorText.value && !loading.value,
  );

  /** 非错误且（非拉取模式或已结束 loading）时可渲染表格 */
  const showTable = computed(
    () => !showFetchError.value && (!fetchMode.value || !loading.value),
  );

  /** 实际使用的矩阵：props → 接口成功 → 无 monitorId 用 mock；有 monitorId 未拿到数据用 {} */
  const matrix = computed<ValueMatrix>(() => {
    if (props.valueMatrix) return props.valueMatrix;
    if (fetchedMatrix.value) return fetchedMatrix.value;
    if (!props.monitorId) return INVERTED_FOLDABLE_VALUE_MATRIX;
    return {};
  });

  const tableWrapRef = ref<HTMLElement | null>(null);

  /** 当前展开的周期 id（年、季）；收起时 togglePeriodExpanded 会清掉子前缀 id。 */
  const expanded = ref(new Set<string>());

  /** 本次展开后「新出现」的 periodId，用于列高亮淡出；动画结束后清空。 */
  const flashingPeriodIds = ref(new Set<string>());

  /** 高亮结束定时器，快速连点或卸载时需清理。 */
  let flashClearTimer: ReturnType<typeof setTimeout> | undefined;

  /** 与 CSS 动画时长对齐，略长于 keyframes 以便 forwards 生效后再清 class。 */
  const FLASH_CLEAR_MS = 1100;

  /** 由展开状态推导当前应显示的从左到右时间列。 */
  const visiblePeriods = computed(() => buildVisiblePeriods(expanded.value));

  /** 指标 key -> 定义，用于 formatMain 与 periodCellView。 */
  const indicatorDefMap = computed(() => {
    const m = new Map<string, IndicatorDef>();
    for (const d of INVERTED_FOLDABLE_INDICATORS) {
      m.set(d.key, d);
    }
    return m;
  });

  /** 首列 220 + 每列约 132，保证横向出现滚动条而非压扁列。 */
  const tableScrollX = computed(() => 220 + visiblePeriods.value.length * 132);

  /** 纵向：表体可滚动高度，使 thead 相对表格固定（见 invertedFoldableTableScroll） */
  const tableScrollY = useInvertedFoldableTableScrollY();
  const tableScroll = useInvertedFoldableTableScrollProps(tableScrollX, tableScrollY);
  useInvertedFoldableTableHeaderBodySync(tableWrapRef, tableScrollX);

  /** 某周期 id 是否在 expanded 集合中。 */
  function isPeriodExpanded(periodId: string) {
    return expanded.value.has(periodId);
  }

  type GroupRow = { rowType: 'group'; rowKey: string; groupName: string };
  type IndicatorRow = {
    rowType: 'indicator';
    rowKey: string;
    indicatorKey: string;
    indicatorTitle: string;
  };
  type TableRow = GroupRow | IndicatorRow;

  /**
   * 周期列在 ant-design-vue 插槽里被推断为 ColumnType，默认无 periodId；
   * 此处收窄，便于模板中安全访问 periodId / expandable。
   */
  type PeriodTableColumn = ColumnType<TableRow> & {
    periodId: string;
    expandable: boolean;
  };

  /** 类型守卫：是否为分组行。 */
  function isGroupRow(record: unknown): record is GroupRow {
    return (
      typeof record === 'object' && record !== null && (record as TableRow).rowType === 'group'
    );
  }

  /** 类型守卫：是否为带 periodId 的周期列配置。 */
  function isPeriodColumn(column: unknown): column is PeriodTableColumn {
    if (!column || typeof column !== 'object') return false;
    const c = column as Record<string, unknown>;
    return typeof c.periodId === 'string' && typeof c.expandable === 'boolean';
  }

  /** bodyCell 里 record 为 unknown，收窄后再算单元格展示。 */
  function periodCellViewForBody(record: unknown, periodId: string) {
    return periodCellView(record as IndicatorRow, periodId);
  }

  /** 按 INVERTED_FOLDABLE_INDICATORS 顺序插入分组行与指标行。 */
  const tableRows = computed<TableRow[]>(() => {
    const rows: TableRow[] = [];
    let lastSectionKey = '';
    for (const ind of INVERTED_FOLDABLE_INDICATORS) {
      const sectionKey = indicatorGroupSectionKey(ind);
      if (sectionKey !== lastSectionKey) {
        rows.push({
          rowType: 'group',
          rowKey: indicatorGroupMatrixRowKey(ind),
          groupName: ind.group,
        });
        lastSectionKey = sectionKey;
      }
      rows.push({
        rowType: 'indicator',
        rowKey: ind.key,
        indicatorKey: ind.key,
        indicatorTitle: ind.title,
      });
    }
    return rows;
  });

  function getIndicatorDef(key: string): IndicatorDef {
    return indicatorDefMap.value.get(key)!;
  }

  function getMatrixCell(indicatorKey: string, periodId: string) {
    return matrix.value[indicatorKey]?.[periodId] ?? { main: null, deltaPct: null };
  }

  /**
   * 表头点击：切换展开并写回新 Set；若出现新列则记入 flashingPeriodIds 触发短时高亮。
   * 收起时通常无新列，不闪；连点时重置定时器，仅保留最近一次展开的新列。
   */
  function handlePeriodActivate(periodId: string) {
    if (flashClearTimer !== undefined) {
      clearTimeout(flashClearTimer);
      flashClearTimer = undefined;
    }
    const prevIds = new Set(visiblePeriods.value.map((x) => x.id));
    expanded.value = togglePeriodExpanded(expanded.value, periodId);
    const nextIds = new Set(buildVisiblePeriods(expanded.value).map((x) => x.id));
    const inserted = [...nextIds].filter((id) => !prevIds.has(id));
    if (inserted.length > 0) {
      flashingPeriodIds.value = new Set([...inserted, periodId]);
      flashClearTimer = setTimeout(() => {
        flashingPeriodIds.value = new Set();
        flashClearTimer = undefined;
      }, FLASH_CLEAR_MS);
    }
  }

  onBeforeUnmount(() => {
    if (flashClearTimer !== undefined) {
      clearTimeout(flashClearTimer);
    }
  });

  /**
   * 分组行样式类：浅灰底区分块。
   * 分组行首列仅用 colSpan=1，避免与 fixed 列合并成超宽 sticky（见需求修复说明）。
   */
  function rowClassName(record: TableRow) {
    return record.rowType === 'group' ? 'bm-inv-group-row' : '';
  }

  /**
   * 列定义：首列 indicator 固定左侧；周期列 key 为 PeriodId，供 bodyCell/headerCell 识别。
   * 分组行首列 customCell 返回 colSpan:1（不再横跨整表）。
   */
  const tableColumns = computed(() => {
    const periods = visiblePeriods.value;
    const flash = flashingPeriodIds.value;

    const indicatorCol = {
      title: '指标名',
      key: 'indicator',
      fixed: 'left' as const,
      width: 220,
      customCell: (record: TableRow) => {
        if (record.rowType === 'group') {
          return { colSpan: 1 };
        }
        return {};
      },
    };

    const periodCols = periods.map((p) => {
      const isFlashing = flash.has(p.id);
      return {
        title: p.label,
        key: p.id,
        periodId: p.id,
        expandable: p.expandable,
        align: 'right' as const,
        width: 132,
        customCell: (record: TableRow) => {
          if (!isFlashing) return {};
          const cls =
            record.rowType === 'group'
              ? 'bm-inv-period-flash bm-inv-period-flash--group'
              : 'bm-inv-period-flash';
          return { class: cls };
        },
        customHeaderCell: () => {
          if (!isFlashing) return {};
          return { class: 'bm-inv-period-flash bm-inv-period-flash--head' };
        },
      };
    });

    return [indicatorCol, ...periodCols];
  });

  /** 拼主行文案 + 涨跌副行（红涨绿跌 class）。 */
  function periodCellView(record: IndicatorRow, periodId: string) {
    const def = getIndicatorDef(record.indicatorKey);
    const cell = getMatrixCell(record.indicatorKey, periodId);
    return {
      key: `${record.rowKey}|${periodId}`,
      mainText: formatMain(def, cell.main),
      delta: formatDelta(cell.deltaPct),
    };
  }

  /** 按 IndicatorFormat 拼接主值后缀。 */
  function formatMain(def: IndicatorDef, main: number | null): string {
    if (main == null) return '-';
    switch (def.format) {
      case 'amountYi':
        return `${main.toFixed(2)}亿元`;
      case 'percent':
        return `${main.toFixed(2)}%`;
      case 'yuan':
        return `${main.toFixed(2)}元`;
      case 'ratio':
        return `${main.toFixed(2)}`;
      case 'days':
        return `${main.toFixed(2)}天`;
      case 'times':
        return `${main.toFixed(2)}次`;
      default:
        return String(main);
    }
  }

  /** 副行百分比；null 不渲染；>=0 为涨（红），<0 为跌（绿）。 */
  function formatDelta(deltaPct: number | null): { text: string; cls: string } | null {
    if (deltaPct == null) return null;
    const sign = deltaPct > 0 ? '+' : '';
    const text = `${sign}${deltaPct.toFixed(2)}%`;
    const cls = deltaPct >= 0 ? 'is-up' : 'is-down';
    return { text, cls };
  }
</script>

<style lang="less" scoped>
  @import '../invertedFoldableSpinShell.less';

  .bm-inv-fetch-msg {
    padding: 24px;
    font-size: 13px;
    color: #8c8c8c;
    text-align: center;
  }

  .bm-inv-table {
    flex: 1;
    min-height: 0;

    :deep(.ant-table) {
      font-size: 13px;
    }

    :deep(.ant-table-thead > tr > th) {
      padding: 10px 8px;
      text-align: center;
    }

    :deep(.ant-table-tbody > tr > td) {
      padding: 8px;
    }

    :deep(.ant-table-header),
    :deep(.ant-table-body) {
      overflow-anchor: none;
    }
  }

  /* 分组行整行浅灰，与数据行区分 */
  :deep(tr.bm-inv-group-row > td) {
    background: #fafafa;
  }

  /* 分组行在周期列占位，保证格线高度与数据行一致 */
  .bm-inv-group-cell-fill {
    display: block;
    min-height: 1.35em;
  }

  .bm-inv-group-name {
    font-weight: 600;
    color: #262626;
  }

  /* 可展开表头：黑字、整块可点、hover 浅底、键盘焦点描边 */
  .bm-inv-head-btn {
    box-sizing: border-box;
    display: inline-flex;
    width: 100%;
    max-width: 100%;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 0;
    margin: 0;
    padding: 2px 4px;
    background: transparent;
    font: inherit;
    color: #262626;
    vertical-align: middle;
  }

  .bm-inv-head-btn-text {
    flex: 0 1 auto;
    min-width: 0;
    text-align: center;
  }

  .bm-inv-head-btn.is-expandable {
    cursor: pointer;
    border-radius: 4px;
  }

  .bm-inv-head-btn.is-expandable:hover {
    color: #000;
    background: rgb(0 0 0 / 4%);
  }

  .bm-inv-head-btn.is-expandable:focus-visible {
    outline: 2px solid #1890ff;
    outline-offset: 1px;
  }

  /* 月报等不可展开列：纯文本表头 */
  .bm-inv-head-plain {
    display: block;
    color: #262626;
  }

  .bm-inv-head-expand-slot {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
  }

  /*
   * 表头内展开图标：复用 ant-table-row-expand-icon 全局样式；
   * 覆盖 float:none，避免与表头 flex 布局冲突。
   */
  .bm-inv-head-btn .ant-table-row-expand-icon {
    float: none;
    flex-shrink: 0;
    margin-inline-start: 0;
    vertical-align: middle;
  }

  .bm-inv-cell-inner {
    line-height: 1.35;
  }

  .bm-inv-main {
    white-space: nowrap;
  }

  /* 设计约定：红涨绿跌 */
  .bm-inv-delta {
    margin-top: 2px;
    font-size: 12px;
    line-height: 1.2;
    white-space: nowrap;
  }

  .bm-inv-delta.is-up {
    color: #f5222d;
  }

  .bm-inv-delta.is-down {
    color: #52c41a;
  }

  /* 新插入列：极淡蓝色背景渐变淡出（与红涨绿跌区分，避免抢眼） */
  :deep(td.bm-inv-period-flash:not(.bm-inv-period-flash--group)) {
    animation: bm-inv-col-flash 1000ms ease-out forwards;
  }

  :deep(td.bm-inv-period-flash.bm-inv-period-flash--group) {
    animation: bm-inv-col-flash-group 1000ms ease-out forwards;
  }

  :deep(th.bm-inv-period-flash--head) {
    animation: bm-inv-col-flash 1000ms ease-out forwards;
  }

  @keyframes bm-inv-col-flash {
    from {
      background-color: rgba(174, 199, 223, 0.22);
    }

    to {
      background-color: transparent;
    }
  }

  /* 分组行周期格动画结束后回到与 bm-inv-group-row 一致的底色 */
  @keyframes bm-inv-col-flash-group {
    from {
      background-color: rgba(174, 199, 223, 0.22);
    }

    to {
      background-color: #fafafa;
    }
  }
</style>
