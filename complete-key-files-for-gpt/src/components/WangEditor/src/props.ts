import { StyleValue } from 'vue';

export const wangEditorProps = {
  containStyle: {
    type: Object as PropType<Partial<StyleValue>>,
    default: () => ({}),
  },
  toolbarStyle: {
    type: Object as PropType<Partial<StyleValue>>,
    default: () => ({}),
  },
  editorStyle: {
    type: Object as PropType<Partial<StyleValue>>,
    default: () => ({}),
  },
  toolbarConfig: {
    type: Object,
    default: () => ({}),
  },
  // 默认不限制字数
  maxlength: {
    type: Number,
    required: false,
    default: undefined,
  },
  value: {
    type: String,
    default: '',
  },
  minFileSize: {
    type: Number,
    default: 100 * 1024, // 100KB
  },
  maxFileSize: {
    type: Number,
    default: 10 * 1024 * 1024, // 10M
  },
  // maxNumberOfFiles: {
  //   type: Number,
  //   default: 9,
  // },
  allowedFileTypes: {
    type: Array,
    default: () => ['image/*'],
  },
  params: {
    type: Object,
    default: () => ({}),
  },
  // headers: {
  //   type: Object,
  //   default: () => ({}),
  // },
  // timeout: {
  //   type: Number,
  //   default: 60,
  // },
  disabled: {
    type: Boolean,
    default: false,
  },
};
