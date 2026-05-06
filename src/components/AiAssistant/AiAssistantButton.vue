<template>
  <button
    :class="[prefixCls, isPressed && `${prefixCls}--active`]"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
    @mousedown="handleMouseDown"
    @mouseup="handleMouseUp"
    @click="handleClick"
  >
    <!-- 高光掠过层 -->
    <span :class="`${prefixCls}__shine`"></span>
    <!-- 文字区域 -->
    <span :class="`${prefixCls}__text`">
      <span :class="`${prefixCls}__ai-label`">AI+</span>
      <span :class="`${prefixCls}__title`">资管助手</span>
    </span>
    <!-- AI Icon 区域 -->
    <span :class="[`${prefixCls}__icon`, isHovered && `${prefixCls}__icon--animated`]">
      <Icon icon="ph:magic-wand-fill" :size="14" color="#fff" class="p-0!" />
    </span>
  </button>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import { useDesign } from '@/hooks/web/useDesign';
  import Icon from '@/components/Icon/Icon.vue';

  defineOptions({ name: 'AiAssistantButton' });

  const emit = defineEmits(['click']);

  const { prefixCls } = useDesign('ai-assistant-btn');

  const isHovered = ref(false);
  const isPressed = ref(false);

  function handleMouseEnter() {
    isHovered.value = true;
  }

  function handleMouseLeave() {
    isHovered.value = false;
    isPressed.value = false;
  }

  function handleMouseDown() {
    isPressed.value = true;
  }

  function handleMouseUp() {
    isPressed.value = false;
  }

  function handleClick() {
    emit('click');
  }
</script>

<style lang="less" scoped>
  // ======== 动画关键帧 ========

  // 高光掠过
  @keyframes btn-shine {
    0% {
      left: -100%;
    }

    100% {
      left: 150%;
    }
  }

  @keyframes ai-icon-swing {
    0%,
    100% {
      transform: rotate(0deg);
    }

    25% {
      transform: rotate(10deg);
    }

    75% {
      transform: rotate(-10deg);
    }
  }

  .@{prefix-cls} {
    display: inline-flex !important;
    position: relative !important;
    align-items: center !important;
    height: 32px !important;
    padding: 0 14px !important;
    overflow: hidden !important;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    border: none !important;
    border-radius: 6px !important;
    // 科技蓝渐变背景
    background: linear-gradient(135deg, #2563eb, #6366f1, #3b82f6) !important;
    background-size: 200% 200% !important;
    // 蓝色光晕效果
    box-shadow:
      0 0 12px 2px rgb(59 130 246 / 35%),
      0 2px 8px rgb(59 130 246 / 20%) !important;
    color: #fff !important;
    font-size: 13px !important;
    line-height: 1 !important;
    white-space: nowrap !important;
    cursor: pointer !important;
    user-select: none !important;
    gap: 6px !important;

    // ======== hover 状态 ========
    &:hover {
      // 向上微微浮起
      transform: translateY(-2px) !important;
      // 更深的科技蓝
      background: linear-gradient(135deg, #1d4ed8, #4f46e5, #2563eb) !important;
      background-size: 200% 200% !important;
      // 光晕扩大并增强
      box-shadow:
        0 0 20px 4px rgb(59 130 246 / 50%),
        0 4px 16px rgb(59 130 246 / 35%) !important;

      // 高光掠过动画
      .@{prefix-cls}__shine {
        animation: btn-shine 0.8s ease-in-out !important;
      }
    }

    // ======== active/click 状态 ========
    &:active,
    &--active {
      // 缩放回弹效果
      transform: translateY(0) scale(0.96) !important;
      transition: all 0.1s ease !important;
      // 光晕缩小，颜色变淡
      box-shadow:
        0 0 8px 1px rgb(59 130 246 / 20%),
        0 1px 4px rgb(59 130 246 / 15%) !important;
    }

    // ======== 高光掠过层 ========
    &__shine {
      position: absolute;
      top: 0;
      left: -100%;
      width: 60%;
      height: 100%;
      background: linear-gradient(
        120deg,
        transparent 0%,
        rgb(255 255 255 / 0%) 30%,
        rgb(255 255 255 / 40%) 50%,
        rgb(255 255 255 / 0%) 70%,
        transparent 100%
      );
      pointer-events: none;
    }

    // ======== 文字区域 ========
    &__text {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }

    // "AI+" 部分突出显示
    &__ai-label {
      // 淡金色 / 明亮白色突出 AI+ 标识
      color: #fde68a;
      font-style: italic;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-shadow: 0 0 6px rgb(253 230 138 / 50%);
    }

    // "资管助手" 部分
    &__title {
      color: #fff;
      font-weight: 500;
      letter-spacing: 1px;
    }

    // ======== AI Icon ========
    &__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.3s ease;
      color: #fff;

      // ======== hover 时 icon 动画 ========
      &--animated {
        animation: ai-icon-swing 0.8s ease-in-out infinite;
      }
    }
  }
  @prefix-cls: ~'@{namespace}-ai-assistant-btn';
</style>
