<template>
  <div :style="getContainStyle">
    <Loading tip="图片上传中..." :loading="loading" />
    <div ref="toolbarContainer">
      <Toolbar
        :style="getToolbarStyle"
        mode="default"
        :editor="editorRef"
        :defaultConfig="getToolbarConfig"
      />
    </div>
    <Editor
      mode="default"
      :style="{ ...getEditorStyle, height: editorHeight }"
      v-model="valueHtml"
      :defaultConfig="editorConfig"
      @on-created="handleCreated"
      @on-change="handleChange"
      @on-max-length="handleMaxLength"
    />
  </div>
</template>

<script lang="ts" setup>
  import { computed, CSSProperties, onBeforeUnmount, ref, shallowRef, watch } from 'vue';

  import { uploadApi } from '@/api/sys/upload';
  import { Loading } from '@/components/Loading';
  import { ResultEnum } from '@/enums/httpEnum';
  import { useGlobSetting } from '@/hooks/setting';
  import { useMessage } from '@/hooks/web/useMessage';
  import { DomEditor } from '@wangeditor-next/editor';
  import { Editor, Toolbar } from '@wangeditor-next/editor-for-vue';
  import '@wangeditor-next/editor/dist/css/style.css'; // 引入 css

  import { wangEditorProps } from './props';

  defineOptions({ name: 'WangEditor' });
  const emit = defineEmits(['change', 'maxLength']);

  type InsertFn = (
    src: string,
    poster?: string,
    alt?: string,
    href?: string,
  ) => void | Promise<void>;

  const props = defineProps(wangEditorProps);
  const getContainStyle = computed<CSSProperties>(() => ({
    ...{ border: '1px solid #ccc', position: 'relative' },
    ...(props.containStyle as CSSProperties),
  }));
  const getToolbarStyle = computed<CSSProperties>(() => ({
    ...{ borderBottom: '1px solid #ccc' },
    ...(props.toolbarStyle as CSSProperties),
  }));
  const getEditorStyle = computed<CSSProperties>(() => ({
    ...{ overflowY: 'hidden' },
    ...(props.editorStyle as CSSProperties),
  }));
  const getToolbarConfig = computed(() => ({
    ...{ excludeKeys: ['group-video', 'insertTable'] },
    ...props.toolbarConfig,
  }));

  const { createMessage } = useMessage();
  const { uploadUrl = '' } = useGlobSetting();

  const toolbarContainer = ref<HTMLElement | null>(null);
  const toolbarContainerHeight = computed(() => {
    return toolbarContainer.value ? toolbarContainer.value.getBoundingClientRect().height : 0;
  });
  const editorHeight = computed(() => {
    return getEditorStyle.value.height
      ? getEditorStyle.value.height
      : `calc(100%-${toolbarContainerHeight.value}px)`;
  });
  // 编辑器实例，必须用 shallowRef
  const editorRef = shallowRef();
  // 内容 HTML
  const valueHtml = ref('');
  const loading = ref(false);

  const editorConfig = {
    placeholder: '请输入内容...',
    maxLength: props.maxlength,
    MENU_CONF: {
      uploadImage: {
        // 接口服务地址
        server: uploadUrl,
        // 文件的参数名
        fieldName: 'file',
        // 单个文件的最大体积限制，默认为 2M
        maxFileSize: props.maxFileSize,
        // 最多可上传几个文件，默认为 100
        // maxNumberOfFiles: props.maxNumberOfFiles,
        // 选择文件时的类型限制，默认为 ['image/*'] 。如不想限制，则设置为 []
        allowedFileTypes: props.allowedFileTypes,
        // 自定义上传参数，例如传递验证的 token 等。参数会被添加到 formData 中，一起上传到服务端。
        meta: {
          ...props.params,
        },
        // 自定义增加 http  header
        // headers: {
        //   authorization: `Bearer ${getToken()}`,
        //   ...props.headers,
        // },
        // 超时时间，默认为 10 秒
        // timeout: props.timeout * 1000, // 60 秒
        // 自定义上传
        async customUpload(file: File, insertFn: InsertFn) {
          const size = file.size;
          const name = file.name;
          if (!isImageFileType(file)) {
            createMessage.error('上传文件类型有误');
            return;
          }
          if (size > props.maxFileSize) {
            createMessage.error(
              `${name} 文件大小超过限制，最大支持 ${props.maxFileSize / 1024} KB，请重新上传`,
            );
            return;
          }
          if (size < props.minFileSize) {
            createMessage.error(
              `${name} 文件小于最低限制，最小支持 ${props.minFileSize / 1024} KB，请重新上传`,
            );
            return;
          }
          try {
            loading.value = true;
            const res = await uploadApi({ file, ...props.params }, () => {});
            if (res.status == 200 && res.data.code == ResultEnum.SUCCESS) {
              const url = res.data.data;
              insertFn(url, name, url);
            } else {
              createMessage.error(`${name} 上传失败，请重新上传`);
            }
          } catch (error) {
            createMessage.error(`${name} 上传失败，请重新上传`);
          } finally {
            loading.value = false;
          }
        },
      },
    },
  };

  watch(
    () => [props.value, editorRef.value],
    ([newValue, oldValue]) => {
      if (editorRef.value && newValue !== oldValue) {
        valueHtml.value = props.value;
      }
    },
  );

  watch(
    () => [props.disabled, editorRef.value],
    () => {
      if (editorRef.value && props.disabled) {
        editorRef.value.disable();
      }
    },
  );

  function isImageFileType(file: File): boolean {
    return file.type.startsWith('image/');
  }

  // 组件销毁时，也及时销毁编辑器
  onBeforeUnmount(() => {
    const editor = editorRef.value;
    if (editor == null) return;
    editor.destroy();
  });
  const handleCreated = (editor) => {
    editorRef.value = editor; // 记录 editor 实例，重要！
    editorRef.value.setHtml('');
  };

  function handleChange(editor) {
    // 获取html字符串
    const htmlString = editor.getHtml();
    // 全部纯文字文字,去除换行
    const text = editor.getText().replace(/\n|\r/gm, '');
    // wangEditor组件默认值会给一个标签，但是对于 rules 判断是不是必填就会产生判断错误
    if (htmlString !== '<p><br></p>') {
      emit('change', htmlString, text);
    } else {
      emit('change', '', '');
    }
  }

  function handleMaxLength(editor) {
    const htmlString = editor.getHtml();
    const text = editor.getText();
    emit('maxLength', {
      maxlength: props.maxlength,
      htmlString,
      text,
      editor,
    });
  }

  function getToolbarKeys() {
    const editor = editorRef.value;
    const toolbar = DomEditor.getToolbar(editor);
    const curToolbarConfig = toolbar?.getConfig();
    // 当前菜单排序和分组
    const toolbarKeys = curToolbarConfig?.toolbarKeys;
    // 查询编辑器注册的所有菜单 key （可能有的不在工具栏上）
    const allMenuKeys = editor.getAllMenuKeys();
    console.log({ toolbarKeys, allMenuKeys });
  }
</script>
<style lang="scss" scoped>
  .w-e-full-screen-container {
    z-index: 999;
  }
</style>
