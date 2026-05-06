<template>
  <Upload
    ref="upload"
    name="file"
    :action="uploadUrl"
    :showUploadList="false"
    :headers="{
      Authorization: token,
    }"
    v-bind="$attrs"
    @change="handleChange"
  >
    <slot />
  </Upload>
</template>

<script setup lang="ts">
  import { Upload } from 'ant-design-vue';
  import type { UploadChangeParam } from 'ant-design-vue';
  import { ref, computed } from 'vue';

  import { useGlobSetting } from '@/hooks/setting';
  import { useUserStore } from '@/store/modules/user';

  const emits = defineEmits(['change']);

  const userStore = useUserStore();
  const { uploadUrl = '' } = useGlobSetting();

  const upload = ref<InstanceType<typeof Upload> | null>(null);
  const token = computed(() => {
    return `Bearer ${userStore.getToken || ''}`;
  });

  function handleUpload() {
    upload.value?.$el.querySelector('input[type="file"]').click();
  }

  function handleChange(info: UploadChangeParam) {
    emits('change', info);
  }

  defineExpose({
    upload: handleUpload,
  });
</script>
