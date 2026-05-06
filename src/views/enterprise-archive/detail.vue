<template>
  <div class="detail-page">
    <!-- 页头区域 - 使用自定义PageHeader实现面包屑导航样式 -->
    <div class="page-header">
      <div class="header-nav" @click="handleBack">
        <ArrowLeftOutlined class="back-icon" />
        <span class="nav-text">企业档案库 / {{ detailData.shortName || '详情' }}</span>
      </div>
    </div>

    <!-- 第一行：企业名称+简称 + 操作按钮组（粘性定位） -->
    <div class="sticky-header">
      <div class="header-row-1">
        <div class="header-row-1-left">
          <div class="company-title">
            <span class="company-name">{{ detailData.name }}</span>
            <span class="company-short">{{ detailData.shortName }}</span>
          </div>
          <div
            class="company-tag-row"
            aria-label="企业标签"
            :aria-busy="detailLoading"
          >
            <template v-if="detailLoading">
              <span
                v-for="(item, i) in headerCompanyTagList"
                :key="`tag-skeleton-${i}`"
                class="company-tag-skeleton"
                :style="{ width: `${item.skeletonWidth}px` }"
              />
            </template>
            <template v-else>
              <span
                v-for="(item, i) in headerCompanyTagList"
                :key="`header-tag-${i}-${item.text}`"
                :class="['company-tag', `company-tag--${item.tone}`]"
              >
                {{ item.text }}
              </span>
            </template>
          </div>
        </div>
        <div class="action-buttons">
          <a-button
            type="text"
            :class="{ active: detailData.isFavorite }"
            :loading="favoriteLoading"
            @click="toggleFavorite"
          >
            <template #icon>
              <StarFilled v-if="detailData.isFavorite" />
              <StarOutlined v-else />
            </template>
            收藏
          </a-button>
          <a-button type="text" @click="handleEdit">
            <template #icon><EditOutlined /></template>
            编辑
          </a-button>
          <a-button type="text" :loading="exportLoading" @click="handleExport">
            <template #icon><ExportOutlined /></template>
            导出
          </a-button>
          <a-button type="text" @click="handleShare">
            <template #icon><ShareAltOutlined /></template>
            分享
          </a-button>
        </div>
      </div>
    </div>

    <div class="scroll-container">
      <!-- 基本信息区域 -->
      <ASpin :spinning="detailLoading" tip="加载中...">
        <div class="basic-info-section">
        <!-- 第二、三行 -->
        <div class="info-row">
          <div class="info-item">
            <span class="label">企业代码</span>
            <span class="value">{{ detailData.enterpriseCode }}</span>
          </div>
          <div class="info-item">
            <span class="label">成立时间</span>
            <span class="value">{{ detailData.establishDate }}</span>
          </div>
          <div class="info-item">
            <span class="label">企业性质</span>
            <span class="value">{{ detailData.enterpriseNature }}</span>
          </div>
          <div class="info-item">
            <span class="label">所属行业</span>
            <span class="value">{{ detailData.industry }}</span>
          </div>
        </div>
        <div class="info-row">
          <div class="info-item">
            <span class="label">注册资本</span>
            <span class="value"
              >{{ detailData.registeredCapital }}{{ detailData.capitalUnit || '万元' }}</span
            >
          </div>
          <div class="info-item">
            <span class="label">法人</span>
            <span class="value">{{ detailData.legalPerson }}</span>
          </div>
          <div class="info-item">
            <span class="label">经营状态</span>
            <span class="value">
              <a-tag :color="operatingStatusTagColor(detailData.operatingStatus)">
                {{ detailData.operatingStatus }}
              </a-tag>
            </span>
          </div>
          <div class="info-item">
            <span class="label">股权比例</span>
            <span class="value">{{ detailData.shareholdingRatio }}%</span>
          </div>
        </div>
        <!-- 第四行 -->
        <div class="info-row">
          <div class="info-item">
            <span class="label">联系人</span>
            <span class="value">{{ detailData.contactPerson }}</span>
          </div>
          <div class="info-item">
            <span class="label">最新评级</span>
            <span class="value rating-value" v-if="detailData.latestRating?.level">
              {{ formatLatestRatingText(detailData.latestRating) }}
            </span>
          </div>
        </div>
        <!-- 第五、六行 -->
        <div class="info-row full-width">
          <div class="info-item">
            <span class="label">地址</span>
            <span class="value">{{ detailData.address }}</span>
          </div>
        </div>
        <div class="info-row full-width">
          <div class="info-item">
            <span class="label">主营业务</span>
            <span class="value">{{ detailData.mainBusiness }}</span>
          </div>
        </div>
        </div>
      </ASpin>

      <!-- Tab区域（粘性定位） -->
      <div class="tabs-section">
        <a-tabs v-model:activeKey="activeTab">
          <a-tab-pane key="shareholder" tab="股东结构">
            <ShareholderTab :enterpriseId="enterpriseId" />
          </a-tab-pane>
          <a-tab-pane key="operating" tab="当期经营">
            <OperatingTab :enterpriseId="enterpriseId" />
          </a-tab-pane>
          <a-tab-pane key="meeting" tab="三会事项">
            <MeetingTab :enterpriseId="enterpriseId" />
          </a-tab-pane>
          <a-tab-pane key="milestone" tab="大事记">
            <MilestoneTab :enterpriseId="enterpriseId" />
          </a-tab-pane>
          <a-tab-pane key="specialClause" tab="特殊条款及执行情况">
            <SpecialClauseTab :enterpriseId="enterpriseId" />
          </a-tab-pane>
          <a-tab-pane key="document" tab="文档">
            <DocumentTab :enterpriseId="enterpriseId" />
          </a-tab-pane>
        </a-tabs>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import {
    Tabs as ATabs,
    Tag as ATag,
    Button as AButton,
    Spin as ASpin,
    message,
  } from 'ant-design-vue';
  import {
    StarFilled,
    StarOutlined,
    ArrowLeftOutlined,
    EditOutlined,
    ExportOutlined,
    ShareAltOutlined,
  } from '@ant-design/icons-vue';
  import {
    getEnterpriseDetailApi,
    addUserCollectionApi,
    removeUserCollectionApi,
    exportEnterpriseProfileByIdsApi,
  } from '@/api/enterprise-archive';
  import { useMessage } from '@/hooks/web/useMessage';
  import type { EnterpriseDetail, LatestRatingInfo } from '@/api/enterprise-archive/model';
  import ShareholderTab from './components/ShareholderTab.vue';
  import OperatingTab from './components/OperatingTab.vue';
  import MeetingTab from './components/MeetingTab.vue';
  import MilestoneTab from './components/MilestoneTab.vue';
  import SpecialClauseTab from './components/SpecialClauseTab.vue';
  import DocumentTab from './components/DocumentTab.vue';

  /** 页眉企业标签：展示文案、配色、骨架屏占位宽度 */
  /* TODO:这个后面要从后端请求AI计算出来的标签，目前后端没有接口，后端写好接口后要对接后端的接口 */
  const headerCompanyTagList = [
    { text: '子企业', tone: 'green' as const, skeletonWidth: 44 },
    { text: '成熟期', tone: 'green' as const, skeletonWidth: 44 },
    { text: '专精特新', tone: 'blue' as const, skeletonWidth: 56 },
    { text: '雏鹰企业', tone: 'blue' as const, skeletonWidth: 56 },
    { text: '瞪羚企业', tone: 'blue' as const, skeletonWidth: 56 },
    { text: '国家高新技术企业', tone: 'blue' as const, skeletonWidth: 120 },
    { text: '无现金流量表', tone: 'red' as const, skeletonWidth: 96 },
  ];

  const ATabPane = ATabs.TabPane;

  const route = useRoute();
  const router = useRouter();
  const { createMessage } = useMessage();

  /** 路由 `detail/:id`，随路由变化同步，避免同页切换企业仍沿用旧 id */
  const enterpriseId = computed(() => String(route.params.id ?? ''));
  // 详情数据
  const detailData = ref<Partial<EnterpriseDetail>>({});
  const detailLoading = ref(false);
  const favoriteLoading = ref(false);
  const exportLoading = ref(false);
  // 当前激活的Tab
  const activeTab = ref<string>('shareholder');

  function operatingStatusTagColor(status: string | undefined): string {
    const s = status ?? '';
    if (
      s.includes('风险') ||
      s.includes('末期') ||
      (s.includes('退出') && !s.includes('投资'))
    ) {
      return 'red';
    }
    return 'green';
  }

  function formatLatestRatingText(r: LatestRatingInfo): string {
    const parts: string[] = [r.level];
    if (r.score != null && r.score > 0) {
      parts.push(`${r.score}分`);
    }
    if (r.date) {
      parts.push(`（${r.date}）`);
    }
    return parts.join(' ');
  }

  // 加载详情数据
  async function loadDetail() {
    if (!enterpriseId.value) return;
    detailLoading.value = true;
    try {
      const res = await getEnterpriseDetailApi({ id: enterpriseId.value });
      detailData.value = res;
    } finally {
      detailLoading.value = false;
    }
  }

  watch(
    enterpriseId,
    (newId) => {
      if (!newId) {
        detailData.value = {};
        detailLoading.value = false;
        return;
      }
      loadDetail();
    },
    { immediate: true },
  );

  // 切换收藏（与列表页一致：user-collection addCollection / removeCollection）
  async function toggleFavorite() {
    const assetId = Number(enterpriseId.value);
    if (Number.isNaN(assetId)) {
      createMessage.error('企业标识无效');
      return;
    }
    const body = {
      assetId,
      collectionType: 'ENTERPRISE_PROFILE' as const,
    };
    const wasFavorite = !!detailData.value.isFavorite;
    try {
      favoriteLoading.value = true;
      if (wasFavorite) {
        await removeUserCollectionApi(body);
        createMessage.success('已取消收藏');
      } else {
        await addUserCollectionApi(body);
        createMessage.success('已收藏');
      }
      detailData.value.isFavorite = !wasFavorite;
    } catch {
      createMessage.error('操作失败');
    } finally {
      favoriteLoading.value = false;
    }
  }

  // 返回列表
  function handleBack() {
    router.push('/investment-enterprise-archive/enterprise-archive/list');
  }

  // 编辑
  function handleEdit() {
    /* TODO: 跳转编辑页面 */
    message.info('需求确认中');
  }

  // 导出当前企业主表（与列表「按勾选导出」同一 POST 接口）
  async function handleExport() {
    const idNum = Number(enterpriseId.value);
    if (!enterpriseId.value || !Number.isFinite(idNum) || !Number.isInteger(idNum)) {
      createMessage.error('企业标识无效');
      return;
    }
    try {
      exportLoading.value = true;
      await exportEnterpriseProfileByIdsApi([idNum]);
      createMessage.success('导出成功');
    } catch (e) {
      const msg = e instanceof Error ? e.message : '导出失败';
      createMessage.error(msg);
    } finally {
      exportLoading.value = false;
    }
  }

  // 分享
  function handleShare() {
    /* TODO: 实现分享功能 */
    message.info('需求确认中');
  }
