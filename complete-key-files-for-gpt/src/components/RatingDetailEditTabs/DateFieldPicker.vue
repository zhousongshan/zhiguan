<!--
  编辑态表格/表单内日期字段：字符串 YYYY-MM-DD 与 ADatePicker 双向绑定
-->
<template>
  <ADatePicker
    :value="modelValue ? dayjs(modelValue) : undefined"
    :placeholder="placeholder"
    style="width: 100%"
    @update:value="onUpdate"
  />
</template>

<script lang="ts" setup>
  import { DatePicker as ADatePicker } from 'ant-design-vue';
  import dayjs from 'dayjs';
  import type { Dayjs } from 'dayjs';

  withDefaults(
    defineProps<{
      modelValue?: string;
      placeholder?: string;
    }>(),
    {
      modelValue: '',
      placeholder: '请选择日期',
    },
  );

  const emit = defineEmits<{
    (e: 'update:modelValue', v: string): void;
  }>();

  function onUpdate(v: string | Dayjs | null) {
    if (v == null || v === '') {
      emit('update:modelValue', '');
      return;
    }
    const d = dayjs(v);
    emit('update:modelValue', d.isValid() ? d.format('YYYY-MM-DD') : '');
  }
</script>
