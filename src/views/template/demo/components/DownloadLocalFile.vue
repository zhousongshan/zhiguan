<template>
  <view>
    <a-button type="primary" @click="handleDownloadTemplate">下载模板</a-button>
  </view>
</template>

<script setup lang="ts">
  import { downloadByUrl } from '@/utils/file/download';

  function handleDownloadTemplate() {
    const url = '/excel/template.xlsx';
    downloadByUrl({ url, fileName: '导入模板.xlsx' });
  }
</script>
