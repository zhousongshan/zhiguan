<template>
  <div class="flex h-full w-full overflow-hidden">
    <div class="flex min-h-0 flex-1 min-w-0 flex-col">
      <div
        class="task-detail-main-shell m-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-white p-4"
      >
        <!-- 顶部 PageHeader：固定在卡片顶部，不参与下方滚动 -->
        <div class="page-header shrink-0">
          <div class="header-nav" @click="handleBack">
            <ArrowLeftOutlined class="back-icon" />
            <span class="nav-text">
              {{
                (detailData.taskCategory && taskCategoryNavLabelMap[detailData.taskCategory]) ||
                '资管任务'
              }}
              / {{ detailData.name || '详情' }}
            </span>
          </div>
        </div>
        <!-- 标题与操作：固定在导航下方，不参与滚动 -->
        <div class="detail-title-bar mb-4 flex shrink-0 items-start justify-between">
          <div>
            <div class="text-2xl font-bold">{{ detailData.name }}</div>
            <div
              class="flex items-center my-4"
              v-if="isEdit && detailData.importanceLevel && detailData?.timeLimit?.length"
            >
              <Tag :color="importanceLevelMap[detailData.importanceLevel].color">{{
                importanceLevelMap[detailData.importanceLevel].label
              }}</Tag>
              <!-- <div class="w-1 h-1 bg-gray-300 rounded-full mx-2"></div> -->
              <span class="text-gray-500">{{
                formatTaskTimeLimitLabel(detailData.timeLimit)
              }}</span>
            </div>
          </div>
          <div class="flex shrink-0 gap-2">
            <Button @click="handleCancelEdit" v-if="isEdit">取消</Button>
            <Button type="primary" @click="handleEditTask" v-if="!isEdit">执行</Button>
            <Button
              type="primary"
              :disabled="saveButtonCooldown"
              @click="handleSaveEdit"
              v-if="isEdit"
            >
              保存
            </Button>
          </div>
        </div>
        <div class="detail-body-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div class="detail-form-card">
            <!-- 编辑态：按任务业务类型切换主内容区 -->
            <template v-if="isEdit">
              <AssetTaskRatingDetailTabs
                v-if="resolvedTaskCategory === TaskCategory.RATING"
                v-model:active-key="mainActiveTabKey"
                v-model:task-situation="taskSituationForm"
                :detail-data="detailData"
              />
              <EnterpriseArchiveNewForm
                v-else-if="resolvedTaskCategory === TaskCategory.ENTERPRISE_ARCHIVE"
              />
              <AssetTaskFinancialReportPlaceholder
                v-else-if="resolvedTaskCategory === TaskCategory.FINANCIAL_REPORT_UPLOAD"
              />
            </template>
            <!-- 非编辑态：无外层 Tab，仅表单 + 子任务/附件 -->
            <template v-else>
              <BasicForm @register="registerForm" :schemas="schema" />
              <!-- 子任务列表 -->
              <Tabs v-model:activeKey="activeTab">
                <!-- 子任务列表 -->
                <TabPane key="subtasks" tab="子任务">
                  <div class="flex min-w-0 w-full flex-col gap-3">
                    <div
                      v-if="detailData?.subtasks?.length"
                      class="flex min-w-0 w-full flex-col gap-2"
                    >
                      <div class="w-full min-w-0 overflow-x-auto rounded border border-gray-200">
                        <div
                          v-for="(subtask, index) in detailData.subtasks"
                          :key="index"
                          class="w-max border-b border-gray-200 last:border-b-0"
                        >
                          <div
                            class="subtask-table-row grid min-w-[998px] grid-cols-[110px_150px_88px_180px_72px_176px_100px] items-center gap-x-3 px-3 py-2"
                          >
                            <div
                              class="flex min-w-0 items-center gap-2 px-2 py-1 bg-gray-100 rounded"
                            >
                              <Checkbox
                                :checked="subtask.status === TaskStatus.COMPLETED"
                                @change="handleSubtaskStatusChange(subtask, $event)"
                              />
                              <span class="shrink-0 text-sm text-gray-700">子任务</span>
                            </div>
                            <div class="min-w-0 truncate text-gray-900" :title="subtask.name">
                              {{ subtask.name }}
                            </div>
                            <div class="min-w-0 truncate text-center text-sm text-gray-600">
                              权重: {{ subtask.weight }}%
                            </div>
                            <div
                              class="min-w-0 truncate text-center text-sm text-gray-600"
                              :title="subtask.assignedTo"
                            >
                              {{ subtask.assignedTo }}
                            </div>
                            <div class="min-w-0 truncate text-center text-sm text-gray-600">
                              {{
                                {
                                  [TaskStatus.PROCESSING]: '进行中',
                                  [TaskStatus.COMPLETED]: '已完成',
                                  [TaskStatus.WARNING]: '预警',
                                  [TaskStatus.EXPIRED]: '超期限',
                                }[subtask.status || TaskStatus.PROCESSING]
                              }}
                            </div>
                            <div class="min-w-0 truncate text-center text-sm text-gray-600">
                              {{ formatSubtaskDeadlineDisplay(subtask.timeLimit?.[1]) }}
                            </div>
                            <div class="flex min-w-0 items-center justify-end gap-1">
                              <Button type="link" primary size="small" @click="handleEdit(subtask)">
                                编辑
                              </Button>
                              <PopConfirmButton
                                type="link"
                                danger
                                size="small"
                                title="是否确认删除？"
                                placement="left"
                                @confirm="handleDelete(subtask)"
                              >
                                删除
                              </PopConfirmButton>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <!-- 添加子任务按钮 -->
                    <div
                      class="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded cursor-pointer hover:border-blue-500 transition-colors"
                      @click="handleAddSubtask"
                    >
                      <PlusOutlined class="text-blue-500" />
                      <span class="text-blue-500">添加子任务</span>
                    </div>
                  </div>
                </TabPane>
                <!-- 附件列表 -->
                <TabPane key="attachments" tab="关联附件">
                  <div class="flex min-w-0 w-full flex-col gap-3">
                    <div
                      v-if="detailData?.attachments?.length"
                      class="flex min-w-0 w-full flex-col gap-2"
                    >
                      <div
                        class="w-full min-w-0 overflow-x-auto rounded border border-gray-200 bg-white"
                      >
                        <div
                          v-for="(attachment, index) in detailData.attachments"
                          :key="index"
                          class="w-max border-b border-gray-200 last:border-b-0"
                        >
                          <div
                            class="attachment-table-row grid min-w-[724px] grid-cols-[240px_180px_180px_88px] items-center gap-x-3 px-3 py-2"
                          >
                            <div class="min-w-0 truncate text-gray-900" :title="attachment.name">
                              {{ attachment.name }}
                            </div>
                            <div
                              class="min-w-0 truncate text-center text-gray-900"
                              :title="attachment.uploader"
                            >
                              {{ attachment.uploader }}
                            </div>
                            <div class="min-w-0 truncate text-center text-sm text-gray-600">
                              {{ dayjs(attachment.createTime).format('YYYY年MM月DD日 HH:mm') }}
                            </div>
                            <div class="flex min-w-0 items-center justify-end">
                              <PopConfirmButton
                                type="link"
                                danger
                                size="small"
                                title="是否确认删除？"
                                placement="left"
                                @confirm="handleDeleteAttachment(attachment)"
                              >
                                删除
                              </PopConfirmButton>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <!-- 从资源添加按钮 -->
                    <div
                      class="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded cursor-pointer hover:border-blue-500 transition-colors"
                      @click="handleAddFromResource"
                    >
                      <PlusOutlined class="text-blue-500" />
                      <span class="text-blue-500">从资源添加</span>
                    </div>
                  </div>
                </TabPane>
              </Tabs>
            </template>
          </div>
          <BasicDirectlyUpload
            ref="BasicDirectlyUploadRef"
            :beforeUpload="handleBeforeUpload"
            @change="handleUploadChange"
          />
          <!-- 新建/编辑任务弹窗 -->
          <TaskModal @register="registerTaskModal" @success="handleTaskSuccess" />
          <Loading :loading="loading" />
        </div>
      </div>
    </div>
    <!-- 资管助手侧边面板 -->
    <AiAssistantSidebar />
  </div>
