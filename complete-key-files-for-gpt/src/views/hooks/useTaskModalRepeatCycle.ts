import type { MenuProps } from 'ant-design-vue';
import { ref } from 'vue';

import { TaskRepeatCycle, TaskRepeatUnit } from '@/api/asset-management-tasks/model';

import type { TaskModalFormFieldApis } from './useTaskModalAssignees';

/**
 * 定期任务：下拉选中项、自定义间隔弹窗，以及写回表单的 repeatCycle / repeatInterval / repeatUnit
 */
export function useTaskModalRepeatCycle(form: TaskModalFormFieldApis) {
  const repeatCycleDropdownOpen = ref(false);
  const repeatCycleMenuSelectedKeys = ref<string[]>([TaskRepeatCycle.NONE]);
  const repeatCustomVisible = ref(false);
  const customRepeatInterval = ref(10);
  const customRepeatUnit = ref<TaskRepeatUnit>(TaskRepeatUnit.DAY);

  function syncRepeatCycleMenuKeys(cycle?: TaskRepeatCycle | null) {
    repeatCycleMenuSelectedKeys.value = [cycle ?? TaskRepeatCycle.NONE];
  }

  function openRepeatCustomDialog() {
    const v = form.getFieldsValue() as {
      repeatInterval?: number;
      repeatUnit?: TaskRepeatUnit;
    };
    customRepeatInterval.value =
      typeof v.repeatInterval === 'number' && v.repeatInterval >= 1 ? v.repeatInterval : 10;
    customRepeatUnit.value = v.repeatUnit ?? TaskRepeatUnit.DAY;
    repeatCycleDropdownOpen.value = false;
    repeatCustomVisible.value = true;
  }

  async function handleRepeatCustomOk() {
    await form.setFieldsValue({
      repeatCycle: TaskRepeatCycle.CUSTOM,
      repeatInterval: customRepeatInterval.value,
      repeatUnit: customRepeatUnit.value,
    });
    syncRepeatCycleMenuKeys(TaskRepeatCycle.CUSTOM);
    repeatCustomVisible.value = false;
  }

  function handleRepeatCustomCancel() {
    repeatCustomVisible.value = false;
  }

  const handleRepeatCycleMenuClick: MenuProps['onClick'] = ({ key }) => {
    const cycle = key as TaskRepeatCycle;
    if (cycle === TaskRepeatCycle.CUSTOM) {
      openRepeatCustomDialog();
      return;
    }
    void form.setFieldsValue({
      repeatCycle: cycle,
      repeatInterval: undefined,
      repeatUnit: undefined,
    });
    repeatCycleMenuSelectedKeys.value = [key as string];
    repeatCycleDropdownOpen.value = false;
  };

  return {
    repeatCycleDropdownOpen,
    repeatCycleMenuSelectedKeys,
    repeatCustomVisible,
    customRepeatInterval,
    customRepeatUnit,
    syncRepeatCycleMenuKeys,
    handleRepeatCustomOk,
    handleRepeatCustomCancel,
    handleRepeatCycleMenuClick,
  };
}
