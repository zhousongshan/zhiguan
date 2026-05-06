<!--
  新建企业档案页面（重构版）
  =========================
  包含两个Tab：新公司成立信息、新公司详细信息
  每个Tab下有多个Section，包含表单和可编辑表格
-->
<template>
  <div class="new-enterprise-container">
    <div class="page-header" @click="handleBack">
      <ArrowLeftOutlined class="back-icon" />
      <span class="header-title">企业档案库 / 新建企业档案</span>
    </div>

    <div class="page-content">
      <EnterpriseArchiveNewForm ref="formRef" />
    </div>

    <div class="page-footer">
      <ASpace>
        <!--
          【开发】一键填充：上线前可整段注释或删；亦可把 ENABLE_DEV_FILL_BUTTON 改为 false。
          生产构建默认 import.meta.env.DEV 为 false，按钮不会渲染。
        -->
        <AButton v-if="ENABLE_DEV_FILL_BUTTON" type="dashed" danger @click="handleDevFill">
          一键填充（仅开发）
        </AButton>
        <AButton @click="handleCancel">取消</AButton>
        <AButton @click="handleSaveDraft">保存草稿</AButton>
        <AButton type="primary" @click="handleSubmit">提交</AButton>
      </ASpace>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { Space as ASpace, Button as AButton } from 'ant-design-vue';
  import { ArrowLeftOutlined } from '@ant-design/icons-vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import { createEnterpriseAggregateApi } from '@/api/enterprise-archive';
  import type { EnterpriseCreateParams } from '@/api/enterprise-archive/model';
  import EnterpriseArchiveNewForm from './components/EnterpriseArchiveNewForm.vue';

  defineOptions({
    name: 'EnterpriseArchiveNew',
  });

  const router = useRouter();
  const { createMessage } = useMessage();

  const formRef = ref<InstanceType<typeof EnterpriseArchiveNewForm>>();

  /** 为 false 时隐藏「一键填充」；生产构建中 import.meta.env.DEV 为 false */
  // const ENABLE_DEV_FILL_BUTTON = import.meta.env.DEV;
  const ENABLE_DEV_FILL_BUTTON = false;

  async function handleDevFill() {
    try {
      await formRef.value?.fillDevMockData();
      createMessage.success('已填充开发用占位数据（上级公司依赖接口时请核对）');
    } catch {
      createMessage.error('填充失败');
    }
  }

  function handleBack() {
    router.push({ name: 'EnterpriseArchiveList' });
  }

  function handleCancel() {
    router.push({ name: 'EnterpriseArchiveList' });
  }

  function handleSaveDraft() {
    // try {
    //   const formData = formRef.value?.collectFormData() as EnterpriseCreateParams | undefined;
    //   if (!formData) return;
    //   await saveEnterpriseDraftApi(formData);
    //   createMessage.success('草稿保存成功');
    // } catch {
    //   createMessage.error('保存草稿失败');
    // }
    createMessage.info('需求确认中');
  }

  async function handleSubmit() {
    try {
      await formRef.value?.validateTab1ForSubmit();
      const formData = formRef.value?.collectFormData() as EnterpriseCreateParams | undefined;
      if (!formData) return;

      await createEnterpriseAggregateApi(formData);
      createMessage.success('提交成功');
      router.push({ name: 'EnterpriseArchiveList' });
    } catch {
      createMessage.error('提交失败，请检查必填项');
    }
  }
</script>

<style lang="less" scoped>
  .new-enterprise-container {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    min-width: 0;
    width: 100%;
    background: #f5f5f5;
  }

  .page-header {
    display: flex;
    align-items: center;
    height: 44px;
    padding: 12px 24px;
    background: #fafafa;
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

    .header-title {
      color: inherit;
    }
  }

  .page-content {
    flex: 1;
    min-width: 0;
    padding: 16px 24px;
    overflow-y: auto;
  }

  .page-footer {
    display: flex;
    justify-content: flex-end;
    padding: 16px 24px;
    border-top: 1px solid #e8e8e8;
    background: #fff;
  }
</style>
