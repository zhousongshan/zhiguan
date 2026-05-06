import { computed, ref } from 'vue';

import type { Task } from '@/api/asset-management-tasks/model';
import { ImportanceLevel, IsSupervised } from '@/api/asset-management-tasks/model';

/**
 * 新建父任务弹窗打开时的 task 容器初始值（子任务列表、附件在表单外单独维护）
 */
export function createEmptyTask(): Task {
  return {
    name: '',
    details: '',
    assignedTo: '',
    timeLimit: ['', ''],
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
  };
}

/**
 * TaskModal 中与「父任务草稿」相关的 ref：模式、是否父任务、子任务/附件列表及派生展示
 */
export function useTaskModalState() {
  /** 与 openModal 传入的 modalType 一致：addParent | editSubtask 等 */
  const modalType = ref<string>('addParent');
  const isParent = ref<boolean>(false);

  /** 仅 addParent 时用于承载子任务与附件（与 BasicForm 主模型并行） */
  const task = ref<Task>(createEmptyTask());

  /** 是否展示子任务/附件工具区：仅新建父任务 */
  const showSubtaskTools = computed(() => isParent.value && modalType.value === 'addParent');

  const attachmentsTotalBytes = computed(() =>
    task.value.attachments.reduce((sum, a) => sum + (a.file?.size ?? 0), 0),
  );

  return {
    modalType,
    isParent,
    task,
    showSubtaskTools,
    attachmentsTotalBytes,
  };
}
