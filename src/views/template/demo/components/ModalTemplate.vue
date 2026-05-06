<template>
  <div>
    <BasicModal
      v-bind="$attrs"
      width="800px"
      title="示例弹窗"
      :show-ok-btn="true"
      @register="registerModel"
      @ok="handleSubmit"
    ></BasicModal>
  </div>
</template>

<script setup lang="ts">
  import { BasicModal, useModalInner } from '@/components/Modal';

  const [registerModel, { setModalProps }] = useModalInner((params) => {
    console.log('打开弹窗时传递的参数', params);
  });

  function handleSubmit() {
    setModalProps({ confirmLoading: true });
    setTimeout(() => {
      setModalProps({ confirmLoading: false });
    }, 1000);
  }
</script>
