<template>
  <div class="p-4">
    <DownloadLocalFile />
    <Divider />
    <DirectlyUpload />
    <Divider />
    <CopyText />
    <Divider />
    <ImagePreview />
    <Divider />
    <TableTemplate />
    <Divider />
    <FormTemplate />
    <Divider />
    <OpenModalTemplate />
  </div>
</template>

<script setup lang="ts">
  import { Divider } from 'ant-design-vue';

  import DownloadLocalFile from './components/DownloadLocalFile.vue';
  import DirectlyUpload from './components/DirectlyUpload.vue';
  import CopyText from './components/CopyText.vue';
  import ImagePreview from './components/ImagePreview.vue';
  import TableTemplate from './components/TableTemplate.vue';
  import FormTemplate from './components/FormTemplate.vue';
  import OpenModalTemplate from './components/OpenModalTemplate.vue';

  // 页面缓存，name需要和 router 配置一致，否则无法缓存
  defineOptions({
    name: 'Demo',
  });
</script>

<style lang="scss"></style>
