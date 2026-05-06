<template>
  <div :class="[prefixCls, { fullscreen }]">
    <Loading :loading="loading" tip="图片上传中" />
    <Upload
      name="file"
      multiple
      @change="handleChange"
      :action="uploadUrl"
      :showUploadList="false"
      accept=".jpg,.jpeg,.gif,.png,.webp"
      :headers="{
        Authorization: token,
      }"
    >
      <a-button type="primary" v-bind="{ ...getButtonProps }">
        {{ t('component.upload.imgUpload') }}
      </a-button>
    </Upload>
  </div>
</template>
<script lang="ts" setup>
  import { computed, ref, Ref } from 'vue';

  import { Upload } from 'ant-design-vue';
  import { useDesign } from '@/hooks/web/useDesign';
  import { useGlobSetting } from '@/hooks/setting';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useUserStore } from '@/store/modules/user';
  import { Loading } from '@/components/Loading';
  import { useMessage } from '@/hooks/web/useMessage';

  defineOptions({ name: 'TinymceImageUpload' });

  const props = defineProps({
    fullscreen: {
      type: Boolean,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['uploading', 'done', 'error']);

  const loading = ref(false);
  const fileList: Ref<String[]> = ref([]);
  const doneNum = ref(0);

  const { uploadUrl } = useGlobSetting();
  const { t } = useI18n();
  const { prefixCls } = useDesign('tinymce-img-upload');
  const userStore = useUserStore();
  const token = `Bearer ${userStore.getToken || ''}`;
  const { createMessage } = useMessage();

  const getButtonProps = computed(() => {
    const { disabled } = props;
    return {
      disabled,
    };
  });

  function initLoadingStatus() {
    if (doneNum.value === fileList.value.length) {
      fileList.value = [];
      doneNum.value = 0;
      handleSetLoading(false);
    }
  }

  function handleSetLoading(type: boolean) {
    loading.value = type;
  }

  function handleChange(info: Record<string, any>) {
    const file = info.file;
    const status = file?.status;
    const url = file?.response?.url || file?.response?.data?.url || file?.response?.data?.fileUrl || file?.response;
    const name = file?.name as string;
    const fileIndex = fileList.value.indexOf(name);
    if (status === 'uploading') {
      if (fileIndex <= -1) {
        emit('uploading', name);
        fileList.value.push(name);
        handleSetLoading(true);
      }
    } else if (status === 'done') {
      doneNum.value += 1;
      emit('done', name, url);
      initLoadingStatus();
    } else if (status === 'error') {
      createMessage.error('图片上传失败请重新上传');
      doneNum.value += 1;
      emit('error', name);
      initLoadingStatus();
    }
  }
</script>
<style lang="less" scoped>
  @prefix-cls: ~'@{namespace}-tinymce-img-upload';

  .@{prefix-cls} {
    position: absolute;
    z-index: 20;
    top: 4px;
    right: 10px;

    &.fullscreen {
      position: fixed;
      z-index: 10000;
    }
  }
</style>
