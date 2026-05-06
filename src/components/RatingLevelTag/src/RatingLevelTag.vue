<script setup lang="ts">
  import { computed } from 'vue';
  import type { CSSProperties } from 'vue';
  import {
    RATING_LEVEL_TAG_LABEL,
    RATING_LEVEL_TAG_STYLE,
    RatingLevelTagKind,
  } from './types';

  defineOptions({
    name: 'RatingLevelTag',
  });

  const props = defineProps<{
    /** 评级英文大写枚举，与中文「优秀级」等一一对应 */
    level: RatingLevelTagKind;
  }>();

  const label = computed(() => RATING_LEVEL_TAG_LABEL[props.level]);
  const style = computed(
    (): CSSProperties => RATING_LEVEL_TAG_STYLE[props.level] as CSSProperties,
  );
</script>

<template>
  <span :style="style">{{ label }}</span>
</template>