</template>

<script lang="ts" setup>
  import { Tabs, TabPane, Checkbox, Button, Tag } from 'ant-design-vue';
  import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons-vue';
  import dayjs from 'dayjs';
  import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
  import { useRoute, useRouter } from 'vue-router';

  import { Task, TaskStatus, Attachment, TaskCategory } from '@/api/asset-management-tasks/model';
  import {
    getTaskDetailApi,
    updateTaskApi,
    createSubtaskApi,
    deleteSubtaskApi,
    updateSubtaskApi,
    uploadTaskAttachmentApi,
    deleteTaskAttachmentApi,
  } from '@/api/asset-management-tasks';
  import { PopConfirmButton } from '@/components/Button';
  import { BasicDirectlyUpload } from '@/components/Basic';
  import { BasicForm, useForm, type FormSchema } from '@/components/Form/index';
  import { Loading } from '@/components/Loading';
  import { useModal } from '@/components/Modal';
  import { AiAssistantSidebar } from '@/components/AiAssistant';
  import { useMessage } from '@/hooks/web/useMessage';

  import TaskModal from './components/TaskModal.vue';
  import AssetTaskRatingDetailTabs from './components/AssetTaskRatingDetailTabs.vue';
  import AssetTaskFinancialReportPlaceholder from './components/AssetTaskFinancialReportPlaceholder.vue';
  import EnterpriseArchiveNewForm from '@/views/enterprise-archive/components/EnterpriseArchiveNewForm.vue';
  import {
    getDetailFormSchema,
    getDetailEditFormSchema,
    importanceLevelMap,
    taskCategoryNavLabelMap,
  } from './data';
  import {
    ensureTaskRatingDetail,
    hydrateTaskSituationFromProjectInfo,
  } from './ratingDetailEditableHelpers';

  defineOptions({
    name: 'AssetManagementTasksDetail',
  });

  function formatSubtaskDeadlineDisplay(end: unknown): string {
    if (end == null || end === '') return '';
    const d =
      typeof end === 'string' || typeof end === 'number' || end instanceof Date
        ? dayjs(end)
        : dayjs.isDayjs(end)
          ? end
          : dayjs(String(end));
    if (!d.isValid()) return '';
    const s = String(end).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return d.format('YYYY年MM月DD日');
    if (d.hour() === 0 && d.minute() === 0 && d.second() === 0) {
      return d.format('YYYY年MM月DD日');
    }
    return `${d.format('YYYY年MM月DD日')} ${d.format('HH:mm')}`;
  }

  function safeDayjsForLimit(x: unknown) {
    if (x == null || x === '') return null;
    if (dayjs.isDayjs(x)) return x;
    if (typeof x === 'string' || typeof x === 'number' || x instanceof Date) {
      const d = dayjs(x);
      return d.isValid() ? d : null;
    }
    return null;
  }

  /** 任务时限展示：仅有截止日期时只显示「截至」；含时分时附带时间 */
  function formatTaskTimeLimitLabel(tl: unknown): string {
    if (!Array.isArray(tl) || tl.length < 2) return '时限：-';
    const start = safeDayjsForLimit(tl[0]);
    const end = safeDayjsForLimit(tl[1]);
    const sOk = start != null;
    const eOk = end != null;
    const endHasClock = eOk && (end!.hour() !== 0 || end!.minute() !== 0 || end!.second() !== 0);
    if (sOk && eOk) {
      return `时限：${start!.format('YYYY-MM-DD')} ~ ${end!.format(endHasClock ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD')}`;
    }
    if (eOk) {
      return endHasClock
        ? `时限：截至 ${end!.format('YYYY-MM-DD HH:mm')}`
        : `时限：截至 ${end!.format('YYYY-MM-DD')}`;
    }
    if (sOk) return `时限：${start!.format('YYYY-MM-DD')}`;
    return '时限：-';
  }

  function timeLimitToApiTuple(tl: unknown): [string, string] {
    if (!Array.isArray(tl) || tl.length < 2) return ['', ''];
    const fmt = (x: unknown) => {
      const d = safeDayjsForLimit(x);
      if (!d) return '';
      return d.hour() || d.minute() || d.second()
        ? d.format('YYYY-MM-DD HH:mm:ss')
        : d.format('YYYY-MM-DD');
    };
    return [fmt(tl[0]), fmt(tl[1])];
  }

  const route = useRoute();
  const router = useRouter();
  const { createMessage } = useMessage();

  const schema = ref<FormSchema[]>([]);
  // 上传组件
  const BasicDirectlyUploadRef = ref<InstanceType<typeof BasicDirectlyUpload>>();
  // 加载状态
  const loading = ref(false);
  // 子任务ID
  const subtaskId = ref<number>(0);
  // 任务ID（与路由同步；扁平化多级路由时 params.id 可能缺失，见 resolveTaskIdFromRoute）
  const id = ref<string>('');
  // 详情数据
  const detailData = ref<Partial<Task>>({});

  /** 无分类时按评分评级处理，与面包屑默认展示一致 */
  const resolvedTaskCategory = computed(
    () => detailData.value.taskCategory ?? TaskCategory.RATING,
  );

  function routeParamToOptionalString(v: unknown): string | undefined {
    const raw = Array.isArray(v) ? v[0] : v;
    if (raw === undefined || raw === null || raw === '') return undefined;
    return String(raw);
  }

  /** 任务 ID：优先 params，其次从 URL 路径解析（多级路由 flat 后 params.id 可能为空） */
  function resolveTaskIdFromRoute(): number | undefined {
    const fromParam = routeParamToOptionalString(route.params.id);
    if (fromParam !== undefined) {
      const n = Number(fromParam);
      if (Number.isFinite(n)) return n;
    }
    const m = route.path.match(/\/detail\/(\d+)/);
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n)) return n;
    }
    return undefined;
  }

  /** 当前主任务 ID（供接口调用；仅用路由与同步后的 id，避免误用未刷新的 detailData.id） */
  function resolveTaskIdForApi(): number | undefined {
    const fromRoute = resolveTaskIdFromRoute();
    if (fromRoute !== undefined) return fromRoute;
    if (id.value !== '' && id.value != null) {
      const n = Number(id.value);
      if (Number.isFinite(n)) return n;
    }
    return undefined;
  }

  watch(
    () => [route.params.id, route.path] as const,
    () => {
      const tid = resolveTaskIdFromRoute();
      if (tid !== undefined) {
        id.value = String(tid);
      }
    },
    { immediate: true },
  );

  function coerceNumericId(raw: unknown): number | undefined {
    if (raw === undefined || raw === null || raw === '') return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  }

  /**
   * 详情接口里单条子任务的主键（真实后端可能用 id、subtaskId、sub_task_id、或仅驼峰/蛇形混用）
   */
  function resolveSubtaskRecordId(record: Recordable): number | undefined {
    const r = record as Record<string, unknown>;
    for (const k of ['id', 'subtaskId', 'subTaskId', 'subtask_id', 'sub_task_id', 'taskSubId']) {
      const n = coerceNumericId(r[k]);
      if (n !== undefined) return n;
    }
    const nested = r['subtask'];
    if (nested && typeof nested === 'object') {
      const n = coerceNumericId((nested as Record<string, unknown>).id);
      if (n !== undefined) return n;
    }
    for (const key of Object.keys(r)) {
      const kl = key.toLowerCase();
      if (
        kl === 'id' ||
        (kl.includes('subtask') && kl.includes('id')) ||
        (kl.includes('sub_task') && kl.includes('id'))
      ) {
        const n = coerceNumericId(r[key]);
        if (n !== undefined) return n;
      }
    }
    return undefined;
  }

  /**
   * 将接口返回的子任务统一补上 id。
   * 若仍解析不到主键（历史脏数据 / 异常接口），按当前列表内最大 id 递增分配，避免 sid 为 undefined。
   */
  function normalizeDetailSubtasks(task: Partial<Task>) {
    const list = task.subtasks;
    if (!Array.isArray(list) || list.length === 0) return;
    let maxId = Math.max(
      0,
      ...list.map((st) => {
        const n = resolveSubtaskRecordId(st as Recordable);
        return n !== undefined ? n : 0;
      }),
    );
    task.subtasks = list.map((st) => {
      let sid = resolveSubtaskRecordId(st as Recordable);
      if (sid === undefined) {
        maxId += 1;
        sid = maxId;
      }
      const row = st as Recordable;
      if (row.id != null && row.id !== '') return st;
      return { ...row, id: sid } as typeof st;
    });
  }

  // 外层 Tab（对齐评分详情区块）
  const mainActiveTabKey = ref('project');
  // 子任务 / 关联附件
  const activeTab = ref('subtasks');
  // 编辑态「一、任务详情」Tab：项目/经营等情况（与评分申报页结构一致）
  const taskSituationForm = ref({
    establishDate: '',
    companyIntro: '',
    companyType: undefined as string | undefined,
    industry: undefined as string | undefined,
    annualProgress: '',
    operatingCondition: '',
    specialNote: '',
    litigationInfo: '',
  });

  // 是否为编辑状态
  const isEdit = ref(false);
  // 进入编辑态后短暂禁用「保存」，避免与「执行」同位置连点误触
  const saveButtonCooldown = ref(false);
  let saveCooldownTimer: ReturnType<typeof setTimeout> | null = null;

  function clearSaveCooldown() {
    if (saveCooldownTimer) {
      clearTimeout(saveCooldownTimer);
      saveCooldownTimer = null;
    }
    saveButtonCooldown.value = false;
  }

  function startSaveCooldown() {
    clearSaveCooldown();
    saveButtonCooldown.value = true;
    saveCooldownTimer = setTimeout(() => {
      saveButtonCooldown.value = false;
      saveCooldownTimer = null;
    }, 450);
  }

  // 任务弹窗
  const [
    registerTaskModal,
    { openModal: openTaskModal, closeModal: closeTaskModal, setModalProps: setTaskModalProps },
  ] = useModal();
  // 详情表单
  const [registerForm, { setFieldsValue, resetFields, setProps /*, validate */ }] = useForm({
    showActionButtonGroup: false,
  });

  // 初始化
  onMounted(async () => {
    schema.value = getDetailFormSchema();
    await loadDetail();
  });

  watch(
    () => route.fullPath,
    async (_path, prevPath) => {
      if (prevPath === undefined) return;
      await loadDetail();
    },
  );

  onUnmounted(() => {
    clearSaveCooldown();
  });

  // 返回列表
  function handleBack() {
    router.push('/asset-management-tasks/index');
  }

  // 加载详情数据
  async function loadDetail() {
    const tid = resolveTaskIdForApi();
    if (tid === undefined) return;
    try {
      loading.value = true;
      const res = await getTaskDetailApi({ id: tid });
      normalizeDetailSubtasks(res);
      detailData.value = res;
      setFieldsValue(detailData.value);
    } finally {
      loading.value = false;
    }
  }

  // 编辑任务
  async function handleEditTask() {
    if (detailData.value.taskCategory === TaskCategory.FINANCIAL_REPORT_UPLOAD) {
      router.push({
        name: 'AssetManagementDatabaseFinancialDatabase',
        query: { openUpload: '1' },
      });
      return;
    }
    const cat = detailData.value.taskCategory ?? TaskCategory.RATING;
    if (cat === TaskCategory.RATING) {
      ensureTaskRatingDetail(detailData.value);
      const hydrated = hydrateTaskSituationFromProjectInfo(detailData.value);
      if (hydrated) {
        taskSituationForm.value = hydrated;
      }
    }
    isEdit.value = true;
    startSaveCooldown();
    await resetFields();
    // 在当前页面跳转到 /static/scoring.html
    // window.location.href = '/static/scoring.html';
    schema.value = getDetailEditFormSchema();
    resetFields();
  }

  // 保存编辑
  async function handleSaveEdit() {
    try {
      const taskId = resolveTaskIdForApi();
      if (taskId === undefined) {
        createMessage.error('任务ID不存在');
        return;
      }
      const d = detailData.value;
      if (
        d.importanceLevel === undefined ||
        d.isSupervised === undefined ||
        !Array.isArray(d.timeLimit) ||
        d.timeLimit.length < 2
      ) {
        createMessage.error('任务基础信息不完整，无法保存');
        return;
      }
      loading.value = true;
      await updateTaskApi({
        taskId,
        name: d.name ?? '',
        details: d.details ?? '',
        assignedTo: d.assignedTo ?? '',
        timeLimit: timeLimitToApiTuple(d.timeLimit),
        importanceLevel: d.importanceLevel,
        isSupervised: d.isSupervised,
        remark: d.remark ?? '',
        taskCategory: d.taskCategory,
        ratingDetail: d.ratingDetail,
      });
      createMessage.success('保存成功');
      clearSaveCooldown();
      isEdit.value = false;
      schema.value = getDetailFormSchema();
      setProps({ labelWidth: 120 });
      await loadDetail();
      setFieldsValue(detailData.value);
      if (detailData.value.taskCategory === TaskCategory.RATING) {
        window.location.href = '/static/scoring.html';
      } else {
        console.log('企业档案任务保存成功');
      }
    } catch (error) {
      createMessage.error('保存失败');
    } finally {
      loading.value = false;
    }
  }

  // 取消编辑
  async function handleCancelEdit() {
    clearSaveCooldown();
    isEdit.value = false;
    await resetFields();
    schema.value = getDetailFormSchema();
    setProps({
      labelWidth: 120,
    });
    setFieldsValue(detailData.value);
  }

  // 添加子任务
  function handleAddSubtask() {
    openTaskModal(true, {
      modalType: 'addSubtask',
    });
  }

  // 编辑子任务
  function handleEdit(record: Recordable) {
    const sid = resolveSubtaskRecordId(record);
    if (sid === undefined) {
      createMessage.error('参数错误');
      return;
    }
    subtaskId.value = sid;
    openTaskModal(true, {
      modalType: 'editSubtask',
      record: record,
    });
  }

  // 删除子任务
  async function handleDelete(record: Recordable) {
    const sid = resolveSubtaskRecordId(record);
    const taskId = resolveTaskIdForApi();
    if (taskId === undefined || sid === undefined) {
      createMessage.error('参数错误');
      return;
    }

    try {
      loading.value = true;
      await deleteSubtaskApi({
        taskId,
        subtaskId: sid,
      });
      createMessage.success('删除成功');
      // 重新加载详情数据
      await loadDetail();
    } catch (error) {
      createMessage.error('删除失败');
    } finally {
      loading.value = false;
    }
  }

  // 修改子任务状态
  async function handleSubtaskStatusChange(record: Recordable, e) {
    const selected = e.target.checked;
    const sid = resolveSubtaskRecordId(record);
    const taskId = resolveTaskIdForApi();
    if (taskId === undefined || sid === undefined) {
      console.log('taskId', taskId);
      console.log('sid', sid);

      createMessage.error('参数错误');
      return;
    }

    try {
      // 根据选中状态设置任务状态：选中=已完成，未选中=进行中
      const newStatus = selected ? TaskStatus.COMPLETED : TaskStatus.PROCESSING;
      loading.value = true;
      await updateSubtaskApi({
        taskId,
        subtaskId: sid,
        status: newStatus,
      });

      // 重新加载详情数据
      await loadDetail();

      createMessage.success(selected ? '子任务已完成' : '子任务已恢复为进行中');
    } catch (error) {
      createMessage.error('更新状态失败');
      // 如果更新失败，重新加载数据以恢复复选框状态
      await loadDetail();
    } finally {
      loading.value = false;
    }
  }

  // 禁止自动上传，手动控制上传流程
  function handleBeforeUpload() {
    return false;
  }

  // 从资源添加
  function handleAddFromResource() {
    BasicDirectlyUploadRef.value?.upload();
  }

  // 选择文件后回调，实际上传附件
  async function handleUploadChange(info) {
    const file = info.file;

    const taskId = resolveTaskIdForApi();
    if (taskId === undefined) {
      createMessage.error('任务ID不存在');
      return;
    }

    if (!file) {
      createMessage.error('文件不存在');
      return;
    }

    // 获取原始文件对象（ant-design-vue的Upload组件会包装文件对象）
    const originFile = file.originFileObj || file;

    if (!(originFile instanceof File)) {
      createMessage.error('文件格式错误');
      return;
    }

    try {
      loading.value = true;

      // 调用上传接口
      const result = await uploadTaskAttachmentApi({
        taskId,
        file: originFile,
        filename: file.name || originFile.name,
      });

      // 上传成功后，更新本地附件列表
      if (!detailData.value.attachments) {
        detailData.value.attachments = [];
      }

      const newAttachment: Attachment = {
        id: result.id,
        name: result.name,
        url: result.url,
        uploader: result.uploader,
        createTime: result.createTime,
      };

      detailData.value.attachments.push(newAttachment);

      createMessage.success('附件上传成功');
    } catch (error) {
      console.error('上传附件失败:', error);
      createMessage.error('附件上传失败，请重试');
    } finally {
      loading.value = false;
    }
  }

  // 删除附件
  async function handleDeleteAttachment(attachment: Attachment) {
    const taskId = resolveTaskIdForApi();
    if (taskId === undefined || !attachment.id) {
      createMessage.error('参数错误');
      return;
    }

    try {
      loading.value = true;
      await deleteTaskAttachmentApi({
        taskId,
        attachmentId: attachment.id,
      });
      createMessage.success('删除成功');
      // 重新加载详情数据
      await loadDetail();
    } catch (error) {
      console.error('删除附件失败:', error);
      createMessage.error('删除失败');
    } finally {
      loading.value = false;
    }
  }

  // 任务弹窗成功回调
  async function handleTaskSuccess({ values, modalType }) {
    const taskId = resolveTaskIdForApi();
    if (taskId === undefined) {
      createMessage.error('任务ID不存在');
      return;
    }

    try {
      loading.value = true;

      const params = {
        name: values.name,
        details: values.details,
        weight: values.weight,
        assignedTo: values.assignedTo,
        importanceLevel: values.importanceLevel,
        isSupervised: values.isSupervised,
        attachments: values.attachments,
      };
      const timeLimit = timeLimitToApiTuple(values.timeLimit);

      if (modalType === 'addSubtask') {
        await createSubtaskApi({
          ...params,
          taskId,

          timeLimit: timeLimit,
        });
        createMessage.success('子任务创建成功');
      } else {
        await updateSubtaskApi({
          ...params,
          taskId,
          subtaskId: subtaskId.value,
          timeLimit: timeLimit,
        });
        createMessage.success('子任务更新成功');
      }
      // 关闭弹窗
      closeTaskModal();
      // 重新加载详情数据
      await loadDetail();
    } catch (error) {
      console.error('操作失败:', error);
      createMessage.error('操作失败，请重试');
    } finally {
      loading.value = false;
      setTaskModalProps({ loading: false });
    }
  }
</script>

<style lang="less" scoped>
  @page-header-height: 46px;

  /* 以本页主卡片内容宽度为参照（非视口），窄时企业档案表单改为单列 */
  .task-detail-main-shell {
    container-type: inline-size;
    container-name: task-detail-main;
  }

  @container task-detail-main (max-width:650px) {
    .detail-form-card :deep(.enterprise-archive-new-form .ant-form .ant-row > .ant-col) {
      flex: 0 0 100% !important;
      max-width: 100% !important;
    }

    /* 单列时默认表单项下边距约 24px，略收紧 */
    .detail-form-card :deep(.enterprise-archive-new-form .ant-form-item) {
      margin-bottom: 16px;
    }
  }

  .page-header {
    height: @page-header-height;

    .header-nav {
      display: flex;
      align-items: center;
      color: #595959;
      font-size: 14px;
      cursor: pointer;

      .back-icon {
        margin-right: 16px;
        font-size: 14px;
      }

      .nav-text {
        color: inherit;
      }
    }
  }

  .detail-form-card {
    min-height: 0;
    flex: 1;

    :deep(.ant-tabs) {
      .ant-tabs-content {
        padding-top: 8px;
      }
    }
  }
</style>
