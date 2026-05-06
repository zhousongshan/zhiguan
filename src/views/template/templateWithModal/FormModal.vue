<template>
  <BasicModal
    v-bind="$attrs"
    width="800px"
    :title="getTitle"
    :show-ok-btn="modalType !== 'preview'"
    @register="registerModel"
    @ok="handleSubmit"
  >
    <BasicForm :schemas="schemas" @register="registerForm" />
  </BasicModal>
</template>

<script lang="ts" setup>
  import dayjs from 'dayjs';
  import { ref, computed } from 'vue';

  import { BasicForm, FormSchema, useForm } from '@/components/Form/index';
  import { BasicModal, useModalInner } from '@/components/Modal';

  import { getFormSchema, getPreviewSchema } from './data';

  const emit = defineEmits(['register', 'success']);

  const modalType = ref<string>('add');
  const schemas = ref<FormSchema[]>([]);
  const getTitle = computed(() => {
    return {
      add: '添加',
      edit: '编辑',
      preview: '预览',
    }[modalType.value];
  });

  const [registerForm, { validate, resetFields, setFieldsValue }] = useForm({
    labelWidth: 90,
    showActionButtonGroup: false,
  });

  const [registerModel, { setModalProps }] = useModalInner((params) => {
    modalType.value = params.modalType;

    if (modalType.value === 'preview') {
      schemas.value = getPreviewSchema();
    } else {
      schemas.value = getFormSchema();
    }

    // 当不是新增时，编辑和预览都需要回显数据
    if (modalType.value !== 'add') {
      if (modalType.value === 'edit') {
        params.record.createTime = dayjs(params.record.createTime);
      }
      setFieldsValue({
        ...params.record,
      });
    }else{
      resetFields();
    }
  });

  async function handleSubmit() {
    // 在这里把参数的格式处理好，在外部调用直接使用就行
    const values = await validate();
    setModalProps({ confirmLoading: true });
    values.avatar = values.avatar && values.avatar.length ? values.avatar[0] : '';
    emit('success', { values, modalType: modalType.value });
  }
</script>