</script>

<style lang="less" scoped>
  .detail-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #f0f2f5;
  }

  .page-header {
    height: 46px;
    padding: 12px 24px;
    background: #fafafa;

    .header-nav {
      display: flex;
      align-items: center;
      color: #595959;
      font-size: 14px;
      cursor: pointer;

      &:hover {
        color: #1890ff;
      }

      .back-icon {
        margin-right: 8px;
        font-size: 14px;
      }

      .nav-text {
        color: inherit;
      }
    }
  }

  .sticky-header {
    min-height: 57px;
    padding: 16px 24px;
    border-bottom: 1px solid #f0f0f0;
    background: #fff;

    .header-row-1 {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;

      .header-row-1-left {
        display: flex;
        min-width: 0;
        flex: 1;
        flex-direction: column;
        align-items: flex-start;
      }

      .company-title {
        display: flex;
        align-items: baseline;
        gap: 12px;
        /* 加载中空文案时，空 span 不占位，需保留与标题行一致的高度 */
        min-height: 28px;
        line-height: 28px;

        .company-name {
          color: #262626;
          font-size: 20px;
          font-weight: 600;
          line-height: 28px;
        }

        .company-short {
          color: #8c8c8c;
          font-size: 14px;
          line-height: 22px;
        }
      }

      .company-tag-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 15px;
        gap: 10px;
      }

      .company-tag {
        padding: 2px 8px;
        border-radius: 2px;
        font-size: 12px;
        line-height: 20px;
        white-space: nowrap;
      }

      .company-tag--green {
        background: #e6f7f0;
        color: #13c2c2;
      }

      .company-tag--blue {
        background: #e6f1ff;
        color: #1890ff;
      }

      .company-tag--red {
        background: #fff1f0;
        color: #f5222d;
      }

      .company-tag-skeleton {
        display: inline-block;
        flex-shrink: 0;
        height: 24px;
        border-radius: 2px;
        background: #f0f0f0;
        animation: company-tag-skeleton-pulse 1.2s ease-in-out infinite;
      }

      @keyframes company-tag-skeleton-pulse {
        0%,
        100% {
          opacity: 1;
        }

        50% {
          opacity: 0.5;
        }
      }

      .action-buttons {
        display: flex;
        flex-shrink: 0;
        gap: 4px;

        :deep(.ant-btn) {
          color: #8c8c8c;

          &:hover {
            color: #1890ff;
          }

          &.active {
            color: #faad14;
          }
        }
      }
    }
  }

  .scroll-container {
    flex: 1;
    overflow: auto;

    .basic-info-section {
      margin: 16px 24px;
      padding: 20px;
      border-radius: 4px;
      background: #fff;

      .info-row {
        display: flex;
        margin-bottom: 16px;

        &:last-child {
          margin-bottom: 0;
        }

        &.full-width {
          .info-item {
            flex: 1;
          }
        }

        .info-item {
          display: flex;
          flex: 0 0 25%;
          align-items: flex-start;
          gap: 8px;

          .label {
            flex-shrink: 0;
            width: 70px;
            min-height: 22px;
            line-height: 22px;
            color: #8c8c8c;
            text-align: right;

            &::after {
              content: '：';
            }
          }

          .value {
            flex: 1;
            color: #262626;
            word-break: break-all;
          }
        }
      }
    }

    .tabs-section {
      margin: 0 24px 24px;
      padding: 16px;
      overflow: auto;
      border-radius: 4px;
      background: #fff;

      :deep(.ant-tabs-nav) {
        position: sticky;
        z-index: 100;
        top: 0;
        margin-bottom: 16px;
        background: #fff;
      }
    }
  }
</style>
