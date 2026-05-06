import dayjs from 'dayjs';
import { computed, nextTick, reactive, ref } from 'vue';
import type { Ref } from 'vue';

import type { Attachment, Subtask, Task } from '@/api/asset-management-tasks/model';
import {
  ImportanceLevel,
  IsSupervised,
  TaskRepeatCycle,
} from '@/api/asset-management-tasks/model';
import { useMessage } from '@/hooks/web/useMessage';
import {
  deadlinePickerValue,
  inferDeadlineIncludeTime,
  normalizeAssignedToForForm,
  parseAssignees,
  serializeAssignees,
  timeLimitToStrings,
} from '@/utils/task';

import type SubtaskDraftForm from '../components/SubtaskDraftForm.vue';

/** 与 SubtaskDraftForm、主弹窗约定一致的草稿结构 */
export function createSubtaskDraft() {
  return {
    name: '',
    details: '',
    assignedTo: '',
    timeLimit: [null, null] as [unknown, unknown],
    deadlineIncludeTime: false,
    weight: undefined as number | undefined,
    attachments: [] as Attachment[],
  };
}

export type SubtaskDraft = ReturnType<typeof createSubtaskDraft>;

/**
 * 子任务列表编辑：草稿 reactive、添加/编辑面板、确认写回 task.subtasks、分派 Mentions
 */
