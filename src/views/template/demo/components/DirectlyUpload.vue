<template>
  <view>
    <BasicDirectlyUpload ref="BasicDirectlyUploadRef" @change="handleUploadChange" />
    <a-button type="primary" @click="handleUpload">上传</a-button>
  </view>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { BasicDirectlyUpload } from '@/components/Basic';

  const BasicDirectlyUploadRef = ref<InstanceType<typeof BasicDirectlyUpload>>();
  function handleUpload() {
    BasicDirectlyUploadRef.value?.upload();
  }

  function handleUploadChange(info) {
    console.log(info);
  }
</script>
