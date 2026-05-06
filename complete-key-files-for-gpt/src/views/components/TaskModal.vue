<template>
  <BasicModal
    v-bind="$attrs"
    width="720px"
    wrap-class-name="task-modal-redesign"
    :body-style="taskModalBodyStyle"
    :can-fullscreen="false"
    :show-ok-btn="false"
    :show-cancel-btn="false"
    :closable="true"
    @register="registerModel"
  >
    <template #title>
      <div class="task-modal-title-placeholder h-6 w-full bg-white" aria-hidden="true" />
    </template>

    <template #closeIcon>
      <span class="task-modal-close-wrap">
        <Tooltip :title="t('component.modal.close')" placement="bottom">
          <CloseOutlined class="task-modal-close-icon" role="button" @click="handleFooterCancel" />
        </Tooltip>
      </span>
    </template>

    <template #footer>
      <div
        class="task-modal-footer-inner flex w-full items-center justify-between border-t border-gray-50 bg-white px-8 py-5"
      >
        <div class="task-modal-footer-icons flex min-w-0 flex-1 flex-wrap items-center gap-5">
        </div>
        <div class="task-modal-footer-actions flex shrink-0 items-center gap-3">
          <Button class="task-modal-btn-cancel" @click="handleFooterCancel">取消</Button>
          <Button
            type="primary"
            :loading="saveLoading"
            class="task-modal-btn-ok"
            @click="handleSave"
          >
            {{ getOkText }}
          </Button>
        </div>
      </div>
    </template>

    <BasicForm @register="registerForm" class="task-modal-form" :label-width="0" :colon="false">
      <template #taskTitle="{ model }">
        <Input
          v-model:value="model.name"
          class="task-modal-title-input"
          placeholder="请输入任务主题"
          :bordered="false"
          autocomplete="off"
        />
      </template>

      <template #assignedTo="{ model }">
        <div class="mt-2 task-modal-row flex items-start gap-4">
          <UserOutlined class="task-modal-row-icon mt-0.5 shrink-0" />
          <div class="task-modal-assignee-inner flex min-h-10 min-w-0 flex-1 flex-col gap-2">
            <Mentions
              v-model:value="mentionDraft"
              :options="taskAssigneeMentionOptions"
              :placeholder="assigneeMentionPlaceholder(model.assignedTo)"
              prefix="@"
              :rows="1"
              :get-popup-container="getPopupContainer"
              class="task-modal-mentions ant-mentions-borderless w-full min-w-0 border-0 bg-transparent shadow-none"
              @select="(opt) => onAssigneeSelect(opt, model)"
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
              <template v-for="name in parseAssignees(model.assignedTo)" :key="name">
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
                    tabindex="-1"
                    class="ml-1.5 flex shrink-0 cursor-pointer items-center justify-center rounded p-0.5 text-blue-600 opacity-60 hover:opacity-100"
                    aria-label="移除"
                    @click="removeAssignee(name, model)"
                  >
                    <CloseOutlined class="text-[12px]" />
                  </button>
                </span>
              </template>
            </div>
          </div>
        </div>
      </template>

      <template #timeLimit="{ model }">
        <!-- 对齐设计稿：旗标 + 时限胶囊（铃铛/清除）| 优先级 | 督办 + 定期 -->
        <div class="task-modal-row flex items-center gap-4 text-gray-500">
          <FlagOutlined class="task-modal-row-icon shrink-0" />
          <div
            class="task-modal-meta-inline flex min-w-0 flex-1 flex-wrap items-center gap-[4px] sm:gap-[6px]"
          >
            <div class="task-modal-deadline-pickers flex min-w-0 flex-wrap items-center gap-1.5">
              <Tooltip title="选择截止日期" placement="top">
                <DatePicker
                :value="deadlinePickerValue(model.timeLimit)"
                class="task-modal-range-picker min-w-0"
                format="YYYY年M月D日"
                placeholder="选择截止日期"
                :disabled-date="disabledLimitDate"
                :get-popup-container="getModalOverlayContainer"
                @update:value="(v) => onDeadlineChange(model, v)"
              />
              </Tooltip>

              <!-- 不参与 Form.Item 字段收集，仅 DatePicker 作为 timeLimit 项的收集控件 -->
              <FormItemRest>
                <!-- 可选时分不应继承 timeLimit 校验错误样式（未选截止日期时整项报错） -->
                <NoFormStatus>
                  <Tooltip title="选择截止时间（可选）" placement="top">  
                    <TimePicker
                      :value="deadlineTimePickerValue(model)"
                      format="HH:mm"
                      placeholder="时分（可选）"
                      allow-clear
                      class="task-modal-time-picker min-w-0 shrink-0"
                      :get-popup-container="getModalOverlayContainer"
                      @update:value="(v) => onDeadlineTimeChange(model, v)"
                    />
                  </Tooltip>
                </NoFormStatus>
              </FormItemRest>
            </div>
            <template v-if="isParent">
              <div class="task-modal-meta-divider mx-1 h-4 w-px shrink-0 bg-gray-200"></div>
              <div
                class="task-modal-priority-trigger inline-flex min-w-0 cursor-pointer items-center rounded-md px-1 hover:bg-gray-50"
              >
                <Tooltip title="重要紧急程度" placement="top">
                  <FormItemRest>
                    <Select
                      v-model:value="model.importanceLevel"
                      :options="importanceLevelOptions"
                      :bordered="false"
                      :get-popup-container="getModalOverlayContainer"
                      class="task-modal-priority-select"
                    >
                      <template #suffixIcon>
                        <DownOutlined class="text-sm text-gray-500" />
                      </template>
                    </Select>
                  </FormItemRest>
                </Tooltip>
              </div>
              <div class="task-modal-meta-divider mx-1 h-4 w-px shrink-0 bg-gray-200"></div>
              <div class="flex min-w-0 shrink-0 items-center gap-3 sm:gap-4">
                <Tooltip title="是否督办" placement="top">
                  <div
                    class="task-modal-shield-wrap"
                    role="button"
                    tabindex="0"
                    aria-label="督办"
                    @click="toggleSupervised(model)"
                    @keydown.enter.prevent="toggleSupervised(model)"
                    @keydown.space.prevent="toggleSupervised(model)"
                  >
                    <SvgIcon
                      class="task-modal-shield"
                      :name="
                        model.isSupervised === IsSupervised.YES
                          ? 'task-shield-du-active'
                          : 'task-shield-du-inactive'
                      "
                      :size="24"
                    />
                  </div>
                </Tooltip>
              </div>
              <div class="task-modal-meta-divider mx-1 h-4 w-px shrink-0 bg-gray-200"></div>
              <Tooltip title="定期任务" placement="top">
                <Dropdown
                  v-model:open="repeatCycleDropdownOpen"
                  placement="bottom"
                  :trigger="['click']"
                  :get-popup-container="getModalOverlayContainer"
                  overlay-class-name="task-repeat-cycle-dropdown"
                >
                  <span
                    :class="[
                      'inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center',
                      model.repeatCycle !== TaskRepeatCycle.NONE
                        ? 'text-blue-600 hover:text-blue-700'
                        : 'text-gray-400 hover:text-gray-500',
                    ]"
                    role="button"
                    tabindex="0"
                    @click.stop
                  >
                    <SyncOutlined class="text-base" />
                  </span>
                  <template #overlay>
                    <Menu
                      v-model:selected-keys="repeatCycleMenuSelectedKeys"
                      selectable
                      class="task-repeat-cycle-menu"
                      @click="handleRepeatCycleMenuClick"
                    >
                      <Menu.Item v-for="item in taskRepeatCycleMenuItems" :key="item.key">
                        {{ item.label }}
                      </Menu.Item>
                    </Menu>
                  </template>
                </Dropdown>
              </Tooltip>
            </template>
          </div>
        </div>
      </template>

      <template #details="{ model }">
        <div class="task-modal-row flex items-start gap-4">
          <AlignLeftOutlined class="task-modal-row-icon mt-0.5 shrink-0" />
          <Input.TextArea
            v-model:value="model.details"
            class="task-modal-details"
            :rows="5"
            :bordered="false"
            placeholder="请输入任务详情"
          />
        </div>
      </template>

      <template #weight="{ model }">
        <div class="task-modal-row flex items-center gap-4">
          <PercentageOutlined class="task-modal-row-icon shrink-0" />
          <div class="flex min-w-0 flex-1 items-center gap-2">
            <InputNumber
              v-model:value="model.weight"
              :min="1"
              :max="100"
              :precision="0"
              placeholder="任务权重"
              class="task-modal-subtask-weight-input max-w-[200px]"
            />
            <span class="text-sm text-gray-500">%</span>
          </div>
        </div>
      </template>

      <template #subtaskAttachmentsInline>
        <div
          v-if="!isParent"
          class="task-modal-row task-modal-attachments-row flex items-start gap-4 pt-2"
        >
          <PaperClipOutlined class="task-modal-row-icon mt-0.5 shrink-0" />
          <div class="min-w-0 flex-1 space-y-3">
            <div class="text-sm text-gray-400">
              <template v-if="task.attachments.length === 0">0 个附件</template>
              <template v-else-if="attachmentsTotalBytes > 0">
                {{ task.attachments.length }} 个附件（{{ formatFileSize(attachmentsTotalBytes) }}）
              </template>
              <template v-else>{{ task.attachments.length }} 个附件</template>
            </div>
            <div
              v-for="(attachment, index) in task.attachments"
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
              @click="handleAddFromResource"
            >
              <span class="mr-1.5 text-lg font-light leading-none">+</span>
              添加附件
            </button>
          </div>
        </div>
      </template>

      <template #attachmentsInline>
        <div
          v-if="showSubtaskTools"
          class="task-modal-row task-modal-attachments-row flex items-start gap-4 pt-2"
        >
          <PaperClipOutlined class="task-modal-row-icon mt-0.5 shrink-0" />
          <div class="min-w-0 flex-1 space-y-3">
            <div class="text-sm text-gray-400">
              <template v-if="task.attachments.length === 0">0 个附件</template>
              <template v-else-if="attachmentsTotalBytes > 0">
                {{ task.attachments.length }} 个附件（{{ formatFileSize(attachmentsTotalBytes) }}）
              </template>
              <template v-else>{{ task.attachments.length }} 个附件</template>
            </div>
            <div
              v-for="(attachment, index) in task.attachments"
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
              @click="handleAddFromResource"
            >
              <span class="mr-1.5 text-lg font-light leading-none">+</span>
              添加附件
            </button>
          </div>
        </div>
      </template>

      <template #subtasksInline>
        <div
          v-if="showSubtaskTools"
          class="task-modal-row task-modal-subtasks-row flex items-start gap-4 pt-2"
        >
          <PartitionOutlined class="task-modal-row-icon mt-2 shrink-0" />
          <div class="min-w-0 flex-1 space-y-3">
            <div class="text-sm text-gray-400">{{ task.subtasks.length }} 个子任务</div>
            <div v-if="task.subtasks.length > 0" class="flex flex-col gap-2">
              <template v-for="(subtask, index) in task.subtasks" :key="index">
                <SubtaskDraftForm
                  v-if="editingSubtaskIndex === index"
                  ref="subtaskDraftFormRef"
                  v-model:mention-draft="subtaskMentionDraft"
                  :draft="subtaskDraft"
                  :mention-options="taskAssigneeMentionOptions"
                  :get-popup-container="getPopupContainer"
                  :get-modal-overlay-container="getModalOverlayContainer"
                  :disabled-limit-date="disabledLimitDate"
                  :deadline-picker-value="deadlinePickerValue"
                  :deadline-time-picker-value="deadlineTimePickerValue"
                  :on-deadline-change="onDeadlineChange"
                  :on-deadline-time-change="onDeadlineTimeChange"
                  :format-file-size="formatFileSize"
                  :parse-assignees="parseAssignees"
                  :on-assignee-select="onSubtaskAssigneeSelect"
                  :on-remove-assignee="removeSubtaskAssignee"
                  :submit-label="subtaskSubmitLabel"
                  :show-cancel="true"
                  @confirm="handleSubtaskConfirm"
                  @cancel="cancelSubtaskEdit"
                  @request-upload="handleSubtaskAddFromResource"
                />
                <div
                  v-else
                  class="flex items-center gap-2 rounded border border-gray-200 bg-white px-2 py-1.5"
                >
                  <span class="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700">
                    子任务
                  </span>
                  <span class="min-w-0 flex-1 truncate text-gray-900">{{ subtask.name }}</span>
                  <span class="shrink-0 text-xs text-gray-500">权重 {{ subtask.weight }}%</span>
                  <span v-if="subtask.timeLimit?.[1]" class="shrink-0 text-xs text-gray-500">
                    截至{{ formatSubtaskDeadlineLabel(subtask.timeLimit[1]) }}
                  </span>
                  <span
                    v-if="(subtask.attachments?.length ?? 0) > 0"
                    class="shrink-0 text-xs text-gray-500"
                  >
                    {{ subtask.attachments!.length }} 个附件
                  </span>
                  <button
                    type="button"
                    class="ml-1 shrink-0 rounded px-1.5 py-0.5 text-gray-400 hover:text-blue-600"
                    aria-label="编辑子任务"
                    @click="beginEditSubtask(index)"
                  >
                    <EditOutlined class="text-[12px]" />
                  </button>
                  <button
                    type="button"
                    class="shrink-0 rounded px-2 py-0.5 text-gray-400 hover:text-gray-600"
                    aria-label="移除子任务"
                    @click="removeSubtaskAt(index)"
                  >
                    <CloseOutlined class="text-[12px]" />
                  </button>
                </div>
              </template>
            </div>
            <SubtaskDraftForm
              v-if="subtaskAddPanelOpen && editingSubtaskIndex === null"
              ref="subtaskDraftFormRef"
              v-model:mention-draft="subtaskMentionDraft"
              :draft="subtaskDraft"
              :mention-options="taskAssigneeMentionOptions"
              :get-popup-container="getPopupContainer"
              :get-modal-overlay-container="getModalOverlayContainer"
              :disabled-limit-date="disabledLimitDate"
              :deadline-picker-value="deadlinePickerValue"
              :deadline-time-picker-value="deadlineTimePickerValue"
              :on-deadline-change="onDeadlineChange"
              :on-deadline-time-change="onDeadlineTimeChange"
              :format-file-size="formatFileSize"
              :parse-assignees="parseAssignees"
              :on-assignee-select="onSubtaskAssigneeSelect"
              :on-remove-assignee="removeSubtaskAssignee"
              :submit-label="subtaskSubmitLabel"
              :show-cancel="true"
              @confirm="handleSubtaskConfirm"
              @cancel="cancelSubtaskAddPanel"
              @request-upload="handleSubtaskAddFromResource"
            />
            <button
              v-if="!subtaskAddPanelOpen"
              type="button"
              class="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-gray-200 bg-white py-2 text-sm text-gray-500 transition-colors hover:border-blue-200 hover:text-blue-600"
              @click="openSubtaskAddPanel"
            >
              <span class="text-lg font-light leading-none">+</span>
              添加子任务
            </button>
          </div>
        </div>
      </template>
    </BasicForm>

    <BasicDirectlyUpload
      ref="BasicDirectlyUploadRef"
      multiple
      :before-upload="handleBeforeUpload"
      @change="handleUploadChange"
    />
    <BasicDirectlyUpload
      ref="SubtaskBasicDirectlyUploadRef"
      multiple
      :before-upload="handleBeforeUpload"
      @change="handleSubtaskUploadChange"
    />
  </BasicModal>

  <Modal
    v-model:open="repeatCustomVisible"
    title="自定义时间"
    width="420px"
    :mask-closable="false"
    ok-text="确定"
    cancel-text="取消"
    destroy-on-close
    @ok="handleRepeatCustomOk"
    @cancel="handleRepeatCustomCancel"
  >
    <div class="flex flex-wrap items-center gap-2 py-3">
      <span class="shrink-0 text-gray-700">重复频率：</span>
      <Select
        v-model:value="customRepeatInterval"
        :options="repeatIntervalSelectOptions"
        class="min-w-[120px]"
        placeholder="请选择间隔"
      />
      <Select
        v-model:value="customRepeatUnit"
        :options="repeatUnitSelectOptions"
        class="min-w-[100px]"
        placeholder="请选择单位"
      />
    </div>
  </Modal>
