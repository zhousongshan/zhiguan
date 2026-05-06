<!--
  倒置折叠表统一加载态（历史经营详情等场景复用）

  - 为何单独抽组件：各表（主指标 / 资产负债 / 利润 / 现金流）在「拉取模式」下需一致的占位与 Spin，
    避免每个页面重复写一套 ASpin + 高度。
  - 实现要点：ASpin 需要包裹有明确高度的子节点，指示器才能垂直居中；下方 anchor 提供 min-height。
  - 样式依赖 invertedFoldableSpinShell.less（与卡片内 flex 布局、居中规则一致）。
-->
<template>
  <div class="bm-inv-loading-centered">
    <ASpin :spinning="true" tip="加载中..." size="large">
      <!-- 占位节点：给 Spin 计算布局高度，避免指示器贴顶或不可见 -->
      <div class="bm-inv-loading-spin-anchor" aria-hidden="true" />
    </ASpin>
  </div>
</template>

<script lang="ts" setup>
  import { Spin as ASpin } from 'ant-design-vue';

  defineOptions({ name: 'InvertedFoldableTableLoading' });
</script>

<style lang="less" scoped>
  @import '../invertedFoldableSpinShell.less';

  /* 给 Spin 可计算的包裹高度，指示器才会在区域内居中（与仅设 min-height 的容器配合） */
  .bm-inv-loading-spin-anchor {
    width: 100%;
    min-height: 120px;
  }
</style>
