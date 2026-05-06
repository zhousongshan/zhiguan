<template>
  <div>
    <a-button type="primary" @click="handleopenModal">打开弹窗</a-button>
    <ModalTemplate @register="registerModal" />
  </div>
</template>

<script setup lang="ts">
  import { useModal } from '@/components/Modal';

  import ModalTemplate from './ModalTemplate.vue';

  const [registerModal, { openModal, closeModal, setModalProps }] = useModal();

  function handleopenModal() {
    openModal(true, {
      title: '弹窗标题',
    });
    // 这里只是模拟关闭操作，在页面调用对应方法就可以任意控制弹窗的显示/隐藏
    setTimeout(() => {
      closeModal();
      setModalProps({
        confirmLoading: false,
      });
    }, 5000);
  }
</script>
