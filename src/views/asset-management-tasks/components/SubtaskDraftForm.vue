<template>
  <!-- eslint-disable vue/no-mutating-props -->
  <div
    class="space-y-4 rounded-xl border border-gray-100 bg-gray-50 px-5 py-4 transition-colors focus-within:border-blue-300 focus-within:bg-white"
  >
    <div class="task-modal-row flex items-center gap-4">
      <BarsOutlined class="task-modal-row-icon shrink-0" />
      <Input
        ref="titleInputRef"
        v-model:value="draft.name"
        :bordered="false"
        class="task-modal-subtask-title-input min-w-0 flex-1"
        placeholder="请输入子任务主题"
        autocomplete="off"
      />
    </div>
    <div class="task-modal-row flex items-start gap-4">
      <AlignLeftOutlined class="task-modal-row-icon mt-0.5 shrink-0" />
      <Input.TextArea
        v-model:value="draft.details"
        class="task-modal-details task-modal-subtask-draft-details"
        :rows="3"
        :bordered="false"
        placeholder="请输入子任务详情"
      />
    </div>
    <div class="task-modal-row flex items-start gap-4">
      <UserOutlined class="task-modal-row-icon mt-0.5 shrink-0" />
      <div class="task-modal-assignee-inner flex min-h-10 min-w-0 flex-1 flex-col gap-2">
        <Mentions
          v-model:value="mentionModel"
          :options="mentionOptions"
          :placeholder="assigneeMentionPlaceholder(draft.assignedTo)"
          prefix="@"
          :rows="1"
          :get-popup-container="mentionGetPopupContainer"
          class="task-modal-mentions ant-mentions-borderless w-full min-w-0 border-0 bg-transparent shadow-none"
          @select="onAssigneeSelect"
        >
          <template #option="option">
            <span
              class="task-modal-mention-option flex min-h-[32px] min-w-0 flex-row items-center gap-2"
            >
              <span
                class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white"
              >
                {{ (option.value || '').charAt(0) }}
              </span>
              <span class="min-w-0 flex-1 truncate text-sm">{{
                option.label ?? option.value
              }}</span>
            </span>
          </template>
        </Mentions>
        <div class="flex min-w-0 flex-wrap items-center gap-2">
          <template v-for="name in parseAssignees(draft.assignedTo)" :key="name">
            <span
              class="task-modal-assignee-tag inline-flex max-w-full items-center rounded border border-blue-100 bg-blue-50 px-2 py-1 text-sm text-blue-600"
            >
              <span
                class="mr-1.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white"
              >
                {{ name.charAt(0) }}
              </span>
              <span class="min-w-0 truncate">{{ name }}</span>
              <button
                type="button"
                class="ml-1.5 flex shrink-0 cursor-pointer items-center justify-center rounded p-0.5 text-blue-600 opacity-60 hover:opacity-100"
                aria-label="移除"
                @click="onRemoveAssignee(name)"
              >
                <CloseOutlined class="text-[12px]" />
              </button>
            </span>
          </template>
        </div>
      </div>
    </div>
    <div class="task-modal-row flex items-center gap-4 text-gray-500">
      <FlagOutlined class="task-modal-row-icon shrink-0" />
      <div
        class="task-modal-meta-inline flex min-w-0 flex-1 flex-wrap items-center gap-[4px] sm:gap-[6px]"
      >
        <div class="task-modal-deadline-pickers flex min-w-0 flex-wrap items-center gap-1.5">
          <DatePicker
            :value="deadlinePickerValue(draft.timeLimit)"
            class="task-modal-range-picker min-w-0"
            format="YYYY年M月D日"
            placeholder="选择截止日期"
            :disabled-date="disabledLimitDate"
            :get-popup-container="getModalOverlayContainer"
            @update:value="(v) => onDeadlineChange(draft, v)"
          />
          <FormItemRest>
            <NoFormStatus>
              <TimePicker
                :value="deadlineTimePickerValue(draft)"
                format="HH:mm"
                placeholder="时分（可选）"
                allow-clear
                class="task-modal-time-picker min-w-0 shrink-0"
                :get-popup-container="getModalOverlayContainer"
                @update:value="(v) => onDeadlineTimeChange(draft, v)"
              />
            </NoFormStatus>
          </FormItemRest>
        </div>
      </div>
    </div>
    <div class="task-modal-row flex items-center gap-4">
      <PercentageOutlined class="task-modal-row-icon shrink-0" />
      <div class="flex min-w-0 flex-1 items-center gap-2">
        <InputNumber
          v-model:value="draft.weight"
          :min="0"
          :max="100"
          :precision="0"
          placeholder="请输入权重"
          class="task-modal-subtask-weight-input max-w-[140px]"
        />
        <span class="text-sm text-gray-500">%</span>
      </div>
    </div>
    <div class="task-modal-row flex items-start gap-4">
      <PaperClipOutlined class="task-modal-row-icon mt-0.5 shrink-0" />
      <div class="min-w-0 flex-1 space-y-3">
        <div class="text-sm text-gray-400">
          <template v-if="draft.attachments.length === 0">0 个附件</template>
          <template v-else-if="attachmentsTotalBytes > 0">
            {{ draft.attachments.length }} 个附件（{{ formatFileSize(attachmentsTotalBytes) }}）
          </template>
          <template v-else>{{ draft.attachments.length }} 个附件</template>
        </div>
        <div
          v-for="(attachment, index) in draft.attachments"
          :key="index"
          class="task-modal-attachment-card flex max-w-[280px] items-center gap-3 rounded-lg border border-gray-100 bg-white p-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
        >
          <div class="shrink-0 rounded bg-red-50 p-2">
            <FileTextOutlined class="text-[32px] text-red-500" />
          </div>
          <div class="min-w-0 flex-1 overflow-hidden">
            <div class="truncate text-sm font-medium text-gray-800">{{ attachment.name }}</div>
            <div class="mt-0.5 text-xs text-gray-400">
              <template v-if="attachment.file && attachment.file.size > 0">
                {{ formatFileSize(attachment.file.size) }}
              </template>
              <template v-else>
                {{ dayjs(attachment.createTime).format('YYYY年MM月DD日') }}
              </template>
            </div>
          </div>
        </div>
        <button
          type="button"
          class="inline-flex items-center text-sm text-gray-400 transition-colors hover:text-blue-600"
          @click="$emit('request-upload')"
        >
          <span class="mr-1.5 text-lg font-light leading-none">+</span>
          添加附件
        </button>
      </div>
    </div>
    <div
      class="task-modal-subtask-draft-footer flex w-full items-center justify-end gap-3 border-t border-gray-100 pt-4"
    >
      <Button v-if="showCancel" class="task-modal-btn-cancel" @click="$emit('cancel')">
        取消
      </Button>
      <Button type="primary" class="task-modal-btn-ok" @click="$emit('confirm')">
        {{ submitLabel }}
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import {
    Button,
    DatePicker,
    FormItemRest,
    Input,
    InputNumber,
    Mentions,
    TimePicker,
  } from 'ant-design-vue';
  import { NoFormStatus } from 'ant-design-vue/es/form/FormItemContext';
  import {
    AlignLeftOutlined,
    BarsOutlined,
    CloseOutlined,
    FileTextOutlined,
    FlagOutlined,
    PaperClipOutlined,
    PercentageOutlined,
    UserOutlined,
  } from '@ant-design/icons-vue';
  import dayjs from 'dayjs';
  import type { Dayjs } from 'dayjs';
  import { computed, ref } from 'vue';

  import type { Attachment } from '@/api/asset-management-tasks/model';

  /** 与 hooks/useTaskModalSubtasks 中 createSubtaskDraft 结构一致 */
  type SubtaskDraftModel = {
    name: string;
    details: string;
    assignedTo: string;
    timeLimit: [unknown, unknown];
    deadlineIncludeTime: boolean;
    weight: number | undefined;
    attachments: Attachment[];
  };

  const props = withDefaults(
    defineProps<{
      draft: SubtaskDraftModel;
      mentionOptions: { value?: string; label?: string | number }[];
      getPopupContainer: (trigger?: HTMLElement) => HTMLElement;
      getModalOverlayContainer: () => HTMLElement;
      disabledLimitDate: (d: Dayjs) => boolean;
      deadlinePickerValue: (tl: unknown) => Dayjs | undefined;
      deadlineTimePickerValue: (model: {
        timeLimit?: [unknown, unknown] | null;
        deadlineIncludeTime?: boolean;
      }) => Dayjs | undefined;
      onDeadlineChange: (model: SubtaskDraftModel, v: Dayjs | string | null | undefined) => void;
      onDeadlineTimeChange: (
        model: SubtaskDraftModel,
        v: Dayjs | string | null | undefined,
      ) => void;
      formatFileSize: (bytes: number) => string;
      parseAssignees: (s: string | undefined | null) => string[];
      onAssigneeSelect: (option: unknown) => void;
      onRemoveAssignee: (name: string) => void;
      submitLabel: string;
      showCancel?: boolean;
    }>(),
    { showCancel: false },
  );

  const mentionModel = defineModel<string>('mentionDraft', { required: true });

  /** Mentions 的 getPopupContainer 类型与项目 utils 签名不完全一致，此处桥接 */
  function mentionGetPopupContainer(trigger?: HTMLElement) {
    return props.getPopupContainer(trigger);
  }

  /** 已有分派人时提示「继续添加」，避免与空状态文案重复（与 TaskModal 一致） */
  function assigneeMentionPlaceholder(assignedTo: string | undefined | null) {
    return props.parseAssignees(assignedTo).length > 0
      ? '输入 @ 继续添加分派对象'
      : '请输入 @ 添加分派对象';
  }

  const attachmentsTotalBytes = computed(() =>
    props.draft.attachments.reduce((sum, a) => sum + (a.file?.size ?? 0), 0),
  );

  defineEmits<{
    confirm: [];
    cancel: [];
    'request-upload': [];
  }>();

  const titleInputRef = ref<{ focus?: () => void } | null>(null);

  function focusTitle() {
    titleInputRef.value?.focus?.();
  }

  defineExpose({ focusTitle });