export function useTaskModalSubtasks(options: {
  task: Ref<Task>;
  getFieldsValue: () => Record<string, unknown>;
}) {
  const { task, getFieldsValue } = options;
  const { createMessage } = useMessage();

  const subtaskDraft = reactive(createSubtaskDraft());
  const subtaskMentionDraft = ref('');
  const subtaskDraftFormRef = ref<InstanceType<typeof SubtaskDraftForm> | null>(null);
  const subtaskAddPanelOpen = ref(false);
  const editingSubtaskIndex = ref<number | null>(null);

  const subtaskSubmitLabel = computed(() =>
    editingSubtaskIndex.value !== null ? '保存' : '添加子任务',
  );

  function resetSubtaskDraft() {
    Object.assign(subtaskDraft, createSubtaskDraft());
  }

  /** 弹窗打开或取消编辑时统一清空子任务 UI 状态 */
  function resetSubtaskPanelState() {
    editingSubtaskIndex.value = null;
    subtaskAddPanelOpen.value = false;
    resetSubtaskDraft();
    subtaskMentionDraft.value = '';
  }

  function subtaskToDraft(st: Subtask) {
    const timeLimitForEdit = (() => {
      const tl = st.timeLimit;
      if (!tl || !Array.isArray(tl) || tl.length < 2) return [null, null] as const;
      const endRaw = tl[1];
      const end = endRaw != null && String(endRaw).trim() !== '' ? dayjs(endRaw) : null;
      return [null, end?.isValid() ? end : null] as const;
    })();
    return {
      name: st.name,
      details: st.details,
      assignedTo: normalizeAssignedToForForm(st.assignedTo),
      timeLimit: [...timeLimitForEdit] as [unknown, unknown],
      deadlineIncludeTime: inferDeadlineIncludeTime(st.timeLimit?.[1]),
      weight: st.weight,
      attachments: (st.attachments ?? []).map((a) => ({ ...a })),
    };
  }

  function beginEditSubtask(index: number) {
    subtaskAddPanelOpen.value = false;
    Object.assign(subtaskDraft, subtaskToDraft(task.value.subtasks[index]!));
    subtaskMentionDraft.value = '';
    editingSubtaskIndex.value = index;
  }

  function openSubtaskAddPanel() {
    editingSubtaskIndex.value = null;
    resetSubtaskDraft();
    subtaskMentionDraft.value = '';
    subtaskAddPanelOpen.value = true;
  }

  function cancelSubtaskEdit() {
    editingSubtaskIndex.value = null;
    resetSubtaskDraft();
    subtaskMentionDraft.value = '';
  }

  function cancelSubtaskAddPanel() {
    subtaskAddPanelOpen.value = false;
    resetSubtaskDraft();
    subtaskMentionDraft.value = '';
  }

  function handleSubtaskConfirm() {
    const name = subtaskDraft.name.trim();
    if (!name) {
      createMessage.warning('请输入子任务主题');
      return;
    }
    if (!subtaskDraft.details.trim()) {
      createMessage.warning('请输入子任务详情');
      return;
    }
    if (parseAssignees(subtaskDraft.assignedTo).length === 0) {
      createMessage.warning('请选择分派对象');
      return;
    }
    if (!deadlinePickerValue(subtaskDraft.timeLimit)) {
      createMessage.warning('请选择截止日期');
      return;
    }
    if (subtaskDraft.weight === undefined || subtaskDraft.weight === null) {
      createMessage.warning('请输入权重');
      return;
    }
    const values = getFieldsValue() as {
      importanceLevel?: ImportanceLevel;
      isSupervised?: IsSupervised;
    };
    const w = Math.min(100, Math.max(0, Number(subtaskDraft.weight)));
    const subtaskData: Subtask = {
      name,
      details: subtaskDraft.details.trim(),
      weight: w,
      assignedTo: subtaskDraft.assignedTo,
      importanceLevel: values.importanceLevel ?? ImportanceLevel.NORMAL,
      isSupervised: values.isSupervised ?? IsSupervised.NO,
      timeLimit: timeLimitToStrings(subtaskDraft.timeLimit, subtaskDraft.deadlineIncludeTime),
      repeatCycle: TaskRepeatCycle.NONE,
      attachments: subtaskDraft.attachments.map((a) => ({ ...a })),
    };
    const ed = editingSubtaskIndex.value;
    if (ed !== null) {
      const prev = task.value.subtasks[ed]!;
      task.value.subtasks[ed] = {
        ...prev,
        ...subtaskData,
        id: prev.id,
        status: prev.status,
      };
      editingSubtaskIndex.value = null;
    } else {
      task.value.subtasks.push(subtaskData);
      subtaskAddPanelOpen.value = false;
    }
    resetSubtaskDraft();
    subtaskMentionDraft.value = '';
    nextTick(() => subtaskDraftFormRef.value?.focusTitle?.());
  }

  function removeSubtaskAt(index: number) {
    task.value.subtasks.splice(index, 1);
    const ed = editingSubtaskIndex.value;
    if (ed === null) return;
    if (ed === index) {
      editingSubtaskIndex.value = null;
      resetSubtaskDraft();
      subtaskMentionDraft.value = '';
    } else if (ed > index) {
      editingSubtaskIndex.value = ed - 1;
    }
  }

  function onSubtaskAssigneeSelect(option: unknown) {
    const o = option as { value?: string; label?: string | number };
    const label = String(o?.value ?? o?.label ?? '').trim();
    if (!label) return;
    const names = parseAssignees(subtaskDraft.assignedTo);
    if (!names.includes(label)) names.push(label);
    subtaskDraft.assignedTo = serializeAssignees(names);
    subtaskMentionDraft.value = '';
  }

  function removeSubtaskAssignee(name: string) {
    const names = parseAssignees(subtaskDraft.assignedTo).filter((n) => n !== name);
    subtaskDraft.assignedTo = serializeAssignees(names);
  }

  return {
    subtaskDraft,
    subtaskMentionDraft,
    subtaskDraftFormRef,
    subtaskAddPanelOpen,
    editingSubtaskIndex,
    subtaskSubmitLabel,
    resetSubtaskDraft,
    resetSubtaskPanelState,
    subtaskToDraft,
    beginEditSubtask,
    openSubtaskAddPanel,
    cancelSubtaskEdit,
    cancelSubtaskAddPanel,
    handleSubtaskConfirm,
    removeSubtaskAt,
    onSubtaskAssigneeSelect,
    removeSubtaskAssignee,
  };
}
