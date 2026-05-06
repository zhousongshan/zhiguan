<template>
  <div>
    <div class="mb-4">
      <Space.Compact>
        <a-button @click="handleResetData">重置数据</a-button>
        <a-button type="primary" danger @click="handleValidate">校验数据</a-button>
        <a-button type="primary" @click="handleSetData">设置数据</a-button>
      </Space.Compact>
    </div>
    <BasicForm :schemas="schemas" @register="registerForm" />
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue';
  import { Space } from 'ant-design-vue';

  import { uploadApi } from '@/api/sys/upload';
  import { BasicForm, FormSchema, useForm } from '@/components/Form/index';

  const schemas = ref<FormSchema[]>([]);

  const [registerForm, { validate, resetFields, setFieldsValue }] = useForm({
    labelWidth: 90,
    showActionButtonGroup: false,
  });

  onMounted(() => {
    schemas.value = getFormSchema();
  });

  function getFormSchema(): FormSchema[] {
    return [
      {
        field: 'name',
        label: '姓名',
        component: 'Input',
        required: true,
        colProps: {
          span: 24,
        },
        itemProps: {
          colon: true,
        },
        componentProps: {
          showCount: true,
          maxlength: 30,
        },
      },
      {
        field: 'sex',
        label: '性别',
        component: 'RadioGroup',
        colProps: {
          span: 24,
        },
        itemProps: {
          colon: true,
        },
        componentProps: {
          options: [
            { value: 0, label: '男' },
            { value: 1, label: '女' },
          ],
        },
      },
      {
        field: 'avatar',
        label: '头像',
        component: 'ImageUpload',
        colProps: {
          span: 24,
        },
        itemProps: {
          colon: true,
        },
        componentProps: {
          api: uploadApi,
          accept: ['jpg', 'jpeg', 'gif', 'png', 'webp'],
          maxSize: 20,
          maxNumber: 9,
        },
      },
    ];
  }

  function handleResetData() {
    resetFields();
  }
  async function handleValidate() {
    try {
      const res = await validate();
      console.log('res', res);
    } catch (err) {
      console.log('err', err);
    }
  }
  function handleSetData() {
    setFieldsValue({
      name: '张三',
      sex: 0,
    });
  }
</script>
