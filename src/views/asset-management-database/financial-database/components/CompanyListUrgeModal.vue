<template>
  <BasicModal
    :title="modalTitle"
    :width="480"
    :can-fullscreen="false"
    :show-cancel-btn="false"
    ok-text="确定"
    ok-type="primary"
    @register="registerModal"
    @ok="handleOk"
  >
    <template v-if="isUrgeSubmit" #footer>
      <div class="flex justify-end gap-2">
        <a-button :disabled="confirmLoading" @click="closeModal">取消</a-button>
        <a-button type="primary" danger :loading="confirmLoading" @click="handleOk">
          确认催交
        </a-button>
      </div>
    </template>
    <!-- 发起催交：表单 -->
    <BasicForm
      v-if="isUrgeSubmit"
      :schemas="urgeSubmitSchemas"
      @register="registerForm"
    />
    <!-- 查看明细：列表 -->
    <div v-else class="max-h-80 overflow-y-auto">
      <div
        v-for="(item, index) in companyList"
        :key="item.id ?? index"
        class="py-2 px-3 mb-1 rounded border border-[#f0f0f0] bg-[#fafafa]"
      >
        {{ item.enterpriseName }}
      </div>
      <div v-if="!companyList.length" class="py-8 text-center text-[#8c8c8c]">
        暂无数据
      </div>
    </div>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { computed, nextTick, ref } from 'vue';

  import type { FormSchema } from '@/components/Form';
  import { BasicForm, useForm } from '@/components/Form';
  import { BasicModal, useModalInner } from '@/components/Modal';

  defineOptions({
    name: 'CompanyListUrgeModal',
  });

  /** 资管员选项 */
  const ASSET_MANAGER_OPTIONS = [
    { label: '沐曦集成电路(上海)股份有限公司', value: '沐曦集成电路(上海)股份有限公司' },
    { label: '中芯国际集成电路制造有限公司', value: '中芯国际集成电路制造有限公司' },
    { label: '百济神州有限公司', value: '百济神州有限公司' },
    { label: '华为技术有限公司', value: '华为技术有限公司' },
  ];

  const modalTitle = ref('查看明细');
  const companyList = ref<{ id: string; enterpriseName: string }[]>([]);
  const confirmLoading = ref(false);
  const isUrgeSubmit = ref(false);

  type ModalMode = 'detail' | 'urgeSubmit';

  const [registerModal, { closeModal }] = useModalInner(
    (data: {
      mode?: ModalMode;
      title?: string;
      list?: { id: string; enterpriseName: string }[];
    }) => {
      isUrgeSubmit.value = data?.mode === 'urgeSubmit';
      modalTitle.value = isUrgeSubmit.value ? '催交未提供报表企业' : (data?.title ?? '查看明细');
      companyList.value = data?.list ?? [];
      if (isUrgeSubmit.value) {
        nextTick(() => resetFields());
      }
    },
  );

  /** 发起催交表单 schema：未提供报表企业选项来自传入的 list */
  const urgeSubmitSchemas = computed<FormSchema[]>(() => [
    {
      field: 'enterpriseId',
      label: '未提供报表企业',
      component: 'Select',
      required: true,
      colProps: { span: 24 },
      itemProps: {
        colon: true,
      },
      componentProps: {
        allowClear: true,
        options: companyList.value.map((item) => ({
          label: item.enterpriseName,
          value: item.id,
        })),
      },
    },
    {
      field: 'assetManager',
      label: '选择资管员',
      component: 'Select',
      required: true,
      itemProps: {
        colon: true,
      },
      colProps: { span: 24 },
      componentProps: {
        allowClear: true,
        options: ASSET_MANAGER_OPTIONS,
      },
    },
    {
      field: 'remark',
      label: '催交备注 (选填)',
      itemProps: {
        colon: true,
      },
      colProps: { span: 24 },
      component: 'InputTextArea',
      componentProps: {
        placeholder: '请输入',
        rows: 4,
      },
    },
  ]);

  const [registerForm, { validate, resetFields }] = useForm({
    schemas: urgeSubmitSchemas,
    labelWidth: 120,
    showActionButtonGroup: false,
  });

  async function handleOk() {
    if (isUrgeSubmit.value) {
      try {
        await validate();
        confirmLoading.value = true;
        // TODO: 调用催交接口，const values = await validate(); values: { enterpriseId, assetManager, remark }
        resetFields();
        closeModal();
      } finally {
        confirmLoading.value = false;
      }
    } else {
      closeModal();
    }
  }
</script>
