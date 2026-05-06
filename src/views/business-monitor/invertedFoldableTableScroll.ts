/**
 * 倒置折叠表纵向 scroll.y：配合 ATable scroll.y 实现表头固定、仅表体滚动。
 * 与 InvertedFoldableIndicatorTable / InvertedFoldableTransposedTable 共用。
 *
 * 高度 = 视口高 - 顶栏/面包屑/公司名/Tab/卡片留白等估算（可按联调微调）。
 */
import { computed, nextTick, onBeforeUnmount, watch, type ComputedRef, type Ref } from 'vue';
import { useWindowSize } from '@vueuse/core';

/** 从 window.innerHeight 减去的固定占用（px），偏大则表体更矮 */
const VIEWPORT_OFFSET_PX = 300;

/** 表体区域最小高度，避免小屏或 DevTools 压成不可读 */
const TABLE_BODY_MIN_HEIGHT_PX = 280;

export function useInvertedFoldableTableScrollY() {
  const { height } = useWindowSize();
  return computed(() => Math.max(TABLE_BODY_MIN_HEIGHT_PX, height.value - VIEWPORT_OFFSET_PX));
}

/**
 * 模板里不要写 `:scroll="{ x, y }"`：每次渲染都是新对象，会加重子组件对 props 的比对与副作用。
 */
export function useInvertedFoldableTableScrollProps(
  tableScrollX: ComputedRef<number>,
  tableScrollY: ComputedRef<number>,
) {
  return computed(() => ({
    x: tableScrollX.value,
    y: tableScrollY.value,
  }));
}

/**
 * scroll.x 随动态列变化时，vc-table 会在列宽测量完成前用不完整宽度同步表头/表体（onScroll → forceScroll），
 * 易出现「先偏半格再拉回」的可见闪烁。不在点击时立刻派发 scroll；仅在 scroll.x 变化后，把同步推迟到
 * nextTick + 三连 requestAnimationFrame，尽量落在列宽与 ColGroup 收敛之后，再派发一次 scroll 触发对齐。
 */
export function useInvertedFoldableTableHeaderBodySync(
  tableWrapRef: Ref<HTMLElement | null>,
  tableScrollX: ComputedRef<number>,
) {
  let raf1 = 0;
  let raf2 = 0;
  let raf3 = 0;

  function cancelScheduled() {
    cancelAnimationFrame(raf1);
    cancelAnimationFrame(raf2);
    cancelAnimationFrame(raf3);
    raf1 = 0;
    raf2 = 0;
    raf3 = 0;
  }

  function runSync() {
    const body = tableWrapRef.value?.querySelector('.ant-table-body') as HTMLElement | undefined;
    if (!body) return;
    body.dispatchEvent(new Event('scroll', { bubbles: false }));
  }

  function scheduleSync() {
    cancelScheduled();
    nextTick(() => {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          raf3 = requestAnimationFrame(() => {
            raf1 = 0;
            raf2 = 0;
            raf3 = 0;
            runSync();
          });
        });
      });
    });
  }

  watch(tableScrollX, scheduleSync, { flush: 'post' });

  onBeforeUnmount(() => {
    cancelScheduled();
  });
}
