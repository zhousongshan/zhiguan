<!--
  通用倒置折叠表格（无内置请求）

  职责简述：
  - 父组件传入 definitions（行/分组顺序与格式）与 valueMatrix（各指标 key × 报告期 id 的单元格）。
  - 本组件只负责：时间维展开收起、列动态插入、表头/单元格渲染、涨跌副行（可关）、新列高亮动画。

  与 InvertedFoldableIndicatorTable 的差异：
  - IndicatorTable 行定义写死为 INVERTED_FOLDABLE_INDICATORS，且自带拉取逻辑；
  - 本组件完全由 props 驱动，供资产负债 / 利润 / 现金流等表复用同一套 UI 与交互。

  行为约定：时间为列；年可展开为季、季可展开为月（buildVisiblePeriods / togglePeriodExpanded）。
-->
<template>
  <!-- 外层 flex 链见下方 style，保证卡片内高度与纵向滚动正常 -->
  <div ref="tableWrapRef" class="bm-inv-table-wrap">
    <ATable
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
        分组行：首列分组名；周期列若有 groupMatrixKey 对应矩阵数值则展示合计（如资产总计），否则占位保持格线。
        数据行：首列指标名（可二级缩进）；周期列主值 + 可选涨跌副行。
      -->
      <template #bodyCell="{ column, record }">
        <template v-if="isGroupRow(record)">
          <template v-if="column.key === 'indicator'">
            <span class="bm-inv-group-name">{{ record.groupName }}</span>
          </template>
          <template v-else-if="isPeriodColumn(column)">
            <template v-if="hasGroupPeriodValue(record, column.periodId)">
              <template
                v-for="pv in [periodCellViewForGroup(record, column.periodId)]"
                :key="pv.key"
              >
                <div class="bm-inv-cell-inner">
                  <div class="bm-inv-main">{{ pv.mainText }}</div>
                  <div v-if="pv.delta" class="bm-inv-delta" :class="pv.delta.cls">
                    {{ pv.delta.text }}
                  </div>
                </div>
              </template>
            </template>
            <span v-else class="bm-inv-group-cell-fill" aria-hidden="true">&nbsp;</span>
          </template>
        </template>
        <template v-else>
          <template v-if="column.key === 'indicator'">
            <span class="bm-inv-ind-title" :class="indicatorTitleIndentClass(record)">
              {{ record.indicatorTitle }}
            </span>
          </template>
          <template v-else-if="isPeriodColumn(column)">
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
      <!-- 周期列可展开：按钮 + 与列表一致的1. expand 图标；不可展开则为纯文本 -->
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
  </div>
</template>

