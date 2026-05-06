<template>
  <div class="flex items-center text-sm text-gray-500">
    <template v-if="showRootBack">
      <ArrowLeftOutlined
        class="mr-1 cursor-pointer text-gray-500 hover:text-blue-600"
        @click="onBackToParentRoute"
      />
      <button
        type="button"
        class="group flex items-center border-0 bg-transparent p-0 text-gray-500 hover:text-blue-600"
        @click="onRootClick"
      >
        <span>{{ rootLabel }}</span>
      </button>
      <template v-for="(seg, index) in segments" :key="index">
        <span class="mx-2 text-gray-300">/</span>
        <template v-if="index === segments.length - 1">
          <span class="text-gray-400">{{ seg.label }}</span>
        </template>
        <button
          v-else-if="seg.to"
          type="button"
          class="border-0 bg-transparent p-0 text-gray-500 hover:text-blue-600"
          @click="go(seg.to)"
        >
          {{ seg.label }}
        </button>
        <span v-else class="text-gray-400">{{ seg.label }}</span>
      </template>
    </template>
    <template v-else>
      <span class="text-gray-400">{{ plainLabel }}</span>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import type { RouteLocationRaw } from 'vue-router';
  import { ArrowLeftOutlined } from '@ant-design/icons-vue';
  import type { PageBackBreadcrumbSegment } from './pageBackBreadcrumbTypes';

  defineOptions({ name: 'PageBackBreadcrumb' });

  const props = withDefaults(
    defineProps<{
      /** 是否显示左侧箭头 + 根级文案并可返回（集团首屏等仅展示当前文案时可关） */
      showRootBack?: boolean;
      rootLabel?: string;
      rootTo?: RouteLocationRaw;
      segments: PageBackBreadcrumbSegment[];
    }>(),
    {
      showRootBack: true,
    },
  );

  const route = useRoute();
  const router = useRouter();

  const plainLabel = computed(() => {
    const last = props.segments[props.segments.length - 1];
    return last?.label ?? '';
  });

  function go(to: RouteLocationRaw) {
    router.push(to);
  }

  function onRootClick() {
    if (props.rootTo != null) {
      router.push(props.rootTo);
    }
  }

  /** 与「根级文案」不同：箭头回到 URL 上一层（如 …/history/:period → …/history），否则走浏览器返回 */
  function onBackToParentRoute() {
    const path = route.path;
    const underHistory = path.match(/^(.+)\/history\/[^/]+$/);
    if (underHistory) {
      void router.push(`${underHistory[1]}/history`).catch(() => {
        router.back();
      });
      return;
    }
    router.back();
  }
</script>
