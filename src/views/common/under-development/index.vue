<template>
  <div class="under-development-page">
    <a-empty description="功能开发中，敬请期待" />
  </div>
</template>

<script lang="ts" setup>
  import { Empty as AEmpty } from 'ant-design-vue';
</script>

<style scoped>
  .under-development-page {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400px;
  }
</style>
