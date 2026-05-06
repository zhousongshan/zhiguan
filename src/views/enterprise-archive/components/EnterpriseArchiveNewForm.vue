<!--
  企业档案新建表单主体（基本信息 + Tab + 弹窗），供 new.vue 与资管任务详情嵌入复用
-->
<template>
  <div class="enterprise-archive-new-form">
    <ACard title="基本信息" class="section-card">
      <ADescriptions :column="4" bordered size="small">
        <ADescriptionsItem label="填报人">{{ baseInfo.reportPerson }}</ADescriptionsItem>
        <ADescriptionsItem label="填报部门">{{ baseInfo.reportDepartment }}</ADescriptionsItem>
        <ADescriptionsItem label="填报日期">{{ baseInfo.reportDate }}</ADescriptionsItem>
        <ADescriptionsItem label="填报单位">{{ baseInfo.reportUnit }}</ADescriptionsItem>
      </ADescriptions>
    </ACard>

    <AAlert
      type="warning"
      show-icon
      style="margin-bottom: 16px"
      message="请注意：如仅为新公司成立登记员，则填写成立信息后提交即可，如全权负责，则可切换至详细信息录入页签，录入公司详细信息后再提交。"
    />

    <ATabs v-model:activeKey="activeTab" type="card">
      <ATabPane key="tab1" tab="新公司成立信息">
        <Tab1Content
          ref="tab1Ref"
          @open-company-selector="handleOpenCompanySelector"
          @smart-prefill-data="handleSmartPrefillData"
        />
      </ATabPane>

      <ATabPane key="tab2" tab="新公司详细信息" :force-render="true">
        <Tab2Content
          ref="tab2Ref"
          @open-table-select="handleOpenTableSelect"
          @open-user-selector="handleOpenUserSelector"
          @open-company-selector-for-director="handleOpenCompanySelectorForDirector"
        />
      </ATabPane>
    </ATabs>

    <CompanySelector @register="registerCompanyModal" @success="handleCompanySelected" />

    <CompanySelector
      @register="registerDirectorCompanyModal"
      @success="handleDirectorCompanySelected"
    />

    <TableSelectModal
      :title="tableSelectConfig.title"
      :name-column-title="tableSelectConfig.nameColumnTitle"
      @register="registerTableSelectModal"
      @success="handleTableSelectConfirm"
    />

    <UserSelector @register="registerUserModal" @success="handleUserSelected" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import {
    Card as ACard,
    Tabs as ATabs,
    Alert as AAlert,
    Descriptions as ADescriptions,
  } from 'ant-design-vue';
  import { useModal } from '@/components/Modal';
  import { useUserStore } from '@/store/modules/user';
  import {
    getCreateBaseInfoApi,
    getCompanySystemOptionsApi,
    getGroupMainBusinessOptionsApi,
  } from '@/api/enterprise-archive';
  import type {
    EnterpriseCreateBaseInfo,
    ParentCompanyOption,
    PersonOption,
  } from '@/api/enterprise-archive/model';
  import type { QixinEnterpriseIntegratedDTO } from '@/api/qixin/model';
  import Tab1Content from './Tab1Content.vue';
  import Tab2Content from './Tab2Content.vue';
  import CompanySelector from './CompanySelector.vue';
  import UserSelector from './UserSelector.vue';
  import TableSelectModal from './TableSelectModal.vue';

  const ATabPane = ATabs.TabPane;
  const ADescriptionsItem = ADescriptions.Item;

  defineOptions({
    name: 'EnterpriseArchiveNewForm',
  });

  const userStore = useUserStore();

  const activeTab = ref('tab1');
  const tab1Ref = ref<InstanceType<typeof Tab1Content>>();
  const tab2Ref = ref<InstanceType<typeof Tab2Content>>();

  const baseInfo = ref<EnterpriseCreateBaseInfo>({
    reportPerson: '',
    reportDepartment: '',
    reportDate: '',
    reportUnit: '',
  });

  const [registerCompanyModal, { openModal: openCompanyModal }] = useModal();
  const [registerDirectorCompanyModal, { openModal: openDirectorCompanyModal }] = useModal();
  const [registerTableSelectModal, { openModal: openTableSelectModal }] = useModal();
  const [registerUserModal, { openModal: openUserModal }] = useModal();

  const tableSelectConfig = ref({
    title: '选择记录',
    nameColumnTitle: '名称',
    field: '',
  });

  const companySelectorContext = ref<{
    source: string;
    rowId?: string;
  }>({ source: '' });

  onMounted(async () => {
    try {
      const info = await getCreateBaseInfoApi();
      const userInfo = userStore.getUserInfo;
      baseInfo.value = {
        ...info,
        reportPerson: userInfo?.realName || info.reportPerson,
      };
    } catch {
      const userInfo = userStore.getUserInfo;
      baseInfo.value.reportPerson = userInfo?.realName || '';
      baseInfo.value.reportDate = new Date().toISOString().slice(0, 10);
      console.warn('获取基本信息失败');
    }
  });

  function handleOpenCompanySelector(params: { source: string; rowId?: string }) {
    companySelectorContext.value = params;
    openCompanyModal(true, {});
  }

  function handleCompanySelected(data: ParentCompanyOption) {
    const { source } = companySelectorContext.value;
    if (source === 'management' && tab1Ref.value) {
      tab1Ref.value.setManagementCompany(data);
    }
  }

  const directorCompanyRowId = ref('');

  function handleOpenCompanySelectorForDirector(rowId: string) {
    directorCompanyRowId.value = rowId;
    openDirectorCompanyModal(true, {});
  }

  function handleDirectorCompanySelected(data: ParentCompanyOption) {
    if (tab2Ref.value) {
      tab2Ref.value.setDirectorCompany(directorCompanyRowId.value, data);
    }
  }

  async function handleOpenTableSelect(params: { field: string }) {
    const { field } = params;
    tableSelectConfig.value.field = field;

    if (field === 'companySystem') {
      tableSelectConfig.value.title = '选择记录';
      tableSelectConfig.value.nameColumnTitle = '公司体系名称';
      try {
        const options = await getCompanySystemOptionsApi();
        openTableSelectModal(true, { data: options });
      } catch {
        openTableSelectModal(true, { data: [] });
      }
    } else if (field === 'groupMainBusiness') {
      tableSelectConfig.value.title = '选择记录';
      tableSelectConfig.value.nameColumnTitle = '所属集团主业名称';
      try {
        const options = await getGroupMainBusinessOptionsApi();
        openTableSelectModal(true, { data: options });
      } catch {
        openTableSelectModal(true, { data: [] });
      }
    }
  }

  function handleTableSelectConfirm(data: { index: number; name: string }) {
    const { field } = tableSelectConfig.value;
    if (tab2Ref.value) {
      if (field === 'companySystem') {
        tab2Ref.value.setCompanySystem(data);
      } else if (field === 'groupMainBusiness') {
        tab2Ref.value.setGroupMainBusiness(data);
      }
    }
  }

  function handleOpenUserSelector() {
    openUserModal(true, {});
  }

  function handleUserSelected(data: PersonOption) {
    if (tab2Ref.value) {
      tab2Ref.value.setCompanyContact(data);
    }
  }

  function handleSmartPrefillData(data: QixinEnterpriseIntegratedDTO) {
    if (tab2Ref.value) {
      tab2Ref.value.applySmartPrefillData(data);
    }
  }

  function collectFormData() {
    const tab1Data = tab1Ref.value?.getFormData() || {};
    const tab2Data = tab2Ref.value?.getFormData() || {};

    return {
      baseInfo: baseInfo.value,
      ...tab1Data,
      ...tab2Data,
    } as Record<string, unknown>;
  }

  async function validateTab1ForSubmit() {
    if (tab1Ref.value) {
      await tab1Ref.value.validate();
    }
  }

  /** 开发阶段：Tab1 + Tab2 一键填充 */
  async function fillDevMockData() {
    await tab1Ref.value?.fillDevMockData();
    tab2Ref.value?.fillDevMockData();
  }

  defineExpose({
    collectFormData,
    validateTab1ForSubmit,
    fillDevMockData,
  });
</script>

<style lang="less" scoped>
  .enterprise-archive-new-form {
    width: 100%;
    min-width: 0;

    :deep(.ant-tabs-content-holder) {
      min-width: 0;
    }

    .section-card {
      margin-bottom: 16px;
    }
  }
</style>
