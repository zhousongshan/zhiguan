<template>
  <div class="special-clause-tab">
    <a-empty description="需求确认中">
      <template #image>
        <FileProtectOutlined style="color: #d9d9d9; font-size: 48px" />
      </template>
    </a-empty>

    <!-- 占位设计 -->
    <div class="placeholder-hint">
      <div class="hint-title">功能规划：</div>
      <ul class="hint-list">
        <li>需求尚未完全确定</li>
      </ul>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { Empty as AEmpty } from 'ant-design-vue';
  import { FileProtectOutlined } from '@ant-design/icons-vue';

  interface Props {
    enterpriseId: string;
  }

  defineProps<Props>();
</script>

<style lang="less" scoped>
  .special-clause-tab {
    padding: 40px 0;
    text-align: center;

    .placeholder-hint {
      max-width: 400px;
      margin-top: 32px;
      margin-right: auto;
      margin-left: auto;
      padding: 20px;
      border-radius: 8px;
      background: #fafafa;
      text-align: left;

      .hint-title {
        margin-bottom: 12px;
        color: #262626;
        font-weight: 600;
      }

      .hint-list {
        margin: 0;
        padding-left: 20px;
        color: #595959;

        li {
          line-height: 2;
        }
      }
    }
  }
</style>
