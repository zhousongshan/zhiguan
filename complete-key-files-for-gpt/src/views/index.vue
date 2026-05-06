<template>
  <div class="flex h-full w-full overflow-hidden">
    <PageWrapper
      class="flex-1 min-w-0"
      contentClass="flex flex-col gap-4 overflow-y-auto"
      contentFullHeight
      fixedHeight
    >
      <!-- 任务列表 -->
      <div class="w-full flex flex-col gap-4 bg-white p-4 rounded-lg shadow relative">
        <Loading :loading="taskLoading" absolute />
        <!-- 任务栏：固定两行 — 第一行标题与统计，第二行搜索占满剩余宽度与操作按钮 -->
        <div class="flex w-full min-w-0 flex-col gap-3">
          <div class="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
            <span
              class="text-xl font-bold text-gray-900 cursor-pointer shrink-0"
              @click="handleTaskStatusClick(undefined)"
            >
              任务
            </span>
            <div
              class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 sm:flex-nowrap sm:gap-x-4 sm:gap-y-0 md:gap-x-6"
            >
              <div
                v-for="(item, index) in taskStatusList"
                :key="index"
                class="flex shrink-0 items-center gap-2 cursor-pointer"
                @click="handleTaskStatusClick(item.value)"
              >
                <span class="text-sm text-gray-500">{{ item.label }}</span>
                <span class="text-base font-medium text-gray-900">{{ item.total }}</span>
              </div>
            </div>
          </div>
          <div class="flex w-full min-w-0 items-center gap-2">
            <div class="task-toolbar-search min-w-0 flex-1">
              <a-input
                class="select-none cursor-pointer w-full min-w-0"
                placeholder="搜索"
                readonly
                tabindex="0"
                @click="handleFeaturePending"
                @mousedown.prevent
              />
            </div>
            <a-button type="primary" class="shrink-0" @click="handleCreate">
              <template #icon><PlusOutlined /></template>
              新建
            </a-button>
            <a-button class="shrink-0" @click="handleManage">管理</a-button>
          </div>
        </div>
        <!-- 列表：可视区域约 3 条高度，纵向滚动浏览全部；触底加载更多 -->
        <div
          class="flex flex-col gap-2 h-[calc(72px*3+8px*2)] min-h-0 overflow-y-auto overflow-x-hidden pr-1"
          @scroll="handleTaskListScroll"
        >
          <div
            v-for="task in taskList"
            :key="task.id"
            class="flex h-[72px] shrink-0 items-start gap-4 overflow-hidden p-2 bg-[#f3f3f3] border border-solid border-gray-200"
            :style="{
              backgroundImage: `linear-gradient(to right, #e9f7fe ${task.progress}%, transparent ${task.progress}%)`,
              backgroundRepeat: 'no-repeat',
            }"
            @click="handleTaskClick(task.id as number)"
          >
            <!-- 任务标题 -->
            <div class="text-base text-gray-900 w-[200px] line-clamp-1">
              {{ task.name }}
            </div>
            <div class="text-sm text-gray-600 line-clamp-2 flex-1">{{ task.details }}</div>

            <!-- 任务状态信息（宽度需容纳「截止 YYYY年MM月DD日 HH:mm」单行） -->
            <div class="flex shrink-0 flex-col items-start gap-1.5 w-[210px]">
              <div class="text-sm text-gray-700">{{ task.createBy }}发起</div>
              <div class="text-sm text-gray-500">
                {{ task.progress === 100 ? '完成' : '截止' }}
                {{ formatTaskListDeadline(task.timeLimit[1]) }}
              </div>
            </div>
            <div
              class="text-base w-[60px]"
              :class="task.progress === 100 ? 'text-green-600' : 'text-blue-600'"
            >
              {{ task.progress }}%
            </div>
          </div>

          <div
            v-if="taskListLoadingMore"
            class="flex shrink-0 justify-center py-2 text-sm text-gray-500"
          >
            加载中...
          </div>
          <div
            v-else-if="taskList.length > 0 && !taskListHasMore"
            class="flex shrink-0 justify-center py-2 text-xs text-gray-400"
          >
            没有更多了
          </div>
        </div>
      </div>
      <div class="flex flex-wrap gap-4 w-full">
        <!-- 今日事项 -->
        <div
          class="w-full 2xl:flex-[1] flex flex-col gap-4 bg-white p-4 rounded-lg shadow relative"
        >
          <Loading :loading="eventLoading" absolute />
          <!-- 顶部标题和操作 -->
          <div class="flex items-center justify-between">
            <span class="text-xl font-bold text-gray-900">今日事项</span>
            <!-- <a
            class="text-sm text-[#666666] cursor-pointer hover:text-[#333333] transition-colors"
            @click="handleAddEvent"
          >
            添加事项
          </a> -->
          </div>

          <!-- 日期选择器 -->
          <div class="flex items-center gap-4">
            <!-- 月份显示和左箭头 -->
            <span class="text-base font-medium text-[#1A1A1A]">{{ currentMonth }}月</span>
            <LeftOutlined
              class="text-[#999999] cursor-pointer hover:text-[#666666] transition-colors"
              @click="handlePrevMonth"
            />

            <!-- 日期列表 -->
            <div
              class="flex items-center justify-around gap-3 overflow-x-auto scrollbar-hidden fixed-flex-width"
            >
              <div
                v-for="date in dateList"
                :key="date.date"
                class="flex flex-col items-center justify-center px-4 py-2 cursor-pointer"
                @click="handleDateSelect(date.date)"
              >
                <span
                  class="text-lg font-medium mb-1 rounded-full w-8 h-8 flex items-center justify-center"
                  :class="date.isSelected ? 'text-white bg-blue-500' : 'text-[#1A1A1A]'"
                >
                  {{ date.day }}
                </span>
                <span class="text-xs">
                  {{ date.weekday }}
                </span>
              </div>
            </div>

            <!-- 右箭头 -->
            <RightOutlined
              class="text-[#999999] cursor-pointer hover:text-[#666666] transition-colors flex-shrink-0"
              @click="handleNextMonth"
            />
          </div>

          <!-- 事件列表 -->
          <div class="overflow-y-auto scrollbar-hidden max-h-[600px]">
            <div class="flex flex-col gap-3">
              <div
                v-for="event in eventList"
                :key="event.id"
                class="flex items-center gap-4 p-4 bg-[#f5f8f5] rounded-lg"
              >
                <!-- 时间 -->
                <div class="text-base font-medium text-[#1A1A1A] flex-shrink-0 w-16">
                  {{ event.startTime }}
                </div>

                <!-- 事件内容 -->
                <div class="flex-1 min-w-0">
                  <div class="text-base font-bold text-[#1A1A1A] mb-1">
                    {{ event.title }}
                  </div>
                  <div class="text-sm text-[#999999] leading-relaxed">
                    {{ event.description }}
                  </div>
                </div>
              </div>
              <div
                v-if="eventList.length === 0"
                class="flex items-center justify-center py-8 text-sm text-gray-400"
              >
                暂无事项
              </div>
            </div>
          </div>
        </div>
        <div class="w-full 2xl:flex-[1] flex flex-col gap-4">
          <!-- 收藏/历史 -->
          <div class="bg-white p-4 rounded-lg shadow flex flex-col gap-4 relative">
            <Loading :loading="favoriteLoading" absolute />
            <!-- 顶部导航 -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span
                  class="text-base font-bold text-gray-900 cursor-pointer"
                  :class="{ 'text-gray-500 font-normal': activeTab !== 'favorite' }"
                >
                  收藏
                </span>
                <span class="text-gray-300">|</span>
                <span
                  class="text-base font-bold text-gray-900 cursor-pointer"
                  :class="{ 'text-gray-500 font-normal': activeTab !== 'history' }"
                >
                  历史
                </span>
              </div>
              <!-- <span class="text-sm text-gray-500 cursor-pointer hover:text-gray-700">
              更多 <RightOutlined />
            </span> -->
            </div>
            <!-- 内容区域 -->
            <div class="grid grid-cols-3 gap-3">
              <div
                v-for="(item, index) in displayList"
                :key="
                  activeTab === 'favorite'
                    ? `favorite-${(item as FavoriteCompany).id}`
                    : `history-${index}`
                "
                class="flex items-center justify-between p-3 bg-[#F5F5F5] rounded-lg cursor-pointer hover:bg-[#EEEEEE] transition-colors"
                @click="handleFavoriteClick(item.id)"
              >
                <div class="flex items-center gap-2 flex-1 min-w-0">
                  <span class="text-sm font-bold text-gray-900 truncate flex-1">{{
                    item.name
                  }}</span>
                  <!-- TODO: 临时引入，应付演示版本，后续 getCompanyStatusClass 的参数需要改成 item.status 并且下面的显示文案需要改成 item.status -->
                  <span
                    class="text-xs px-2 py-0.5 rounded"
                    :class="getCompanyStatusClass(CompanyStatus.SAFE)"
                  >
                    {{ '安全' }}
                    <!-- {{ item.status }} -->
                  </span>
                </div>
                <StarFilled class="text-[#F7E545] flex-shrink-0" />
              </div>
            </div>
          </div>
          <!-- 工作 -->
          <div class="bg-white p-4 rounded-lg shadow flex flex-col gap-2 relative">
            <Loading :loading="workLoading" absolute />
            <!-- 标题 -->
            <span class="text-xl font-bold text-gray-900">工作</span>

            <!-- Tabs -->
            <Tabs
              v-model:activeKey="workQuery.status"
              class="work-tabs"
              @change="handleWorkTabChange"
            >
              <Tabs.TabPane v-for="tab in workTabsConfig" :key="tab.status">
                <template #tab>
                  <span class="flex items-center gap-2">
                    <span>{{ tab.label }}</span>
                    <Badge
                      v-if="workTabCounts[tab.status] > 0"
                      :count="workTabCounts[tab.status]"
                      :number-style="tab.badgeStyle"
                    />
                  </span>
                </template>
              </Tabs.TabPane>
            </Tabs>

            <!-- 任务列表 -->
            <div class="max-h-[600px] overflow-y-auto scrollbar-hidden">
              <div class="flex flex-col gap-3">
                <div
                  v-for="work in workList"
                  :key="work.id"
                  class="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:shadow-md transition-shadow"
                  :class="getWorkItemBgClass(work.priority)"
                >
                  <Tag :color="getWorkPriorityColor(work.priority)" class="m-0">
                    {{ work.priority }}
                  </Tag>
                  <span class="text-sm text-gray-900 flex-1 line-clamp-1">{{ work.title }}</span>
                </div>
              </div>
            </div>

            <!-- 分页 -->
            <div class="flex justify-end">
              <Pagination
                v-model:current="workQuery.page"
                v-model:page-size="workQuery.size"
                :total="workTotal"
                :show-total="(total, range) => `共${Math.ceil(total / workQuery.size)}页`"
                :show-quick-jumper="{ goButton: false }"
                size="small"
                @change="handleWorkPageChange"
              />
            </div>
          </div>
        </div>
      </div>
      <!-- 模板库弹窗 -->
      <TemplateLibraryModal @register="registerTemplateModal" @select="handleTemplateSelect" />
      <!-- 新建/编辑任务弹窗 -->
      <TaskModal @register="registerTaskModal" @success="handleTaskSuccess" />
    </PageWrapper>
    <!-- 资管助手侧边面板 -->
    <AiAssistantSidebar />
  </div>
