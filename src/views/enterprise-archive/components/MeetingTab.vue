<template>
  <ASpin :spinning="tabLoading" tip="加载中...">
    <div class="meeting-tab">
    <!-- 顶部筛选区域 -->
    <div class="filter-bar">
      <div class="filter-left">
        <a-segmented v-model:value="filterParams.meetingType" :options="meetingTypeOptions" />
        <a-select
          v-model:value="filterParams.year"
          style="width: 120px"
          placeholder="年限"
          :options="yearOptions"
          @change="handleSearch"
        />
        <a-input-search
          v-model:value="filterParams.keyword"
          placeholder="搜索三会事项名称"
          style="width: 200px"
          @search="handleSearch"
        />
      </div>
      <div class="filter-right">
        <a-button type="primary" @click="handleAddMeeting">
          <template #icon><PlusOutlined /></template>
          新增会议
        </a-button>
      </div>
    </div>

    <!-- 下方内容区域：左右两列 -->
    <div class="content-area">
      <!-- 左侧事项列表 -->
      <div class="meeting-list-panel" :class="{ 'meeting-list-panel--empty': meetingList.length === 0 }">
        <div
          v-for="meeting in meetingList"
          :key="meeting.id"
          class="meeting-item"
          :class="{ active: selectedMeeting?.id === meeting.id }"
          @click="handleSelectMeeting(meeting)"
        >
          <div class="item-header">
            <span class="meeting-name">{{ meeting.name }}</span>
            <span class="meeting-date">{{ formatDateWithoutYear(meeting.meetingDate) }}</span>
          </div>
          <div class="item-topics">
            <div
              v-for="(topic, index) in getDisplayTopics(meeting)"
              :key="index"
              class="topic-line"
            >
              {{ topic }}
            </div>
            <div
              v-if="meeting.topics.length > 3 && !meeting.expanded"
              class="expand-btn"
              @click.stop="toggleExpand(meeting)"
            >
              <DownOutlined /> 展开更多
            </div>
            <div v-if="meeting.expanded" class="expand-btn" @click.stop="toggleExpand(meeting)">
              <UpOutlined /> 收起
            </div>
          </div>
        </div>
        <a-empty v-if="meetingList.length === 0" description="暂无三会事项记录" />
      </div>

      <!-- 右侧事项详情 -->
      <div class="meeting-detail-panel" v-if="selectedMeeting">
        <!-- 第一行：事项名称+时间 + 更多详情 -->
        <div class="detail-header">
          <div class="header-left">
            <span class="detail-name">{{ selectedMeeting.name }}</span>
            <span class="detail-date">{{
              formatDateWithoutYear(selectedMeeting.meetingDate)
            }}</span>
          </div>
          <a-button type="link" @click="handleViewMoreDetail">
            更多详情
            <template #icon><RightOutlined /></template>
          </a-button>
        </div>

        <!-- 第二、三行：参会人 -->
        <div class="attendees-section" v-if="currentMeetingDetail.attendees">
          <div class="section-title">参会人</div>
          <div class="attendees-list">
            <a-tag
              v-for="attendee in currentMeetingDetail.attendees"
              :key="attendee"
              color="purple"
            >
              {{ attendee }}
            </a-tag>
          </div>
        </div>

        <!-- 第四、五行：审议事项 -->
        <div class="review-section" v-if="currentMeetingDetail.reviewItems">
          <div class="section-title">审议事项</div>
          <div class="review-list">
            <div
              v-for="item in currentMeetingDetail.reviewItems"
              :key="item.id"
              class="review-card"
            >
              <div class="card-header">
                <span class="item-name">{{ item.index }}、{{ item.name }}</span>
                <a-tag :color="item.status === 'passed' ? 'success' : 'error'">
                  {{ item.status === 'passed' ? '已通过' : '未通过' }}
                </a-tag>
              </div>
              <div class="card-submitter">提交人：{{ item.submitter }}</div>
              <div class="card-content">{{ item.content }}</div>
              <div class="card-footer">
                <span class="vote-result">
                  表决结果：{{ item.agreeCount }}人同意，{{ item.rejectCount }}人反对
                </span>
                <div class="action-btns">
                  <a-button type="link" @click="handleViewMaterial(item)">
                    <template #icon><FileTextOutlined /></template>
                    议题材料
                  </a-button>
                  <a-button type="link" @click="handleViewResolution(item)">
                    <template #icon><SolutionOutlined /></template>
                    议案决议
                  </a-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="meeting-detail-panel empty" v-else>
        <a-empty
          :description="
            meetingList.length === 0 ? '暂无三会事项记录' : '请选择左侧的会议事项'
          "
        />
      </div>
    </div>
  </div>
  </ASpin>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import {
    Segmented as ASegmented,
    Select as ASelect,
    InputSearch as AInputSearch,
    Button as AButton,
    Tag as ATag,
    Empty as AEmpty,
    Spin as ASpin,
    message,
  } from 'ant-design-vue';
  import {
    PlusOutlined,
    DownOutlined,
    UpOutlined,
    RightOutlined,
    FileTextOutlined,
    SolutionOutlined,
  } from '@ant-design/icons-vue';
  import {
    getMeetingListApi,
    getMeetingDetailApi,
    getYearOptionsApi,
  } from '@/api/enterprise-archive';
  import type {
    MeetingItem,
    MeetingDetail,
    YearOption,
    ReviewItem,
  } from '@/api/enterprise-archive/model';

  interface Props {
    enterpriseId: string;
  }

  interface MeetingItemWithExpand extends MeetingItem {
    expanded?: boolean;
  }

  const props = defineProps<Props>();
  const router = useRouter();

  const tabLoading = ref(false);

  // 筛选参数
  const filterParams = reactive({
    meetingType: '全部',
    year: String(new Date().getFullYear()),
    keyword: '',
  });

  // 会议类型选项（使用Segmented）
  const meetingTypeOptions = ['全部', '董事会', '监事会', '股东会'];

  // 会议类型映射
  const meetingTypeMap: Record<string, string | undefined> = {
    全部: undefined,
    董事会: 'board',
    监事会: 'supervisory',
    股东会: 'shareholders',
  };

  // 年份选项
  const yearOptions = ref<YearOption[]>([]);

  // 会议列表
  const meetingList = ref<MeetingItemWithExpand[]>([]);
  // 选中的会议
  const selectedMeeting = ref<MeetingItemWithExpand | null>(null);
  // 当前会议详情
  const currentMeetingDetail = ref<Partial<MeetingDetail>>({});
  // 监听会议类型变化
  watch(
    () => filterParams.meetingType,
    () => {
      handleSearch();
    },
  );

  // 获取要展示的议题（最多3条或全部）
  function getDisplayTopics(meeting: MeetingItemWithExpand) {
    if (meeting.expanded) {
      return meeting.topics;
    }
    return meeting.topics.slice(0, 3);
  }

  // 切换展开/收起
  function toggleExpand(meeting: MeetingItemWithExpand) {
    meeting.expanded = !meeting.expanded;
  }

  // 格式化日期（不显示年份）
  function formatDateWithoutYear(dateStr: string) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length >= 3) {
      return `${parts[1]}-${parts[2]}`;
    }
    return dateStr;
  }

  onMounted(async () => {
    await loadYearOptions();
    await loadMeetingList();
  });

  // 加载年份选项
  async function loadYearOptions() {
    const res = await getYearOptionsApi({ enterpriseId: props.enterpriseId });
    yearOptions.value = res;
  }

  // 加载会议列表
  async function loadMeetingList() {
    tabLoading.value = true;
    try {
      const res = await getMeetingListApi({
        enterpriseId: props.enterpriseId,
        meetingType: meetingTypeMap[filterParams.meetingType],
        year: filterParams.year,
        keyword: filterParams.keyword,
      });
      meetingList.value = res.map((item) => ({ ...item, expanded: false }));
      // 默认选中第一条（与列表加载同一 loading，不重复套 Spin）
      if (res.length > 0) {
        await handleSelectMeeting(meetingList.value[0], { showLoading: false });
      } else {
        selectedMeeting.value = null;
        currentMeetingDetail.value = {};
      }
    } finally {
      tabLoading.value = false;
    }
  }

  // 搜索
  function handleSearch() {
    loadMeetingList();
  }

  // 选择会议
  async function handleSelectMeeting(
    meeting: MeetingItemWithExpand,
    options?: { showLoading?: boolean },
  ) {
    const showLoading = options?.showLoading !== false;
    selectedMeeting.value = meeting;
    if (showLoading) {
      tabLoading.value = true;
    }
    try {
      const res = await getMeetingDetailApi({ meetingId: meeting.id });
      currentMeetingDetail.value = res;
    } finally {
      if (showLoading) {
        tabLoading.value = false;
      }
    }
  }

  // 新增会议
  function handleAddMeeting() {
    /* TODO: 实现新增会议功能 */
    message.info('功能开发中');
  }

  // 查看更多详情
  function handleViewMoreDetail() {
    if (selectedMeeting.value) {
      /* TODO: 三会事项详情页面待实现 */
      router.push(
        `/investment-enterprise-archive/enterprise-archive/detail/${props.enterpriseId}/meeting/${selectedMeeting.value.id}`,
      );
    }
  }

  // 查看议题材料
  function handleViewMaterial(_item: ReviewItem) {
    /* TODO: 实现查看议题材料 */
    message.info('功能开发中');
  }

  // 查看议案决议
  function handleViewResolution(_item: ReviewItem) {
    /* TODO: 实现查看议案决议 */
    message.info('功能开发中');
  }
