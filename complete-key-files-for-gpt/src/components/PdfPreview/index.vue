<template>
  <div ref="pdfContainerRef" class="relative w-full h-full flex flex-col min-h-0 overflow-hidden">
    <!-- 头部：标题、全屏、下载 -->
    <div
      class="flex items-center justify-between w-full h-[60px] pt-4 px-4 shrink-0 bg-white border-b border-[#f0f0f0]"
    >
      <span class="text-[15px] font-medium text-[rgba(0,0,0,0.85)]">{{ title }}</span>
      <div class="flex items-center gap-2">
        <Tooltip :title="isPdfFullscreen ? '退出全屏' : '全屏'">
          <span
            class="flex items-center justify-center w-8 h-8 cursor-pointer rounded hover:bg-[#f0f0f0] transition-colors"
            @click="togglePdfFullscreen"
          >
            <FullscreenOutlined v-if="!isPdfFullscreen" />
            <FullscreenExitOutlined v-else />
          </span>
        </Tooltip>
        <Tooltip title="下载">
          <span
            class="flex items-center justify-center w-8 h-8 cursor-pointer rounded hover:bg-[#f0f0f0] transition-colors"
            @click="handleDownload"
          >
            <DownloadOutlined />
          </span>
        </Tooltip>
      </div>
    </div>

    <!-- PDF 展示区域：继承父级尺寸，居中显示 -->
    <div
      ref="pdfScrollRef"
      class="flex-1 min-w-0 overflow-y-auto overflow-x-hidden flex justify-center pdf-scroll-area"
    >
      <div class="px-4 flex flex-col items-center">
        <VuePdfEmbed
          v-if="filePath"
          :source="filePath"
          :width="pdfWidth"
          annotation-layer
          text-layer
        >
          <template #after-page>
            <div class="h-4 shrink-0" />
          </template>
        </VuePdfEmbed>
        <div v-else class="relative flex items-center justify-center flex-1 min-h-[200px]">
          <Loading :loading="loading" tip="加载中..." absolute />
          <span v-if="!loading" class="text-[#8c8c8c]">暂无 PDF 文件</span>
        </div>
      </div>
    </div>

    <Loading :loading="downloadLoading" tip="下载中..." absolute />
  </div>
</template>

<script lang="ts" setup>
  import {
    FullscreenOutlined,
    FullscreenExitOutlined,
    DownloadOutlined,
  } from '@ant-design/icons-vue';
  import { Tooltip } from 'ant-design-vue';
  import { ref } from 'vue';
  import { useFullscreen, useResizeObserver } from '@vueuse/core';
  import { downloadByUrl, downloadByData } from '@/utils/file/download';
  import { useMessage } from '@/hooks/web/useMessage';
  import { Loading } from '@/components/Loading';

  import VuePdfEmbed from 'vue-pdf-embed';
  import 'vue-pdf-embed/dist/styles/annotationLayer.css';
  import 'vue-pdf-embed/dist/styles/textLayer.css';

  defineOptions({
    name: 'PdfPreview',
  });

  const props = withDefaults(
    defineProps<{
      /** PDF 文件链接 */
      filePath?: string;
      /** 下载时使用的文件名 */
      fileName?: string;
      /** 标题，默认「文件预览」 */
      title?: string;
      /** 数据加载中（无 filePath 时显示 Loading） */
      loading?: boolean;
    }>(),
    {
      filePath: '',
      fileName: '预览.pdf',
      title: '文件预览',
      loading: false,
    },
  );

  const { createMessage } = useMessage();

  const downloadLoading = ref(false);
  const pdfContainerRef = ref<HTMLElement | null>(null);
  const pdfScrollRef = ref<HTMLElement | null>(null);
  const pdfWidth = ref(600);

  useResizeObserver(pdfScrollRef, (entries) => {
    const entry = entries[0];
    if (!entry?.contentRect?.width) return;
    const w = entry.contentRect.width - 32;
    const h = entry.contentRect.height - 24;
    if (w > 0 && h > 0) {
      pdfWidth.value = Math.round(Math.min(w, h / 1.42));
    }
  });

  const {
    isFullscreen: isPdfFullscreen,
    enter: enterPdfFullscreen,
    exit: exitPdfFullscreen,
  } = useFullscreen(pdfContainerRef);

  function togglePdfFullscreen() {
    if (isPdfFullscreen.value) {
      exitPdfFullscreen();
    } else {
      enterPdfFullscreen();
    }
  }

  async function handleDownload() {
    const filePath = props.filePath;
    if (!filePath) {
      createMessage.warning('暂无 PDF 文件');
      return;
    }
    const fileName = (props.fileName || '预览.pdf').replace(/\s/g, '_');
    try {
      downloadLoading.value = true;
      const res = await fetch(filePath);
      const blob = await res.blob();
      downloadLoading.value = false;
      downloadByData(blob, fileName, 'application/pdf');
      createMessage.success('开始下载');
    } catch {
      downloadLoading.value = false;
      downloadByUrl({ url: filePath, fileName });
      createMessage.success('开始下载');
    }
  }
</script>

<style scoped>
  .pdf-scroll-area > div {
    box-sizing: border-box;
  }
  .pdf-scroll-area :deep(canvas) {
    display: block;
    margin-left: auto;
    margin-right: auto;
  }
  .pdf-fullscreen-content {
    margin: 0 auto;
  }
  .pdf-fullscreen-content :deep(canvas) {
    display: block;
    margin: 0 auto;
  }
</style>
