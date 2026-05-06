import { ref } from 'vue';

import { parseAssignees, serializeAssignees } from '@/utils/task';

export interface TaskModalFormFieldApis {
  getFieldsValue: () => Record<string, unknown>;
  setFieldsValue: (values: Record<string, unknown>) => Promise<void>;
}

/**
 * 主任务「@ 分派」：Mentions 与表单字段 assignedTo 同步。
 *
 * useForm 的 setFieldsValue 会异步落库到 formModel；连续 @ 多人时若用闭包里的 model.assignedTo
 * 合并会读到旧值只剩最后一人。此处用 Promise 链串行更新，且每次从 getFieldsValue() 取最新串。
 */
export function useTaskModalAssignees(form: TaskModalFormFieldApis) {
  const mentionDraft = ref('');

  let assigneeFieldMutex = Promise.resolve();

  /** 弹窗每次打开时在 useModalInner 回调里调用，避免串行队列污染下一次打开 */
  function resetAssigneeMutex() {
    assigneeFieldMutex = Promise.resolve();
  }

  function onAssigneeSelect(option: unknown, _model: { assignedTo?: string }) {
    const o = option as { value?: string; label?: string | number };
    const label = String(o?.value ?? o?.label ?? '').trim();
    if (!label) return;
    assigneeFieldMutex = assigneeFieldMutex
      .then(async () => {
        const current = (form.getFieldsValue() as { assignedTo?: string }).assignedTo;
        const names = parseAssignees(String(current ?? ''));
        if (!names.includes(label)) names.push(label);
        await form.setFieldsValue({ assignedTo: serializeAssignees(names) });
        mentionDraft.value = '';
      })
      .catch(() => {});
  }

  function removeAssignee(name: string, _model: { assignedTo?: string }) {
    assigneeFieldMutex = assigneeFieldMutex
      .then(async () => {
        const current = (form.getFieldsValue() as { assignedTo?: string }).assignedTo;
        const names = parseAssignees(String(current ?? '')).filter((n) => n !== name);
        await form.setFieldsValue({ assignedTo: serializeAssignees(names) });
      })
      .catch(() => {});
  }

  return {
    mentionDraft,
    onAssigneeSelect,
    removeAssignee,
    resetAssigneeMutex,
  };
}