</script>

<style lang="less" scoped>
  .meeting-tab {
    .filter-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;

      .filter-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    }

    .content-area {
      display: flex;
      gap: 16px;
      min-height: 500px;

      .meeting-list-panel {
        flex: 0 0 320px;
        max-height: 600px;
        overflow-y: auto;
        border: 1px solid #f0f0f0;
        border-radius: 4px;

        &--empty {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 500px;
          overflow: hidden;
        }

        .meeting-item {
          padding: 12px 16px;
          transition: background-color 0.2s;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;

          &:hover {
            background-color: #fafafa;
          }

          &.active {
            background-color: #e6f7ff;
          }

          &:last-child {
            border-bottom: none;
          }

          .item-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 8px;

            .meeting-name {
              color: #262626;
              font-weight: 500;
            }

            .meeting-date {
              color: #8c8c8c;
              font-size: 12px;
            }
          }

          .item-topics {
            .topic-line {
              margin-bottom: 4px;
              overflow: hidden;
              color: #595959;
              font-size: 13px;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .expand-btn {
              margin-top: 4px;
              color: #1890ff;
              font-size: 12px;
              cursor: pointer;
            }
          }
        }
      }

      .meeting-detail-panel {
        flex: 1;
        padding: 20px;
        border-radius: 4px;
        background: #e6f7ff;

        &.empty {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .detail-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;

          .header-left {
            display: flex;
            align-items: baseline;
            gap: 12px;

            .detail-name {
              color: #262626;
              font-size: 16px;
              font-weight: 600;
            }

            .detail-date {
              color: #8c8c8c;
              font-size: 13px;
            }
          }
        }

        .section-title {
          margin-bottom: 8px;
          color: #262626;
          font-weight: 500;
        }

        .attendees-section {
          margin-bottom: 16px;

          .attendees-list {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
          }
        }

        .review-section {
          .review-list {
            display: flex;
            flex-direction: column;
            gap: 12px;

            .review-card {
              padding: 16px;
              border-radius: 4px;
              background: #fff;

              .card-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 8px;

                .item-name {
                  color: #262626;
                  font-weight: 500;
                }
              }

              .card-submitter {
                margin-bottom: 8px;
                color: #8c8c8c;
                font-size: 13px;
              }

              .card-content {
                margin-bottom: 12px;
                color: #8c8c8c;
                font-size: 13px;
                line-height: 1.6;
              }

              .card-footer {
                display: flex;
                align-items: center;
                justify-content: space-between;

                .vote-result {
                  color: #8c8c8c;
                  font-size: 13px;
                }

                .action-btns {
                  display: flex;
                  gap: 8px;

                  :deep(.ant-btn-link) {
                    height: auto;
                    padding: 0;

                    &:first-child {
                      color: #1890ff;
                    }

                    &:last-child {
                      color: #69c0ff;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
</style>
