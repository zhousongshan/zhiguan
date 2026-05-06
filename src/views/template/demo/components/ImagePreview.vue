<template>
  <view>
    <a-button type="primary" @click="handlePreview">点击预览图片</a-button>

    <div class="hidden">
      <ImagePreviewGroup
        :preview="{
          visible: previewVisible,
          onVisibleChange: (vis: boolean) => (previewVisible = vis),
        }"
      >
        <Image src="/src/assets/images/header.jpg" />
        <Image src="/src/assets/images/demo.png" />
        <Image src="/src/assets/images/logo.png" />
      </ImagePreviewGroup>
    </div>
  </view>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { ImagePreviewGroup, Image } from 'ant-design-vue';

  const previewVisible = ref<boolean>(false);
  function handlePreview() {
    previewVisible.value = true;
  }
</script>
