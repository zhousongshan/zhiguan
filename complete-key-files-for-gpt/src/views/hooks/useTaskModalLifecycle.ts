import dayjs from 'dayjs';
import { computed, ref } from 'vue';
import type { Ref } from 'vue';

import type { Subtask, Task } from '@/api/asset-management-tasks/model';
import type { TemplateItem } from '@/api/template-library/model';
import {
  ImportanceLevel,
  IsSupervised,
  TaskRepeatCycle,
  TaskRepeatUnit,
} from '@/api/asset-management-tasks/model';
import { useModalInner } from '@/components/Modal';
import { useMessage } from '@/hooks/web/useMessage';
import {
  assignedToPlainForApi,
  inferDeadlineIncludeTime,
  normalizeAssignedToForForm,
  timeLimitToStrings,
} from '@/utils/task';

import { createEmptyTask } from './useTaskModalState';

/** useModal 传入的 data，与 index/detail 中 openTaskModal(true, data) 一致 */
export interface TaskModalOpenParams {
  modalType?: string;
  /** editSubtask 时携带当前子任务记录 */
  record?: Subtask & Record<string, unknown>;
  /** 资管任务首页从模板库创建父任务时传入，用于与 createTask.taskCategory 对齐 */
  template?: TemplateItem;
}

export interface TaskModalLifecycleDeps {
  /** 与 defineEmits 的 success 一致 */
  emitSuccess: (payload: { values: unknown; modalType: string }) => void;
  validate: () => Promise<Record<string, unknown>>;
  resetFields: () => Promise<void>;
  setFieldsValue: (values: Record<string, unknown>) => Promise<void>;
  /** BasicForm 的 setFieldsValue 会对已写字段触发 validateFields，空表灌数会误报，打开弹窗后需清除 */
  clearValidate: (name?: string | string[]) => Promise<void>;
  modalType: Ref<string>;
  isParent: Ref<boolean>;
  task: Ref<Task>;
  mentionDraft: Ref<string>;
  resetAssigneeMutex: () => void;
  syncRepeatCycleMenuKeys: (cycle?: TaskRepeatCycle | null) => void;
  resetSubtaskPanelState: () => void;
}

/**
 * 弹窗打开时灌数/重置、督办切换、保存校验与 emit success（父任务 / 编辑子任务两套载荷）
 */
export function useTaskModalLifecycle(deps: TaskModalLifecycleDeps) {
  const {
    emitSuccess,
    validate,
    resetFields,
    setFieldsValue,
    clearValidate,
    modalType,
    isParent,
    task,
    mentionDraft,
    resetAssigneeMutex,
    syncRepeatCycleMenuKeys,
    resetSubtaskPanelState,
  } = deps;

  const { createMessage } = useMessage();
  const saveLoading = ref(false);

  const getOkText = computed(() => {
    if (modalType.value === 'editSubtask') return '保存';
    return '创建';
  });

  function toggleSupervised(model: { isSupervised?: IsSupervised }) {
    const next = model.isSupervised === IsSupervised.YES ? IsSupervised.NO : IsSupervised.YES;
    void setFieldsValue({ isSupervised: next });
  }

  const [registerModel, { closeModal }] = useModalInner(async (params: TaskModalOpenParams) => {
    modalType.value = params?.modalType || 'addParent';
    isParent.value = modalType.value == 'addParent';
    resetAssigneeMutex();
    mentionDraft.value = '';
    task.value = createEmptyTask();
    await resetFields();

    if (modalType.value == 'editSubtask') {
      const rec = params.record!;
      const timeLimitForEdit = (() => {
        const tl = rec.timeLimit;
        if (!tl || !Array.isArray(tl) || tl.length < 2) return [null, null] as const;
        const endRaw = tl[1];
        const end = endRaw != null && String(endRaw).trim() !== '' ? dayjs(endRaw) : null;
        return [null, end?.isValid() ? end : null] as const;
      })();
      task.value.attachments = Array.isArray(rec.attachments)
        ? rec.attachments.map((a) => ({ ...a }))
        : [];
      await setFieldsValue({
        isParent: isParent.value,
        ...rec,
        assignedTo: normalizeAssignedToForForm(rec.assignedTo as string | undefined),
        timeLimit: [...timeLimitForEdit],
        deadlineIncludeTime: inferDeadlineIncludeTime(rec.timeLimit?.[1]),
        repeatCycle: rec?.repeatCycle ?? TaskRepeatCycle.NONE,
        repeatInterval: rec?.repeatInterval,
        repeatUnit: rec?.repeatUnit,
      });
      syncRepeatCycleMenuKeys(rec?.repeatCycle ?? TaskRepeatCycle.NONE);
    } else {
      await setFieldsValue({
        isParent: isParent.value,
        timeLimit: [null, null],
        deadlineIncludeTime: false,
        repeatCycle: TaskRepeatCycle.NONE,
        repeatInterval: 10,
        repeatUnit: TaskRepeatUnit.DAY,
      });
      syncRepeatCycleMenuKeys(TaskRepeatCycle.NONE);
    }
    // setFieldsValue 内部会 validateFields；未选截止日期时也会失败，需在异步校验落表后清除，避免一开弹窗就红框
    await new Promise<void>((resolve) => {
      setTimeout(() => {
        void clearValidate();
        resolve();
      }, 0);
    });
    resetSubtaskPanelState();
  });

  function handleFooterCancel() {
    closeModal();
  }

  async function handleSave() {
    try {
      saveLoading.value = true;
      const values = await validate();
      if (modalType.value == 'addParent') {
        const sts = task.value.subtasks;
        if (sts.length > 0) {
          const sum = sts.reduce((s, st) => s + (Number(st.weight) || 0), 0);
          if (sum !== 100) {
            createMessage.warning(`子任务权重合计需为 100%，当前为 ${sum}%`);
            return;
          }
        }
        const { deadlineIncludeTime: _omitDeadlineFlag, ...restValues } = values as Record<
          string,
          unknown
        >;
        emitSuccess({
          values: {
            ...restValues,
            timeLimit: timeLimitToStrings(
              values.timeLimit,
              (values as { deadlineIncludeTime?: boolean }).deadlineIncludeTime ?? false,
            ),
            assignedTo: assignedToPlainForApi(values.assignedTo as string | null | undefined),
            subtasks: task.value.subtasks.map((st) => ({
              ...st,
              assignedTo: assignedToPlainForApi(st.assignedTo),
            })),
            attachments: task.value.attachments,
          },
          modalType: modalType.value,
        });
      } else {
        const subtaskData: Subtask = {
          name: values.name as string,
          details: values.details as string,
          weight: values.weight as number,
          assignedTo: assignedToPlainForApi(values.assignedTo as string | null | undefined),
          importanceLevel: values.importanceLevel as ImportanceLevel,
          isSupervised: values.isSupervised as IsSupervised,
          timeLimit: timeLimitToStrings(
            values.timeLimit,
            (values as { deadlineIncludeTime?: boolean }).deadlineIncludeTime ?? false,
          ),
          repeatCycle: values.repeatCycle as TaskRepeatCycle,
          repeatInterval: values.repeatInterval as number | undefined,
          repeatUnit: values.repeatUnit as TaskRepeatUnit | undefined,
          attachments: task.value.attachments.map((a) => ({ ...a })),
        };
        emitSuccess({
          values: subtaskData,
          modalType: modalType.value,
        });
      }
    } finally {
      saveLoading.value = false;
    }
  }

  return {
    registerModel,
    closeModal,
    handleFooterCancel,
    handleSave,
    saveLoading,
    getOkText,
    toggleSupervised,
  };
}
