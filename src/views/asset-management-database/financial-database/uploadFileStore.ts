/**
 * 上传文件信息共享存储
 * 用于在上传流程中跨组件/路由传递已上传文件的预览信息
 */
import { ref } from 'vue';

/** 已上传文件的 Object URL（用于预览） */
export const uploadedFileUrl = ref<string>('');
/** 已上传文件的类型（'excel' | 'ocr'） */
export const uploadedFileType = ref<string>('');
/** 已上传文件的名称 */
export const uploadedFileName = ref<string>('');

/** 设置上传文件信息 */
export function setUploadFileInfo(fileUrl: string, fileType: string, fileName: string) {
  // 清理旧的 Object URL（避免内存泄漏）
  if (uploadedFileUrl.value && uploadedFileUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(uploadedFileUrl.value);
  }
  uploadedFileUrl.value = fileUrl;
  uploadedFileType.value = fileType;
  uploadedFileName.value = fileName;
}

/** 清除上传文件信息 */
export function clearUploadFileInfo() {
  if (uploadedFileUrl.value && uploadedFileUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(uploadedFileUrl.value);
  }
  uploadedFileUrl.value = '';
  uploadedFileType.value = '';
  uploadedFileName.value = '';
}