</template>

<script setup lang="ts">
  import { Tabs, Badge, Tag, Pagination } from 'ant-design-vue';
  import dayjs from 'dayjs';
  import { onMounted, ref, computed } from 'vue';
  import { useRouter } from 'vue-router';
  import { PlusOutlined, RightOutlined, StarFilled, LeftOutlined } from '@ant-design/icons-vue';

  import {
    getTaskStatusCountApi,
    getTaskListApi,
    // getFavoriteCompanyListApi,
    getWorkStatusCountApi,
    getWorkListApi,
    getTodayEventsApi,
    createTaskApi,
  } from '@/api/asset-management-tasks';
  // TODO: 临时引入，应付演示版本，后续需要改成正常的收藏接口数据
  import { getEnterpriseListApi } from '@/api/enterprise-archive';
  import {
    TaskStatus,
    GetTaskListParams,
    Task,
    FavoriteCompany,
    CompanyStatus,
    WorkStatus,
    WorkItem,
    WorkPriority,
    GetWorkListParams,
    TodayEvent,
  } from '@/api/asset-management-tasks/model';
  import type { TemplateItem } from '@/api/template-library/model';
  import { Loading } from '@/components/Loading';
  import { useModal } from '@/components/Modal';
  import { PageWrapper } from '@/components/Page';
  import { AiAssistantSidebar } from '@/components/AiAssistant';
  import { TemplateLibraryModal } from '@/components/TemplateLibrary';
  import { useMessage } from '@/hooks/web/useMessage';

  import TaskModal from './components/TaskModal.vue';
  import { templateItemToTaskCategory } from './data';

  const router = useRouter();
  const { createMessage } = useMessage();

  function formatTaskListDeadline(end: unknown): string {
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
  // 加载状态
  const taskLoading = ref(false);
  // 任务状态列表
  const taskStatusList = ref<{ label: string; value: TaskStatus; total: number }[]>([
    { label: '进行中', value: TaskStatus.PROCESSING, total: 0 },
    { label: '已完成', value: TaskStatus.COMPLETED, total: 0 },
    { label: '预警', value: TaskStatus.WARNING, total: 0 },
    { label: '超期限', value: TaskStatus.EXPIRED, total: 0 },
  ]);
  // 任务列表查询参数
  const taskQuery = ref<GetTaskListParams>({
    page: 1,
    size: 10,
    status: undefined,
  });
  // 任务列表总条数
  const taskTotal = ref(0);
  // 任务列表
  const taskList = ref<Task[]>([]);
  /** 工作台列表滚动加载更多 */
  const taskListLoadingMore = ref(false);
  const taskListHasMore = computed(() => taskList.value.length < taskTotal.value);

  // 收藏/历史加载状态
  const favoriteLoading = ref(false);
  // 收藏/历史标签页
  const activeTab = ref<'favorite' | 'history'>('favorite');
  // 收藏公司列表
  const favoriteList = ref<FavoriteCompany[]>([]);
  // 历史公司列表
  const historyList = ref([]);
  // 当前显示列表
  const displayList = computed(() => {
    return activeTab.value === 'favorite' ? favoriteList.value : historyList.value;
  });

  // 工作加载状态
  const workLoading = ref(false);
  // 工作标签页配置
  const workTabsConfig = [
    {
      status: WorkStatus.PENDING,
      label: '待处理',
      badgeStyle: { backgroundColor: '#1890ff' },
    },
    {
      status: WorkStatus.PROCESSING,
      label: '进行中',
      badgeStyle: { backgroundColor: '#1890ff' },
    },
    {
      status: WorkStatus.COMPLETED,
      label: '已办结',
      badgeStyle: { backgroundColor: '#52c41a' },
    },
    {
      status: WorkStatus.COPIED,
      label: '抄送我',
      badgeStyle: { backgroundColor: '#faad14' },
    },
    {
      status: WorkStatus.WARNING,
      label: '预警',
      badgeStyle: { backgroundColor: '#ff4d4f', borderColor: '#ff4d4f' },
    },
  ];
  // 工作标签页数量
  const workTabCounts = ref({
    [WorkStatus.PENDING]: 0,
    [WorkStatus.PROCESSING]: 0,
    [WorkStatus.COMPLETED]: 0,
    [WorkStatus.COPIED]: 0,
    [WorkStatus.WARNING]: 0,
  });
  // 工作列表
  const workList = ref<WorkItem[]>([]);
  // 工作列表查询参数
  const workQuery = ref<GetWorkListParams>({
    page: 1,
    size: 5,
    status: WorkStatus.PENDING,
  });
  // 工作列表总数
  const workTotal = ref(0);

  // 今日事项相关
  interface DateItem {
    date: string;
    day: number;
    weekday: string;
    isSelected: boolean;
  }
  // 今日事项加载状态
  const eventLoading = ref(false);
  // 当前日期
  const selectedDate = ref(dayjs());
  // 当前月份
  const currentMonth = computed(() => selectedDate.value.month() + 1);
  // 今日事项列表
  const eventList = ref<TodayEvent[]>([]);
  // 日期列表
  const dateList = computed<DateItem[]>(() => {
    const startOfWeek = selectedDate.value.startOf('week');
    const dates: DateItem[] = [];
    for (let i = 0; i < 7; i++) {
      const date = startOfWeek.add(i, 'day');
      const isSelected = date.format('YYYY-MM-DD') === selectedDate.value.format('YYYY-MM-DD');
      dates.push({
        date: date.format('YYYY-MM-DD'),
        day: date.date(),
        weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.day()],
        isSelected,
      });
    }
    return dates;
  });

  // 模板库弹窗
  const [registerTemplateModal, { openModal: openTemplateModal }] = useModal();
  /** 从模板库选择后、创建父任务成功前保留，用于写入 createTask.taskCategory */
  const pendingCreateTemplate = ref<TemplateItem | null>(null);
  // 任务弹窗
  const [
    registerTaskModal,
    { openModal: openTaskModal, closeModal: closeTaskModal, setModalProps: setTaskModalProps },
  ] = useModal();

  onMounted(() => {
    getTaskStatusCount();
    getTaskList();
    getFavoriteCompanyList();
    getWorkStatusCount();
    getWorkList();
    getTodayEvents();
  });

  // 获取任务状态统计
  async function getTaskStatusCount() {
    try {
      taskLoading.value = true;
      const res = await getTaskStatusCountApi();
      taskStatusList.value = taskStatusList.value.map((item) => {
        return {
          ...item,
          total: res[item.value] || 0,
        };
      });
    } catch (error) {
      console.error(error);
    } finally {
      taskLoading.value = false;
    }
  }

  // 新建任务
  function handleCreate() {
    openTemplateModal(true);
  }

  /** 占位功能：搜索、管理等尚未接入时提示用户 */
  function handleFeaturePending() {
    createMessage.info('功能待开发');
  }

  function handleManage() {
    handleFeaturePending();
  }

  // 任务状态点击
  function handleTaskStatusClick(value: TaskStatus | undefined) {
    taskQuery.value.status = value;
    taskQuery.value.page = 1;
    taskList.value = [];
    taskTotal.value = 0;
    getTaskList();
  }

  // 获取任务列表
  async function getTaskList(isLoadMore = false) {
    try {
      if (isLoadMore) {
        taskListLoadingMore.value = true;
      } else {
        taskLoading.value = true;
      }
      const res = await getTaskListApi({
        ...taskQuery.value,
      });
      if (isLoadMore) {
        taskList.value = taskList.value.concat(res.items);
      } else {
        taskList.value = res.items;
      }
      taskTotal.value = res.total;
    } catch (error) {
      console.error(error);
    } finally {
      taskLoading.value = false;
      taskListLoadingMore.value = false;
    }
  }

  function handleTaskListScroll(event: Event) {
    const target = event.target as HTMLElement;
    const { scrollTop, scrollHeight, clientHeight } = target;
    if (
      scrollHeight - scrollTop - clientHeight < 50 &&
      taskListHasMore.value &&
      !taskListLoadingMore.value &&
      !taskLoading.value
    ) {
      taskQuery.value.page += 1;
      getTaskList(true);
    }
  }

  // 获取今日事项列表
  async function getTodayEvents() {
    try {
      eventLoading.value = true;
      const res = await getTodayEventsApi({
        date: selectedDate.value.format('YYYY-MM-DD'),
      });
      eventList.value = res.items || [];
    } catch (error) {
      console.error('获取今日事项列表失败:', error);
      eventList.value = [];
    } finally {
      eventLoading.value = false;
    }
  }

  // 日期选择处理
  function handleDateSelect(date: string) {
    selectedDate.value = dayjs(date);
    getTodayEvents();
  }

  // 上一个月
  function handlePrevMonth() {
    selectedDate.value = selectedDate.value.subtract(1, 'week');
    getTodayEvents();
  }

  // 下一个月
  function handleNextMonth() {
    selectedDate.value = selectedDate.value.add(1, 'week');
    getTodayEvents();
  }

  // 添加事项
  // function handleAddEvent() {
  //   // TODO: 实现添加事项逻辑
  //   console.log('添加事项');
  // }

  // 获取收藏的公司列表
  async function getFavoriteCompanyList() {
    try {
      favoriteLoading.value = true;
      // TODO: 临时引入，应付演示版本，后续需要改成下面的收藏接口
      const res = await getEnterpriseListApi({
        page: 1,
        size: 6,
      });
      // const res = await getFavoriteCompanyListApi({
      //   page: 1,
      //   size: 6,
      //   status: undefined,
      // });
      favoriteList.value = res.items.map((row) => ({
        id: Number(row.id) || 0,
        name: row.name,
        status: CompanyStatus.SAFE,
      }));
    } catch (error) {
      console.error('获取收藏公司列表失败:', error);
    } finally {
      favoriteLoading.value = false;
    }
  }

  // 收藏点击
  function handleFavoriteClick(id: number) {
    router.push({
      name: 'EnterpriseArchiveDetail',
      params: { id },
    });
  }

  // 获取公司状态样式类
  function getCompanyStatusClass(status: CompanyStatus | string) {
    const statusMap: Record<string, string> = {
      [CompanyStatus.EXCELLENT]: 'bg-green-50 text-green-600',
      [CompanyStatus.SAFE]: 'bg-blue-50 text-blue-600',
      [CompanyStatus.RISK]: 'bg-red-50 text-red-600',
      [CompanyStatus.RESPONSE]: 'bg-purple-50 text-purple-600',
    };
    return statusMap[status] || 'bg-gray-50 text-gray-600';
  }

  // 获取工作优先级颜色
  function getWorkPriorityColor(priority: WorkPriority): string {
    const colorMap: Record<WorkPriority, string> = {
      [WorkPriority.URGENT]: 'red',
      [WorkPriority.EMERGENCY]: 'orange',
      [WorkPriority.NORMAL]: 'green',
    };
    return colorMap[priority] || 'default';
  }

  // 获取工作项背景色类
  function getWorkItemBgClass(priority: WorkPriority): string {
    const bgMap: Record<WorkPriority, string> = {
      [WorkPriority.URGENT]: 'bg-red-50',
      [WorkPriority.EMERGENCY]: 'bg-orange-50',
      [WorkPriority.NORMAL]: 'bg-gray-50',
    };
    return bgMap[priority] || 'bg-gray-50';
  }

  // 获取工作状态统计
  async function getWorkStatusCount() {
    try {
      workLoading.value = true;
      const res = await getWorkStatusCountApi();
      workTabCounts.value = {
        [WorkStatus.PENDING]: res[WorkStatus.PENDING] || 0,
        [WorkStatus.PROCESSING]: res[WorkStatus.PROCESSING] || 0,
        [WorkStatus.COMPLETED]: res[WorkStatus.COMPLETED] || 0,
        [WorkStatus.COPIED]: res[WorkStatus.COPIED] || 0,
        [WorkStatus.WARNING]: res[WorkStatus.WARNING] || 0,
      };
    } catch (error) {
      console.error('获取工作状态统计失败:', error);
    } finally {
      workLoading.value = false;
    }
  }

  // 获取工作列表
  async function getWorkList() {
    try {
      workLoading.value = true;
      const res = await getWorkListApi({
        ...workQuery.value,
      });
      workList.value = res.items || [];
      workTotal.value = res.total || 0;
    } catch (error) {
      console.error('获取工作列表失败:', error);
    } finally {
      workLoading.value = false;
    }
  }

  // 工作标签页切换
  function handleWorkTabChange(key: any) {
    workQuery.value.status = key as WorkStatus;
    workQuery.value.page = 1;
    workList.value = [];
    workTotal.value = 0;
    getWorkList();
  }

  // 工作分页变化
  function handleWorkPageChange(page: number, pageSize: number) {
    workQuery.value.page = page;
    workQuery.value.size = pageSize;
    getWorkList();
  }

  // 模板库选择
  function handleTemplateSelect(template: TemplateItem) {
    pendingCreateTemplate.value = template;
    createMessage.success(`已顺利加载模板 [ ${template.name} ]`);
    openTaskModal(true, {
      modalType: 'addParent',
      template,
    });
  }

  // 任务操作成功回调
  async function handleTaskSuccess({ values, modalType }) {
    try {
      taskLoading.value = true;
      if (modalType === 'addParent') {
        const timeLimit = values?.timeLimit;
        const normalizedTimeLimit =
          Array.isArray(timeLimit) && timeLimit.length === 2
            ? ([
                (() => {
                  const x = timeLimit[0];
                  if (x == null || x === '') return '';
                  if (typeof x === 'string') return x.trim();
                  return dayjs.isDayjs(x)
                    ? x.format('YYYY-MM-DD')
                    : dayjs(x).isValid()
                      ? dayjs(x).format('YYYY-MM-DD')
                      : String(x).slice(0, 10);
                })(),
                (() => {
                  const x = timeLimit[1];
                  if (x == null || x === '') return '';
                  if (typeof x === 'string') return x.trim();
                  if (dayjs.isDayjs(x)) {
                    const d = x;
                    return d.hour() || d.minute() || d.second()
                      ? d.format('YYYY-MM-DD HH:mm:ss')
                      : d.format('YYYY-MM-DD');
                  }
                  const d = dayjs(x);
                  if (!d.isValid()) return String(x).trim();
                  return d.hour() || d.minute() || d.second()
                    ? d.format('YYYY-MM-DD HH:mm:ss')
                    : d.format('YYYY-MM-DD');
                })(),
              ] as [string, string])
            : timeLimit;

        await createTaskApi({
          ...values,
          timeLimit: normalizedTimeLimit,
          createBy: 'admin',
          createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          ...(pendingCreateTemplate.value
            ? { taskCategory: templateItemToTaskCategory(pendingCreateTemplate.value) }
            : {}),
        });
        createMessage.success('创建任务成功');
      }
      taskQuery.value.page = 1;
      getTaskList();
      closeTaskModal();
    } catch (error: unknown) {
      console.error('创建任务失败:', error);
      const err = error as { message?: string; response?: { data?: { message?: string } } };
      const msg =
        err?.response?.data?.message ??
        err?.message ??
        '创建任务失败，请检查网络或稍后重试';
      createMessage.error(String(msg));
    } finally {
      pendingCreateTemplate.value = null;
      taskLoading.value = false;
      setTaskModalProps({ loading: false });
    }
  }

  // 任务点击
  function handleTaskClick(id: number) {
    router.push({
      name: 'AssetManagementTasksDetail',
      params: { id },
    });
  }