<script lang="ts" setup>
  /**
   * 状态说明：
   * - expanded：已展开的时间周期 id（年/季），驱动 buildVisiblePeriods 生成从左到右的列。
   * - flashingPeriodIds：本次展开后新出现的列 id，以及本次点击展开的年/季 id，用于表头/单元格短时高亮。
   * - matrix：来自 props.valueMatrix，只读映射到各指标行与分组行（分组行 rowKey 为 groupMatrixKey）。
   */
  import { Table as ATable } from 'ant-design-vue';
  import type { ColumnType } from 'ant-design-vue/es/table/interface';
  import { computed, onBeforeUnmount, ref } from 'vue';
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

  defineOptions({ name: 'InvertedFoldableTransposedTable' });

  const props = withDefaults(
    defineProps<{
      /** 有序行定义（分组 + 数据行） */
      definitions: IndicatorDef[];
      valueMatrix: ValueMatrix;
      /** 首列表头，如「科目」「指标名」 */
      firstColumnTitle?: string;
      /** 是否展示单元格内涨跌副行（±xx.xx%）；资产负债表等场景可关闭 */
      showValueDelta?: boolean;
    }>(),
    {
      firstColumnTitle: '指标名',
      showValueDelta: true,
    },
  );

  const matrix = computed(() => props.valueMatrix);

  const tableWrapRef = ref<HTMLElement | null>(null);

  const expanded = ref(new Set<string>());
  const flashingPeriodIds = ref(new Set<string>());
  let flashClearTimer: ReturnType<typeof setTimeout> | undefined;
  const FLASH_CLEAR_MS = 1100;

  const visiblePeriods = computed(() => buildVisiblePeriods(expanded.value));

  const indicatorDefMap = computed(() => {
    const m = new Map<string, IndicatorDef>();
    for (const d of props.definitions) {
      if (!d.omitIndicatorRow) {
        m.set(d.key, d);
      }
    }
    return m;
  });

  const tableScrollX = computed(() => 220 + visiblePeriods.value.length * 132);

  const tableScrollY = useInvertedFoldableTableScrollY();
  const tableScroll = useInvertedFoldableTableScrollProps(tableScrollX, tableScrollY);
  useInvertedFoldableTableHeaderBodySync(tableWrapRef, tableScrollX);

  function isPeriodExpanded(periodId: string) {
    return expanded.value.has(periodId);
  }

  type GroupRow = { rowType: 'group'; rowKey: string; groupName: string };
  type IndicatorRow = {
    rowType: 'indicator';
    rowKey: string;
    indicatorKey: string;
    indicatorTitle: string;
    indicatorTitleIndentLevel: 1 | 2;
  };
  type TableRow = GroupRow | IndicatorRow;

  type PeriodTableColumn = ColumnType<TableRow> & {
    periodId: string;
    expandable: boolean;
  };

  function isGroupRow(record: unknown): record is GroupRow {
    return (
      typeof record === 'object' && record !== null && (record as TableRow).rowType === 'group'
    );
  }

  function isPeriodColumn(column: unknown): column is PeriodTableColumn {
    if (!column || typeof column !== 'object') return false;
    const c = column as Record<string, unknown>;
    return typeof c.periodId === 'string' && typeof c.expandable === 'boolean';
  }

  function periodCellViewForBody(record: unknown, periodId: string) {
    return periodCellView(record as IndicatorRow, periodId);
  }

  /** 分组行周期列：若 matrix 中该 groupMatrixKey 行有主值则展示（如资产负债表分组合计），否则占位。 */
  function hasGroupPeriodValue(record: GroupRow, periodId: string): boolean {
    const cell = matrix.value[record.rowKey]?.[periodId];
    return cell !== undefined && cell.main !== null;
  }

  /** 分组行默认按「亿元」展示（与设计图分组合计一致）。 */
  const GROUP_ROW_FORMAT_DEF: IndicatorDef = {
    group: '',
    groupMatrixKey: '__unused_group_format__',
    key: '__group_total__',
    title: '',
    format: 'amountYi',
  };

  function periodCellViewForGroup(record: GroupRow, periodId: string) {
    const cell = getMatrixCell(record.rowKey, periodId);
    return {
      key: `${record.rowKey}|${periodId}`,
      mainText: formatMain(GROUP_ROW_FORMAT_DEF, cell.main),
      delta: props.showValueDelta ? formatDelta(cell.deltaPct) : null,
    };
  }

  const tableRows = computed<TableRow[]>(() => {
    const rows: TableRow[] = [];
    let lastSectionKey = '';
    for (const ind of props.definitions) {
      const sectionKey = indicatorGroupSectionKey(ind);
      if (sectionKey !== lastSectionKey) {
        rows.push({
          rowType: 'group',
          rowKey: indicatorGroupMatrixRowKey(ind),
          groupName: ind.group,
        });
        lastSectionKey = sectionKey;
      }
      if (ind.omitIndicatorRow) continue;
      rows.push({
        rowType: 'indicator',
        rowKey: ind.key,
        indicatorKey: ind.key,
        indicatorTitle: ind.title,
        indicatorTitleIndentLevel: ind.titleIndentLevel ?? 1,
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
      // 新插入列要高亮；同时高亮本次点击展开的年/季表头（否则只有子列闪、父列表头不动）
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

  function rowClassName(record: TableRow) {
    return record.rowType === 'group' ? 'bm-inv-group-row' : '';
  }

  function indicatorTitleIndentClass(record: unknown) {
    if (!record || typeof record !== 'object') return '';
    const r = record as TableRow;
    if (r.rowType !== 'indicator') return '';
    return r.indicatorTitleIndentLevel === 2 ? 'bm-inv-ind-title--l2' : 'bm-inv-ind-title--l1';
  }

  const tableColumns = computed(() => {
    const periods = visiblePeriods.value;
    const flash = flashingPeriodIds.value;

    const indicatorCol = {
      title: props.firstColumnTitle,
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

  function periodCellView(record: IndicatorRow, periodId: string) {
    const def = getIndicatorDef(record.indicatorKey);
    if (def.noPeriodValues) {
      return {
        key: `${record.rowKey}|${periodId}`,
        /** 与分组占位一致，避免空单元格高度塌陷 */
        mainText: '\u00A0',
        delta: null,
      };
    }
    const cell = getMatrixCell(record.indicatorKey, periodId);
    return {
      key: `${record.rowKey}|${periodId}`,
      mainText: formatMain(def, cell.main),
      delta: props.showValueDelta ? formatDelta(cell.deltaPct) : null,
    };
  }

  function formatMain(def: IndicatorDef, main: number | null): string {
    if (main == null) return '-';
    switch (def.format) {
      case 'amountYi':
        return `${main.toFixed(2)}亿元`;
      case 'amountWan':
        return `${main.toFixed(2)}万元`;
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

  function formatDelta(deltaPct: number | null): { text: string; cls: string } | null {
    if (deltaPct == null) return null;
    const sign = deltaPct > 0 ? '+' : '';
    const text = `${sign}${deltaPct.toFixed(2)}%`;
    const cls = deltaPct >= 0 ? 'is-up' : 'is-down';
    return { text, cls };
  }
</script>

<style lang="less" scoped>
  /* 与外层 bm-inv-table-wrap（history 卡片内 flex 链）衔接，避免仅外层撑满而内层高度塌陷 */
  .bm-inv-table-wrap {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    width: 100%;
    min-width: 0;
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

    /* 减轻横向内容变宽时浏览器 scroll anchoring 带来的表体/表头瞬时错位感 */
    :deep(.ant-table-header),
    :deep(.ant-table-body) {
      overflow-anchor: none;
    }
  }

  :deep(tr.bm-inv-group-row > td) {
    background: #fafafa;
  }

  .bm-inv-group-cell-fill {
    display: block;
    min-height: 1.35em;
  }

  .bm-inv-group-name {
    font-weight: 600;
    color: #262626;
  }

  .bm-inv-ind-title {
    display: block;
    box-sizing: border-box;
  }

  .bm-inv-ind-title--l1 {
    padding-left: 16px;
  }

  .bm-inv-ind-title--l2 {
    padding-left: 30px;
  }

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

  .bm-inv-head-plain {
    display: block;
    color: #262626;
  }

  /* 固定槽位，避免展开箭头 rotate 时撑动 flex 布局造成表头微抖 */
  .bm-inv-head-expand-slot {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
  }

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

  @keyframes bm-inv-col-flash-group {
    from {
      background-color: rgba(174, 199, 223, 0.22);
    }

    to {
      background-color: #fafafa;
    }
  }
</style>
