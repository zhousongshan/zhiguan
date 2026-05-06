<template>
  <BasicModal
    v-bind="$attrs"
    @register="registerModal"
    title="上传财务报表"
    :canFullscreen="false"
    :footer="null"
    :width="560"
    :destroyOnClose="true"
    @visible-change="handleVisibleChange"
  >
    <div style="padding: 0 8px">
      <!-- 企业选择 -->
      <div style="margin-bottom: 16px">
        <div style="margin-bottom: 8px; color: rgb(0 0 0 / 85%); font-size: 14px; font-weight: 500">
          关联企业
        </div>
        <Select
          v-model:value="selectedEnterpriseId"
          placeholder="请选择要关联的企业"
          :options="enterpriseOptions"
          :field-names="{ label: 'eiName', value: 'enterprise_id' }"
          show-search
          :filter-option="filterOption"
          style="width: 100%"
          size="large"
        />
      </div>

      <!-- 拖拽上传区域 -->
      <div
        ref="dropZoneRef"
        :style="dropZoneStyle"
        @click="triggerFileInput"
        @dragover.prevent="handleDragOver"
        @dragleave="handleDragLeave"
        @drop.prevent="handleDrop"
      >
        <div style="margin-bottom: 12px; font-size: 48px; line-height: 1">
          {{ isDragOver ? '📥' : '📁' }}
        </div>
        <p style="margin: 0; color: rgb(0 0 0 / 65%); font-size: 14px">
          点击或拖拽上传财务报表文件
        </p>
        <p style="margin: 8px 0 0; color: rgb(0 0 0 / 45%); font-size: 12px">
          支持 .xlsx、.xls、.pdf、.jpg、.jpeg、.png 格式
        </p>
        <input
          ref="fileInputRef"
          type="file"
          :accept="ACCEPT_TYPES"
          style="display: none"
          @change="handleFileChange"
        />
      </div>

      <!-- 已选文件展示 -->
      <div
        v-if="selectedFile"
        style="
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 12px;
          padding: 8px 12px;
          border: 1px solid #b7eb8f;
          border-radius: 6px;
          background: #f6ffed;
        "
      >
        <span style="color: rgb(0 0 0 / 85%); font-size: 13px"> 📄 {{ selectedFile.name }} </span>
        <span style="color: #ff4d4f; font-size: 12px; cursor: pointer" @click="clearFile"
          >移除</span
        >
      </div>

      <!-- 上传按钮 -->
      <div style="margin-top: 16px; text-align: right">
        <Button :disabled="!canSubmit" type="primary" :loading="uploading" @click="handleSubmit">
          开始上传
        </Button>
      </div>
    </div>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted } from 'vue';
  import { Select, Button } from 'ant-design-vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { useMessage } from '@/hooks/web/useMessage';
  import { getEnterpriseOptionsApi } from '@/api/asset/enterprise-profile';
  import type { EnterpriseOption } from '@/api/asset/enterprise-profile/model';
  import {
    uploadExcelAsyncApi,
    uploadOcrAsyncApi,
  } from '@/api/asset-management-database/financial-database';

  const emit = defineEmits(['upload-start']);

  const { createMessage } = useMessage();

  const ACCEPT_TYPES = '.xlsx,.xls,.pdf,.jpg,.jpeg,.png';
  const EXCEL_EXTS = ['.xlsx', '.xls'];
  const OCR_EXTS = ['.pdf', '.jpg', '.jpeg', '.png'];

  const selectedEnterpriseId = ref<string | undefined>(undefined);
  const enterpriseOptions = ref<EnterpriseOption[]>([]);
  const selectedFile = ref<File | null>(null);
  const isDragOver = ref(false);
  const uploading = ref(false);
  const fileInputRef = ref<HTMLInputElement | null>(null);

  const canSubmit = computed(
    () => !!selectedEnterpriseId.value && !!selectedFile.value && !uploading.value,
  );

  const dropZoneStyle = computed(() => ({
    border: `2px dashed ${isDragOver.value ? '#1890ff' : '#d9d9d9'}`,
    borderRadius: '8px',
    padding: '32px',
    textAlign: 'center' as const,
    cursor: 'pointer',
    transition: 'border-color 0.3s, background 0.3s',
    background: isDragOver.value ? '#e6f7ff' : '#fafafa',
  }));

  const [registerModal, { closeModal }] = useModalInner();

  function handleVisibleChange(visible: boolean) {
    if (visible) {
      loadEnterpriseOptions();
      clearFile();
    }
  }

  async function loadEnterpriseOptions() {
    try {
      const list = await getEnterpriseOptionsApi();
      enterpriseOptions.value = list || [];
    } catch {
      enterpriseOptions.value = [];
    }
  }

  function filterOption(input: string, option: Record<string, unknown> | undefined) {
    return ((option?.eiName as string) || '').toLowerCase().includes(input.toLowerCase());
  }

  function triggerFileInput() {
    fileInputRef.value?.click();
  }

  function handleDragOver() {
    isDragOver.value = true;
  }

  function handleDragLeave() {
    isDragOver.value = false;
  }

  function handleDrop(e: DragEvent) {
    isDragOver.value = false;
    const files = e.dataTransfer?.files;
    if (files?.length) {
      validateAndSetFile(files[0]);
    }
  }

  function handleFileChange(e: Event) {
    const target = e.target as HTMLInputElement;
    if (target.files?.length) {
      validateAndSetFile(target.files[0]);
      target.value = '';
    }
  }

  function validateAndSetFile(file: File) {
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    const validExts = [...EXCEL_EXTS, ...OCR_EXTS];
    if (!validExts.includes(ext)) {
      createMessage.error('不支持的文件格式，请上传 Excel、PDF 或图片文件');
      return;
    }
    selectedFile.value = file;
  }

  function clearFile() {
    selectedFile.value = null;
  }

  async function handleSubmit() {
    if (!selectedFile.value || !selectedEnterpriseId.value) return;

    const file = selectedFile.value;
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    const isExcel = EXCEL_EXTS.includes(ext);

    uploading.value = true;
    try {
      const formData = new FormData();
      formData.append('files', file);
      formData.append('enterprise_id', selectedEnterpriseId.value);

      const taskId = isExcel
        ? await uploadExcelAsyncApi(formData)
        : await uploadOcrAsyncApi(formData);
      if (taskId) {
        createMessage.success('上传请求已响应，正在上传处理中');
        // 创建 Object URL（保留给上层可能的后续处理）
        const fileUrl = URL.createObjectURL(file);
        closeModal();
        emit('upload-start', {
          taskId,
          enterprise_id: selectedEnterpriseId.value,
          fileName: file.name,
          fileType: isExcel ? 'excel' : 'ocr',
          fileUrl,
        });
      }
    } catch {
      createMessage.error('上传失败，请重试');
    } finally {
      uploading.value = false;
    }
  }

  onMounted(() => {
    loadEnterpriseOptions();
  });
</script>