</script>

<style scoped lang="scss">
  /* Ant Input 根节点拉满，与外层 flex-1 一致 */
  .task-toolbar-search {
    :deep(.ant-input),
    :deep(.ant-input-affix-wrapper),
    :deep(.ant-input-group .ant-input) {
      width: 100%;
    }
  }

  .fixed-flex-height {
    flex: 1 0 auto;
    height: 0;
  }

  .fixed-flex-width {
    flex: 1 0 auto;
    width: 0;
  }

  /* 创建可复用的CSS类 */
  .scrollbar-hidden {
    -ms-overflow-style: none; /* IE and Edge */
    scrollbar-width: none; /* Firefox */
  }

  .scrollbar-hidden::-webkit-scrollbar {
    display: none; /* Chrome, Safari and Opera */
  }

  /* 工作标签页样式 */
  :deep(.work-tabs) {
    .ant-tabs-nav {
      margin-bottom: 0;
    }

    .ant-tabs-tab {
      padding: 8px 16px;
      font-size: 14px;

      &.ant-tabs-tab-active {
        .ant-tabs-tab-btn {
          color: #1890ff;
          font-weight: 500;
        }
      }
    }

    .ant-tabs-ink-bar {
      background: #1890ff;
    }
  }

  /* 工作项标签样式 */
  :deep(.ant-tag) {
    margin: 0;
    padding: 2px 8px;
    border: none;
    border-radius: 4px;
    font-size: 12px;
    line-height: 20px;
  }
</style>
