<!--
  资管任务详情编辑：评分评级 Tab 表单（封装 RatingDetailEditTabs，绑定 Task.ratingDetail）

  与申报页 new.vue 的关系：
  - 本组件只用于 detail.vue，不走 createEnterpriseRatingApplicationApi；申报接口去重仅影响 new.vue 的请求体。
  - 与 EnterpriseRatingDetail 的约定一致：项目情况在持久化与提交时以 ratingDetail.projectInfo 为准。

  数据流：
  - 「项目情况」Tab 使用 v-model:task-situation（父级 taskSituationForm），与 ratingDetail.projectInfo 同源字段。
  - 父页在 handleEditTask 中 hydrateTaskSituationFromProjectInfo，把接口里的 projectInfo 填回表单。
  - 本组件内 watch：任意 taskSituation 变更时 applyTaskSituationToProjectInfo，保证 detailData.ratingDetail.projectInfo
    与表单一致，避免保存前才合并、与其它 Tab 改动的 ratingDetail 不一致。
-->
<template>
  <RatingDetailEditTabs
    v-model:active-key="activeKey"
    v-model:task-situation="taskSituation"
    v-model:rating-detail="ratingDetailModel"
  />
</template>

<script lang="ts" setup>
  import { computed, watch } from 'vue';
  import type { Task } from '@/api/asset-management-tasks/model';
  import type { EnterpriseRatingDetail } from '@/api/enterprise-rating/model';
  import type { RatingTaskSituationFormModel } from '@/types/ratingDetailForm';
  import RatingDetailEditTabs from '@/components/RatingDetailEditTabs';
  import {
    ensureTaskRatingDetail,
    applyTaskSituationToProjectInfo,
  } from '@/views/asset-management-tasks/ratingDetailEditableHelpers';

  defineOptions({
    name: 'AssetTaskRatingDetailTabs',
  });

  const props = defineProps<{
    detailData: Partial<Task>;
  }>();

  const activeKey = defineModel<string>('activeKey', { default: 'project' });
  const taskSituation = defineModel<RatingTaskSituationFormModel>('taskSituation', { required: true });

  watch(
    () => props.detailData,
    (d) => {
      if (d) ensureTaskRatingDetail(d);
    },
    { immediate: true, deep: true },
  );

  watch(
    taskSituation,
    (v) => {
      applyTaskSituationToProjectInfo(props.detailData, v);
    },
    { deep: true, immediate: true },
  );

  const ratingDetailModel = computed({
    get(): Partial<EnterpriseRatingDetail> {
      ensureTaskRatingDetail(props.detailData);
      return props.detailData.ratingDetail!;
    },
    set(v: Partial<EnterpriseRatingDetail>) {
      props.detailData.ratingDetail = v;
    },
  });
</script>