</script>

<style scoped lang="scss">
  .task-modal-row-icon {
    font-size: 18px;
    color: rgb(156 163 175);
  }

  .task-modal-assignee-inner {
    :deep(.ant-mentions) {
      border: none;
      box-shadow: none;
      background: transparent;
    }

    :deep(.ant-mentions > textarea) {
      box-sizing: border-box;
      min-height: 30px;
      max-height: 30px;
      height: 30px;
      padding: 4px 0;
      line-height: 22px;
      resize: none;
      overflow-y: hidden;
    }
  }

  .task-modal-range-picker {
    width: auto;
    min-width: 0;
    max-width: min(100%, 20rem);
    flex: 0 1 auto;

    :deep(.ant-picker) {
      width: 100%;
      min-width: 0;
      font-size: 14px;
      color: rgb(55 65 81);
      background: transparent;
      border: none;
      box-shadow: none;
    }

    :deep(.ant-picker-input > input) {
      color: rgb(55 65 81);
    }

    :deep(.ant-picker-separator),
    :deep(.ant-picker-suffix) {
      color: rgb(156 163 175);
    }
  }

  .task-modal-time-picker {
    width: 8.3rem;
    flex: 0 0 auto;

    :deep(.ant-picker) {
      width: 100%;
      font-size: 14px;
      color: rgb(55 65 81);
      background: transparent;
      border: none;
      box-shadow: none;
    }

    :deep(.ant-picker-input > input) {
      color: rgb(55 65 81);
    }

    :deep(.ant-picker-suffix) {
      color: rgb(156 163 175);
    }
  }

  /* class 在原生 textarea 上，与父选择器+子 textarea 的写法不匹配 */
  :deep(textarea.task-modal-details.ant-input) {
    box-sizing: border-box;
    width: 100%;
    margin: 0;
    padding: 4px 0 !important;
    padding-inline: 0 !important;
    resize: vertical;
    min-height: 120px;
    font: inherit;
    font-size: 15px;
    line-height: 1.625;
    color: rgb(107 114 128);
    background: rgb(255 255 255);
    border-radius: 8px;
  }

  /* 无 prefix/suffix 时 class 在原生 input 上，不是 affix 包裹层 */
  :deep(input.task-modal-subtask-title-input.ant-input) {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    padding-inline: 0 !important;
    font-size: 15px;
    color: rgb(17 24 39);

    &:focus,
    &.ant-input-focused {
      border: none !important;
      box-shadow: none !important;
    }
  }

  /* 与外层灰底卡片一致，不用主弹窗详情区的白底 */
  :deep(textarea.task-modal-details.task-modal-subtask-draft-details.ant-input) {
    min-height: 72px;
    background: transparent !important;
  }

  .task-modal-subtask-weight-input {
    :deep(.ant-input-number) {
      width: 100%;
    }

    :deep(.ant-input-number-input) {
      font-size: 14px;
      color: rgb(55 65 81);
    }
  }
</style>
