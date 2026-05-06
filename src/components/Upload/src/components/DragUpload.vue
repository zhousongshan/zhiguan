<template>
  <div>
    <UploadDragger
      v-bind="{ ...props, ...$attrs }"
      :custom-request="beforeUpload"
      :file-list="fileList"
      @change="handleChange"
    >
      <p class="ant-upload-drag-icon">
        <inbox-outlined></inbox-outlined>
      </p>
      <p class="ant-upload-text">{{ uploadText }}</p>
      <p class="ant-upload-hint">{{ uploadHint }}</p>
    </UploadDragger>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, watch } from 'vue';
  import { UploadDragger } from 'ant-design-vue';
  import type { UploadFile, UploadProps } from 'ant-design-vue';
  import { InboxOutlined } from '@ant-design/icons-vue';

  import { useI18n } from '@/hooks/web/useI18n';
  import { useMessage } from '@/hooks/web/useMessage';
  import { isArray } from '@/utils/is';

  import { dragUploadProps } from '../props';

  defineOptions({ name: 'DragUpload' });

  const emit = defineEmits(['change', 'update:value']);
  const props = defineProps(dragUploadProps);

  const { t } = useI18n();
  const { createMessage } = useMessage();

  const fileList = ref<UploadProps['fileList']>([]);

  const uploadText = computed(() => {
    return props.uploadText || t('component.upload.dragUploadText');
  });
  const uploadHint = computed(() => {
    return props.uploadHint;
  });

  watch(
    () => props.value,
    (v) => {
      if (v) {
        if (isArray(v)) {
          fileList.value = v as UploadProps['fileList'];
          emit('change', fileList.value);
        }
      } else {
        fileList.value = [];
      }
    },
    { immediate: true, deep: true },
  );

  function beforeUpload() {
    return false;
  }

  function handleChange(info: Record<string, any>) {
    const { maxSize } = props;
    const file = info.file;
    const isLt = file.size / 1024 / 1024 > maxSize;
    if (isLt) {
      createMessage.error(t('component.upload.maxSizeMultiple', [maxSize]));
    } else {
      fileList.value = info.fileList.map((item: UploadFile) => {
        return {
          ...item,
          status: 'done',
        };
      });
    }

    emit('change', fileList.value);
    emit('update:value', fileList.value);
  }
</script>
