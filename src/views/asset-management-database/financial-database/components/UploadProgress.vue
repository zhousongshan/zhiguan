<template>
  <BasicModal
    v-bind="$attrs"
    @register="registerModal"
    :title="progressTitle"
    :canFullscreen="false"
    :footer="null"
    :width="520"
    :closable="isComplete || isError"
    :maskClosable="false"
    :keyboard="false"
    :destroyOnClose="true"
    @visible-change="handleVisibleChange"
  >
    <div style="padding: 8px 0">
      <!-- 进度头部 -->
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px">
        <div v-if="!isComplete && !isError" style="width: 20px; height: 20px">
          <LoadingOutlined style="color: #1890ff; font-size: 20px" />
        </div>
        <CheckCircleFilled v-if="isComplete" style="color: #52c41a; font-size: 20px" />
        <CloseCircleFilled v-if="isError" style="color: #ff4d4f; font-size: 20px" />
        <span style="flex: 1; color: rgb(0 0 0 / 85%); font-size: 14px">
          {{ headerSubtitle }}
        </span>
        <span style="color: #1890ff; font-size: 14px; font-weight: 600">
          {{ displayPercent }}%
        </span>
        <span style="color: rgb(0 0 0 / 45%); font-size: 12px">
          {{ formatElapsed(elapsedMs) }}
        </span>
      </div>

      <!-- 假进度：按步骤时间权重映射至上限（<100%），SUCCESS 时 100% -->
      <Progress
        :percent="displayPercent"
        :status="progressStatus"
        :show-info="false"
        :stroke-width="8"
      />

      <!-- 假步骤列表（仅展示，与轮询返回无关） -->
      <div style="margin-top: 20px">
        <div
          v-for="step in fakeSteps"
          :key="step.key"
          :style="{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '6px 0',
            fontSize: '13px',
          }"
        >
          <span :style="stepDotStyle(step.status)"></span>
          <span
            :style="{
              color:
                step.status === 'done'
                  ? '#52c41a'
                  : step.status === 'active'
                    ? '#1890ff'
                    : step.status === 'error'
                      ? '#ff4d4f'
                      : 'rgba(0,0,0,0.45)',
              flex: 1,
            }"
          >
            {{ step.label }}
          </span>
        </div>
      </div>

      <!-- 错误信息 -->
      <div
        v-if="isError"
        style="
          margin-top: 16px;
          padding: 8px 12px;
          border: 1px solid #ffccc7;
          border-radius: 6px;
          background: #fff2f0;
          color: #ff4d4f;
          font-size: 13px;
        "
      >
        {{ errorText }}
      </div>

      <!-- 完成后操作按钮 -->
      <div v-if="isComplete" style="margin-top: 16px; text-align: right">
        <Button type="primary" @click="handleGoToValidation">前往数据校验</Button>
      </div>
    </div>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { ref, computed, onBeforeUnmount } from 'vue';
  import { Progress, Button } from 'ant-design-vue';
  import { LoadingOutlined, CheckCircleFilled, CloseCircleFilled } from '@ant-design/icons-vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { useRouter } from 'vue-router';
  import { getTaskProgressApi } from '@/api/asset-management-database/financial-database';
  import type { FinancialStatementStatisticsTaskData } from '@/api/asset-management-database/financial-database/model';

  /** 假进度条上限（仅展示，完成时由 SUCCESS 置为 100%） */
  const FAKE_PERCENT_CAP = 95;
  /** 假步骤总时长（ms），与各步权重相乘得到该步持续时间 */
  const FAKE_STEP_TOTAL_MS = 240_000;
  /** 各步时间占比（与进度条占比一致）：上传 / 解析 / OCR / 映射 / 输出 */
  const STEP_TIME_WEIGHTS = [0.10, 0.15, 0.4, 0.15, 0.2] as const;

  const stepStartsMs: number[] = [];
  const stepEndsMs: number[] = [];
  {
    let acc = 0;
    for (const w of STEP_TIME_WEIGHTS) {
      stepStartsMs.push(acc);
      acc += w * FAKE_STEP_TOTAL_MS;
      stepEndsMs.push(acc);
    }
  }
  const stepTimelineTotalMs = stepEndsMs[stepEndsMs.length - 1] ?? 0;

  const FAKE_STEP_LABELS = [
    '上传文件',
    '解析文件内容',
    'AI/OCR 识别',
    '智能字段映射',
    '输出结果',
  ] as const;

  type FakeStepStatus = 'pending' | 'active' | 'done' | 'error';

  const props = defineProps<{
    /** 关联企业 ID，由父页面传入（任务进度接口不返回该字段） */
    enterpriseId?: string;
  }>();

  const router = useRouter();

  const taskId = ref('');
  const apiTask = ref<FinancialStatementStatisticsTaskData | null>(null);
  const elapsedMs = ref(0);
  const startTime = ref(0);
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let elapsedTimer: ReturnType<typeof setInterval> | null = null;

  const isComplete = computed(() => apiTask.value?.status === 'SUCCESS');

  const isError = computed(() => {
    const d = apiTask.value;
    if (!d) return false;
    if (d.errorMessage) return true;
    if (d.status === 'SUCCESS' || d.status === 'RUNNING') return false;
    return true;
  });

  const errorText = computed(
    () => apiTask.value?.errorMessage || '任务执行失败',
  );

  /** 进度条百分比与步骤时间权重一致：本步内随时间线性填充该步对应区间 */
  function weightedFakePercent(elapsed: number): number {
    if (elapsed <= 0) return 0;
    if (elapsed >= stepTimelineTotalMs) return FAKE_PERCENT_CAP;
    let i = 0;
    for (; i < stepEndsMs.length; i++) {
      if (elapsed < stepEndsMs[i]) break;
    }
    const cumWeight = STEP_TIME_WEIGHTS.slice(0, i).reduce((s, w) => s + w, 0);
    const segStart = stepStartsMs[i];
    const segEnd = stepEndsMs[i];
    const dur = segEnd - segStart;
    const frac = dur > 0 ? (elapsed - segStart) / dur : 1;
    const weightFrac = cumWeight + STEP_TIME_WEIGHTS[i] * frac;
    return Math.min(
      FAKE_PERCENT_CAP,
      Math.max(0, Math.floor(FAKE_PERCENT_CAP * weightFrac)),
    );
  }

  function getActiveStepIndexByElapsed(elapsed: number): number {
    if (elapsed < 0) return 0;
    if (elapsed >= stepTimelineTotalMs) return FAKE_STEP_LABELS.length - 1;
    for (let j = 0; j < stepEndsMs.length; j++) {
      if (elapsed < stepEndsMs[j]) return j;
    }
    return FAKE_STEP_LABELS.length - 1;
  }

  const displayPercent = computed(() => {
    if (apiTask.value?.status === 'SUCCESS') return 100;
    return weightedFakePercent(elapsedMs.value);
  });

  const fakeSteps = computed(() => {
    const success = apiTask.value?.status === 'SUCCESS';
    const err = isError.value;
    const elapsed = elapsedMs.value;
    const n = FAKE_STEP_LABELS.length;

    return FAKE_STEP_LABELS.map((label, i) => {
      const key = `fake-${i}`;
      if (success) {
        return { key, label, status: 'done' as FakeStepStatus };
      }
      if (err) {
        const curIdx = getActiveStepIndexByElapsed(elapsed);
        if (i < curIdx) return { key, label, status: 'done' as FakeStepStatus };
        if (i === curIdx) return { key, label, status: 'error' as FakeStepStatus };
        return { key, label, status: 'pending' as FakeStepStatus };
      }
      const last = i === n - 1;
      const start = stepStartsMs[i];
      const end = stepEndsMs[i];
      if (!last) {
        if (elapsed >= end) return { key, label, status: 'done' as FakeStepStatus };
        if (elapsed >= start) return { key, label, status: 'active' as FakeStepStatus };
        return { key, label, status: 'pending' as FakeStepStatus };
      }
      if (elapsed >= start) return { key, label, status: 'active' as FakeStepStatus };
      return { key, label, status: 'pending' as FakeStepStatus };
    });
  });

  const headerSubtitle = computed(() => {
    if (apiTask.value?.status === 'SUCCESS') return '识别完成';
    if (isError.value) return '识别失败';
    const active = fakeSteps.value.find((s) => s.status === 'active');
    return active?.label || '正在识别财报…';
  });

  const progressTitle = computed(() => {
    if (isComplete.value) return '识别完成';
    if (isError.value) return '识别失败';
    return '正在识别...';
  });

  const progressStatus = computed(() => {
    if (isComplete.value) return 'success';
    if (isError.value) return 'exception';
    return 'active';
  });

  const [registerModal] = useModalInner((data) => {
    if (data?.taskId) {
      taskId.value = data.taskId;
      startPolling();
    }
  });

  function handleVisibleChange(visible: boolean) {
    if (!visible) {
      stopPolling();
    }
  }

  function isTerminalFailure(d: FinancialStatementStatisticsTaskData) {
    if (d.errorMessage) return true;
    if (d.status === 'SUCCESS' || d.status === 'RUNNING') return false;
    return true;
  }

  async function pollOnce() {
    try {
      const result = await getTaskProgressApi(taskId.value);
      if (result) {
        apiTask.value = result;
        if (result.status === 'SUCCESS' || isTerminalFailure(result)) {
          stopPolling();
        }
      }
    } catch {
      // 单次失败不中断，等待下次轮询
    }
  }

  function startPolling() {
    stopPolling();
    startTime.value = Date.now();
    elapsedMs.value = 0;
    apiTask.value = null;

    elapsedTimer = setInterval(() => {
      elapsedMs.value = Date.now() - startTime.value;
    }, 500);

    void pollOnce();
    pollTimer = setInterval(() => {
      void pollOnce();
    }, 2000);
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (elapsedTimer) {
      clearInterval(elapsedTimer);
      elapsedTimer = null;
    }
  }

  function formatElapsed(ms: number): string {
    const s = Math.floor(ms / 1000);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    return `${m}m${String(s % 60).padStart(2, '0')}s`;
  }

  function stepDotStyle(status: string) {
    const colors: Record<string, string> = {
      done: '#52c41a',
      active: '#1890ff',
      pending: '#d9d9d9',
      error: '#ff4d4f',
    };
    return {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: colors[status] || '#d9d9d9',
      flexShrink: '0',
    };
  }

  function handleGoToValidation() {
    const id = props.enterpriseId || '';
    if (!id) return;
    router.push({
      name: 'AssetManagementDatabaseFinancialDatabaseDetail',
      params: { id },
      query: { validation: '1', enterprise_id: id },
    });
  }

  onBeforeUnmount(() => {
    stopPolling();
  });
</script>
