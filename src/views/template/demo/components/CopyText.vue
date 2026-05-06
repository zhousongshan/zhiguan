<template>
  <view>
    <a-button type="primary" @click="handleCopy">复制内容</a-button>
  </view>
</template>

<script setup lang="ts">
  import { copyText } from '@/utils/copyTextToClipboard';

  function handleCopy() {
    copyText(`${window.location.origin}`);
  }
</script>