</template>

<script setup lang="ts">
  import {
    Button,
    Dropdown,
    FormItemRest,
    Input,
    InputNumber,
    Menu,
    Mentions,
    Modal,
    DatePicker,
    TimePicker,
    Select,
    Tooltip,
  } from 'ant-design-vue';
  import { NoFormStatus } from 'ant-design-vue/es/form/FormItemContext';
  import {
    AlignLeftOutlined,
    CloseOutlined,
    DownOutlined,
    EditOutlined,
    FileTextOutlined,
    FlagOutlined,
    PaperClipOutlined,
    PartitionOutlined,
    PercentageOutlined,
    SyncOutlined,
    UserOutlined,
  } from '@ant-design/icons-vue';
  import dayjs from 'dayjs';
  import type { CSSProperties } from 'vue';
  import { ref } from 'vue';

  import { IsSupervised, TaskRepeatCycle } from '@/api/asset-management-tasks/model';
  import { BasicDirectlyUpload } from '@/components/Basic';
  import { SvgIcon } from '@/components/Icon';
  import { BasicForm, useForm } from '@/components/Form';
  import { BasicModal } from '@/components/Modal';
  import { useI18n } from '@/hooks/web/useI18n';
  import { getPopupContainer } from '@/utils';
  import { formatFileSize } from '@/utils/file/formatFileSize';
  import {
    deadlinePickerValue,
    deadlineTimePickerValue,
    disabledLimitDate,
    formatSubtaskDeadlineLabel,
    parseAssignees,
  } from '@/utils/task';

  import {
    getFormSchema,
    importanceLevelOptions,
    taskRepeatCycleMenuItems,
    taskRepeatIntervalSelectOptions,
    taskRepeatUnitOptions,
    TASK_ASSIGNEE_MENTION_OPTIONS,
  } from '../data';
  import {
    onDeadlineChange,
    onDeadlineTimeChange,
    useTaskModalAssignees,
    useTaskModalLifecycle,
    useTaskModalRepeatCycle,
    useTaskModalState,
    useTaskModalSubtasks,
    useTaskModalUploads,
  } from '../hooks';

  import SubtaskDraftForm from './SubtaskDraftForm.vue';

  /** 挂到 body，避免 Modal 内滚动层与 overflow:hidden 导致 Picker/Select 偏移、时间面板无法关闭 */
  function getModalOverlayContainer() {
    return document.body;
  }

  const { t } = useI18n();

  /** 已有分派人时提示「继续添加」，避免与空状态文案重复 */
  function assigneeMentionPlaceholder(assignedTo: string | undefined | null) {
    return parseAssignees(assignedTo).length > 0
      ? '输入 @ 继续添加分派对象'
      : '请输入 @ 添加分派对象';
  }

  const taskAssigneeMentionOptions = TASK_ASSIGNEE_MENTION_OPTIONS;
  const repeatIntervalSelectOptions = taskRepeatIntervalSelectOptions;
  const repeatUnitSelectOptions = taskRepeatUnitOptions;

  const emit = defineEmits(['register', 'success']);

  /** 内容区超过该高度出现纵向滚动，避免整窗过高撑出视口（标题/底栏由 Modal 固定，仅中间滚动） */
  const taskModalBodyStyle: CSSProperties = {
    padding: 0,
    maxHeight: 'min(520px, calc(100vh - 200px))',
    overflowY: 'auto',
    overflowX: 'hidden',
  };

  /**
   * 弹窗模式与「表单外」父任务草稿：子任务列表、附件挂在 task 上，与 BasicForm 主模型并行。
   * - modalType：addParent / editSubtask 等，与 openModal 入参一致
   * - isParent：是否按父任务展示（影响是否显示子任务/附件区）
   * - task：承载 subtasks、attachments 及与列表相关的父任务字段副本
   * - showSubtaskTools：是否渲染子任务与附件工具区（新建父任务时为 true）
   * - attachmentsTotalBytes：附件总大小，用于文案展示
   */
  const { modalType, isParent, task, showSubtaskTools, attachmentsTotalBytes } = useTaskModalState();

  /** 隐藏上传组件实例：主任务附件、子任务附件各一个，由 useTaskModalUploads 触发 click */
  const BasicDirectlyUploadRef = ref<InstanceType<typeof BasicDirectlyUpload>>();
  const SubtaskBasicDirectlyUploadRef = ref<InstanceType<typeof BasicDirectlyUpload>>();

  /**
   * 封装表单：schema 来自 data.getFormSchema，与模板 BasicForm 绑定。
   * - registerForm：注册到 BasicForm，与模板 @register 对应
   * - validate：点「创建/保存」时整表校验
   * - resetFields：弹窗每次打开时清空表单模型
   * - setFieldsValue：写入表单字段（督办切换、分派人、定期任务、打开灌数等均通过它）
   * - getFieldsValue：读取当前表单模型（分派人串行合并、子任务确认时取优先级/督办等）
   */
  const [registerForm, { validate, resetFields, setFieldsValue, getFieldsValue, clearValidate }] =
    useForm({
    labelWidth: 0,
    labelAlign: 'left',
    showActionButtonGroup: false,
    schemas: getFormSchema(),
  });

  /**
   * 主任务分派行：Mentions 输入与 assignedTo 字段同步，避免 setFieldsValue 异步导致连续 @ 丢人。
   * - mentionDraft：Mentions 受控草稿，选人后清空
   * - onAssigneeSelect：从选项追加一名分派人
   * - removeAssignee：从标签移除一名分派人
   * - resetAssigneeMutex：弹窗打开时重置串行队列（由 lifecycle 调用）
   */
  const { mentionDraft, onAssigneeSelect, removeAssignee, resetAssigneeMutex } =
    useTaskModalAssignees({ getFieldsValue, setFieldsValue });

  /**
   * 定期任务：下拉菜单、自定义间隔弹窗与表单 repeatCycle / repeatInterval / repeatUnit 同步。
   * - repeatCycleDropdownOpen：定期图标下拉的展开状态
   * - repeatCycleMenuSelectedKeys：菜单当前选中项（与设计稿周期选项对应）
   * - repeatCustomVisible：「自定义」二次弹窗显隐
   * - customRepeatInterval / customRepeatUnit：自定义弹窗内的间隔数值与单位
   * - syncRepeatCycleMenuKeys：根据表单 repeatCycle 同步菜单高亮（打开弹窗/选预设时调用）
   * - handleRepeatCustomOk / handleRepeatCustomCancel：自定义弹窗确定/取消
   * - handleRepeatCycleMenuClick：下拉菜单项点击（选 CUSTOM 时打开自定义弹窗）
   */
  const {
    repeatCycleDropdownOpen,
    repeatCycleMenuSelectedKeys,
    repeatCustomVisible,
    customRepeatInterval,
    customRepeatUnit,
    syncRepeatCycleMenuKeys,
    handleRepeatCustomOk,
    handleRepeatCustomCancel,
    handleRepeatCycleMenuClick,
  } = useTaskModalRepeatCycle({ getFieldsValue, setFieldsValue });

  /**
   * 子任务列表与编辑草稿（数据落在 task.subtasks，与主表单并行）。
   * - subtaskDraft：当前编辑/新增子任务的 reactive 草稿
   * - subtaskMentionDraft：子任务分派 Mentions 草稿
   * - subtaskDraftFormRef：子任务表单组件实例，用于确认后聚焦标题
   * - subtaskAddPanelOpen：底部「添加子任务」展开面板是否打开
   * - editingSubtaskIndex：正在编辑的子任务下标，null 表示非行内编辑
   * - subtaskSubmitLabel：子任务按钮文案（「保存」/「添加子任务」）
   * - resetSubtaskPanelState：清空子任务 UI（lifecycle 在弹窗打开时调用）
   * - beginEditSubtask / openSubtaskAddPanel：进入行内编辑或打开新增面板
   * - cancelSubtaskEdit / cancelSubtaskAddPanel：取消编辑或关闭新增面板
   * - handleSubtaskConfirm：校验后合并进 task.subtasks
   * - removeSubtaskAt：删除一条子任务并修正编辑下标
   * - onSubtaskAssigneeSelect / removeSubtaskAssignee：子任务分派人增删
   */
  const {
    subtaskDraft,
    subtaskMentionDraft,
    subtaskDraftFormRef,
    subtaskAddPanelOpen,
    editingSubtaskIndex,
    subtaskSubmitLabel,
    resetSubtaskPanelState,
    beginEditSubtask,
    openSubtaskAddPanel,
    cancelSubtaskEdit,
    cancelSubtaskAddPanel,
    handleSubtaskConfirm,
    removeSubtaskAt,
    onSubtaskAssigneeSelect,
    removeSubtaskAssignee,
  } = useTaskModalSubtasks({ task, getFieldsValue });

  /**
   * 附件：拦截实际上传，仅在 change 里把文件写入主任务或子任务草稿。
   * - handleBeforeUpload：返回 false，走本地选择逻辑
   * - handleAddFromResource / handleSubtaskAddFromResource：触发隐藏 BasicDirectlyUpload 选文件
   * - handleUploadChange：主任务 task.attachments 追加一条
   * - handleSubtaskUploadChange：当前 subtaskDraft.attachments 追加一条
   */
  const {
    handleBeforeUpload,
    handleAddFromResource,
    handleUploadChange,
    handleSubtaskAddFromResource,
    handleSubtaskUploadChange,
  } = useTaskModalUploads({
    task,
    subtaskDraft,
    BasicDirectlyUploadRef,
    SubtaskBasicDirectlyUploadRef,
  });

  /**
   * 弹窗生命周期与提交：useModalInner 灌数/重置、保存时组装 payload 并 emit。
   * - registerModel：注册到 BasicModal，与模板 @register 对应
   * - handleFooterCancel：关闭弹窗
   * - handleSave：校验、子任务权重和 100% 校验、emit('success')
   * - saveLoading：主按钮 loading
   * - getOkText：主按钮文案（创建/保存）
   * - toggleSupervised：点击督办图标时切换 isSupervised
   * 入参中的 emitSuccess、validate、resetFields、setFieldsValue、modalType、isParent、task、
   * mentionDraft、resetAssigneeMutex、syncRepeatCycleMenuKeys、resetSubtaskPanelState 由上层注入，供打开/保存与多 hook 协同。
   */
  const {
    registerModel,
    handleFooterCancel,
    handleSave,
    saveLoading,
    getOkText,
    toggleSupervised,
  } = useTaskModalLifecycle({
    emitSuccess: (payload) => emit('success', payload),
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
  });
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

  .task-modal-subtask-weight-input {
    :deep(.ant-input-number) {
      width: 100%;
    }

    :deep(.ant-input-number-input) {
      font-size: 14px;
      color: rgb(55 65 81);
    }
  }

  /* 对齐参考：bg-gray-100 px-3 py-1.5 rounded border-transparent hover:border-gray-200 */
  .task-modal-range-wrap {
    border-radius: 6px;
    border: 1px solid transparent;
    background: rgb(243 244 246);
    padding: 6px 12px; /* py-1.5 px-3 */
    transition: border-color 0.15s;

    &:hover {
      border-color: rgb(229 231 235);
    }
  }

  .task-modal-range-clear {
    background: transparent;
    border: none;
    line-height: 1;
    cursor: pointer;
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

  .task-modal-priority-select {
    min-width: 88px;

    :deep(.ant-select-selector) {
      display: flex !important;
      align-items: center !important;
      min-height: 24px !important;
      height: 24px !important;
      padding: 0 6px 0 8px !important;
      border: none !important;
      box-shadow: none !important;
      background: transparent !important;
    }

    :deep(.ant-select-selection-item) {
      display: flex;
      align-items: center;
      line-height: 1;
      font-size: 14px;
      color: rgb(55 65 81);
    }

    :deep(.ant-select-arrow) {
      height: 24px;
      margin-top: 0;
      top: 0;
      display: flex;
      align-items: center;
    }

    :deep(.ant-select-suffix) {
      display: inline-flex;
      align-items: center;
    }

    &:hover :deep(.ant-select-selector) {
      background: rgb(249 250 251) !important;
      border-radius: 6px;
    }
  }

  /*
   * ATextarea 会把传入的 class 合并到原生 textarea 上（不是外层 div），
   * 不能用「.task-modal-details 内的 textarea」，须匹配同一元素。
   */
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

  .task-modal-shield-wrap {
    display: inline-flex;
    height: 24px;
    width: 24px;
    min-width: 24px;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: opacity 0.15s;

    &:hover {
      opacity: 0.9;
    }
  }

  .task-modal-shield {
    display: block;
    height: 24px;
    width: 24px;
    min-width: 24px;
  }

  .task-modal-footer-icon-btn {
    color: rgb(156 163 175);

    &:hover {
      color: rgb(75 85 99);
      background: transparent;
    }
  }
</style>

<style lang="scss">
  /* 参考 docs/private/任务弹窗.html：PingFang / 微软雅黑、720 卡片、rounded-xl、custom-shadow */
  .task-modal-redesign {
    font-family: 'PingFang SC', 'Microsoft YaHei', ui-sans-serif, system-ui, sans-serif;

    .ant-modal-content {
      overflow: hidden;
      border: 1px solid rgb(243 244 246);
      border-radius: 12px;
      box-shadow:
        0 10px 25px -5px rgb(0 0 0 / 10%),
        0 8px 10px -6px rgb(0 0 0 / 10%);
      padding: 0;
    }

    /* 参考：关闭钮 absolute top-4 right-4，图标 w-6 h-6 */
    .ant-modal-close {
      top: 16px;
      inset-inline-end: 16px;
      width: auto;
      height: auto;
    }

    /* 任务主题已移入 BasicForm，标题区仅保留占位以便关闭钮布局 */
    .ant-modal-header {
      padding: 16px 32px 0;
      border-bottom: none;
      margin: 0;
      min-height: 0;
    }

    .ant-modal-title {
      min-height: 0;
      margin: 0;
    }

    /* space-y-6：标题区与首行字段 24px；整体左右与参考 p-8 一致 */
    .ant-modal-body {
      padding: 24px 32px 0;
    }

    .ant-modal-footer {
      padding: 0;
      border-top: none;
      margin: 0;
    }

    /* 与任务主题 placeholder 一致：wrap-class-name 覆盖主弹窗与子任务卡片内各字段 */
    .task-modal-title-input::placeholder,
    textarea.task-modal-details.ant-input::placeholder,
    .task-modal-assignee-inner .ant-mentions > textarea::placeholder,
    input.task-modal-subtask-title-input.ant-input::placeholder {
      color: rgb(156 163 175);
      font-weight: 400;
      letter-spacing: 0.025em;
    }

    /* 分派 Mentions 与任务详情正文同为 15px（scoped 内 task-modal-details 已 15px） */
    .task-modal-assignee-inner .ant-mentions > textarea {
      font-size: 15px;
    }

    .task-modal-title-input {
      width: 100%;
      padding: 15px 5px 0;
      font-size: 20px;
      font-weight: 500;
      line-height: 1.35;
      letter-spacing: 0.025em;
      color: rgb(31 41 55);
    }

    .task-modal-close-wrap {
      display: inline-flex;
      align-items: center;
    }

    .task-modal-close-icon {
      display: block;
      padding: 0;
      font-size: 24px;
      color: rgb(156 163 175);
      cursor: pointer;
      transition: color 0.15s;

      &:hover {
        color: rgb(75 85 99);
      }
    }

    .task-modal-btn-cancel {
      height: auto;
      padding: 8px 24px;
      border: 1px solid rgb(209 213 219);
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      color: rgb(75 85 99);

      &:hover {
        border-color: rgb(209 213 219);
        color: rgb(75 85 99);
        background: rgb(249 250 251) !important;
      }
    }

    .task-modal-btn-ok.ant-btn-primary {
      min-width: 88px;
      height: auto;
      padding: 8px 24px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      background: #0052d9;
      box-shadow: 0 1px 2px 0 rgb(0 0 0 / 5%);

      &:hover {
        background: #0041b5 !important;
      }
    }
  }

  .task-modal-form {
    .ant-form-item {
      margin-bottom: 24px;
    }

    .ant-form-item:last-child {
      margin-bottom: 32px;
    }

    .ant-form-item-label {
      display: none;
    }

    /* 分派行：校验错误紧贴输入区下方，与设计稿红字位置一致 */
    .task-modal-field-assigned {
      .ant-form-item-explain-connected {
        margin-top: 4px;
      }
    }

    .task-modal-field-weight {
      .ant-form-item-explain-connected {
        margin-top: 4px;
      }
    }
  }

  .task-repeat-cycle-dropdown {
    .ant-menu-root.task-repeat-cycle-menu,
    .ant-dropdown-menu {
      min-width: 160px;
      padding: 6px 0;
      border-radius: 8px;
      box-shadow:
        0 6px 16px 0 rgb(0 0 0 / 8%),
        0 3px 6px -4px rgb(0 0 0 / 12%),
        0 9px 28px 8px rgb(0 0 0 / 5%);
    }

    .task-repeat-cycle-menu.ant-menu-vertical .ant-menu-item {
      height: auto;
      line-height: 1.5;
      padding: 10px 16px;
      margin: 0;
    }
  }
</style>
