import { ref, watch } from 'vue';
import type { BusinessMonitorHistoryInvertedFoldableResult } from '@/api/business-monitor/model';
import type { ValueMatrix } from './invertedFoldableIndicatorTypes';

/**
 * 历史经营详情倒置折叠表：按 monitorId 拉取 valueMatrix（行定义仍在前端）。
 */
export function useInvertedFoldableValueMatrix(
  getMonitorId: () => string,
  getEnabled: () => boolean,
  fetcher: (params: { id: string }) => Promise<BusinessMonitorHistoryInvertedFoldableResult>,
) {
  const loading = ref(false);
  const errorText = ref('');
  const valueMatrix = ref<ValueMatrix | null>(null);

  async function load() {
    if (!getEnabled()) {
      errorText.value = '';
      return;
    }
    const id = getMonitorId();
    if (!id) {
      valueMatrix.value = null;
      errorText.value = '';
      return;
    }
    loading.value = true;
    errorText.value = '';
    try {
      const data = await fetcher({ id });
      valueMatrix.value = data?.valueMatrix ?? null;
    } catch {
      valueMatrix.value = null;
      errorText.value = '加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  }

  watch(
    () => [getMonitorId(), getEnabled()] as const,
    () => void load(),
    { immediate: true },
  );

  return { loading, errorText, valueMatrix, reload: load };
}
