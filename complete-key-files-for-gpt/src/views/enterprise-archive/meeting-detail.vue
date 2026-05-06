<template>
  <div class="meeting-detail-page">
    <div class="page-header">
      <a-button type="text" @click="handleBack">
        <template #icon><ArrowLeftOutlined /></template>
        返回
      </a-button>
      <span class="title">三会事项详情</span>
    </div>

    <div class="page-content">
      <a-result status="info" title="需求确认中" sub-title="三会事项详情页面需求确认中">
        <template #extra>
          <a-button type="primary" @click="handleBack">返回列表</a-button>
        </template>
      </a-result>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { useRouter, useRoute } from 'vue-router';
  import { Result as AResult, Button as AButton } from 'ant-design-vue';
  import { ArrowLeftOutlined } from '@ant-design/icons-vue';

  const router = useRouter();
  const route = useRoute();

  // 获取路由参数
  const enterpriseId = route.params.id as string;
  const meetingId = route.params.meetingId as string;

  console.log('Meeting Detail Page:', { enterpriseId, meetingId });

  // 返回详情页
  function handleBack() {
    router.push(`/investment-enterprise-archive/enterprise-archive/detail/${enterpriseId}`);
  }
</script>

<style lang="less" scoped>
  .meeting-detail-page {
    min-height: 100%;
    background: #f5f5f5;

    .page-header {
      display: flex;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #f0f0f0;
      background: #fff;
      gap: 12px;

      .title {
        color: #262626;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .page-content {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      margin: 24px;
      padding: 48px;
      border-radius: 8px;
      background: #fff;
    }
  }
</style>
