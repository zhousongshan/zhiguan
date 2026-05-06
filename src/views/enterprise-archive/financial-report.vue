<template>
  <div class="financial-report-page">
    <!-- 自定义 PageHeader -->
    <div class="page-header" @click="handleBack">
      <ArrowLeftOutlined class="back-icon" />
      <span class="header-title">企业档案库 / {{ detailData.shortName || '企业' }} / 财报</span>
    </div>

    <!-- 页面内容 -->
    <div class="page-content">
      <!-- 筛选区域 -->
      <div class="filter-section">
        <span class="label">财年：</span>
        <a-select
          v-model:value="selectedYear"
          style="width: 160px"
          :options="yearOptions"
          @change="handleYearChange"
        />
      </div>

      <!-- 占位符内容区域 -->
      <div class="placeholder-content">
        <a-empty description="需求确认中">
          <template #image>
            <FileTextOutlined style="color: #d9d9d9; font-size: 64px" />
          </template>
          <a-button type="primary" @click="handleBack">返回详情页</a-button>
        </a-empty>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { Select as ASelect, Empty as AEmpty, Button as AButton } from 'ant-design-vue';
  import { ArrowLeftOutlined, FileTextOutlined } from '@ant-design/icons-vue';
  import { getEnterpriseDetailApi } from '@/api/enterprise-archive';
  import type { EnterpriseDetail } from '@/api/enterprise-archive/model';

  const route = useRoute();
  const router = useRouter();

  // 企业ID
  const enterpriseId = ref<string>('');
  // 企业详情
  const detailData = ref<Partial<EnterpriseDetail>>({});

  // 财年选项
  const yearOptions = [
    { label: '2024年', value: '2024' },
    { label: '2023年', value: '2023' },
    { label: '2022年', value: '2022' },
    { label: '2021年', value: '2021' },
  ];
  const selectedYear = ref('2024');

  onMounted(async () => {
    enterpriseId.value = route.params.id as string;
    await loadEnterpriseDetail();
  });

  // 加载企业详情
  async function loadEnterpriseDetail() {
    if (!enterpriseId.value) return;
    const res = await getEnterpriseDetailApi({ id: enterpriseId.value });
    detailData.value = res;
  }

  // 财年切换
  function handleYearChange() {
    console.log('Year changed:', selectedYear.value);
  }

  // 返回详情页
  function handleBack() {
    router.push(`/investment-enterprise-archive/enterprise-archive/detail/${enterpriseId.value}`);
  }
</script>

<style lang="less" scoped>
  .financial-report-page {
    min-height: 100vh;
    background: #f5f5f5;

    .page-header {
      display: flex;
      align-items: center;
      padding: 16px 24px;
      background: #fafafa;
      cursor: pointer;

      &:hover {
        .back-icon,
        .header-title {
          color: #1890ff;
        }
      }

      .back-icon {
        margin-right: 12px;
        transition: color 0.2s;
        color: #595959;
        font-size: 16px;
      }

      .header-title {
        transition: color 0.2s;
        color: #595959;
        font-size: 16px;
      }
    }

    .page-content {
      padding: 24px;

      .filter-section {
        display: flex;
        align-items: center;
        margin-bottom: 24px;

        .label {
          margin-right: 8px;
          color: #595959;
        }
      }

      .placeholder-content {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 400px;
        border-radius: 8px;
        background: #fff;
      }
    }
  }
</style>
