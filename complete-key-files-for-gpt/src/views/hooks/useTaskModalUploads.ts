import type { UploadChangeParam } from 'ant-design-vue';
import dayjs from 'dayjs';
import type { Ref } from 'vue';

import type { Attachment, Task } from '@/api/asset-management-tasks/model';
import { BasicDirectlyUpload } from '@/components/Basic';

import type { SubtaskDraft } from './useTaskModalSubtasks';

function pickFileFromUploadInfo(info: UploadChangeParam): File {
  const f = info.file as unknown as File & { originFileObj?: File };
  return f?.originFileObj ?? f;
}

/**
 * BasicDirectlyUpload 仅作文件选择：beforeUpload 返回 false，在 change 里写入附件列表
 */
export function useTaskModalUploads(options: {
  task: Ref<Task>;
  subtaskDraft: SubtaskDraft;
  BasicDirectlyUploadRef: Ref<InstanceType<typeof BasicDirectlyUpload> | undefined>;
  SubtaskBasicDirectlyUploadRef: Ref<InstanceType<typeof BasicDirectlyUpload> | undefined>;
}) {
  const { task, subtaskDraft, BasicDirectlyUploadRef, SubtaskBasicDirectlyUploadRef } = options;

  function handleBeforeUpload() {
    return false;
  }

  function handleAddFromResource() {
    BasicDirectlyUploadRef.value?.upload();
  }

  function handleUploadChange(info: UploadChangeParam) {
    const file = pickFileFromUploadInfo(info);
    const attachment: Attachment = {
      name: file.name,
      file: file,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      uploader: 'admin',
    };
    task.value.attachments.push(attachment);
  }

  function handleSubtaskAddFromResource() {
    SubtaskBasicDirectlyUploadRef.value?.upload();
  }

  function handleSubtaskUploadChange(info: UploadChangeParam) {
    const file = pickFileFromUploadInfo(info);
    const attachment: Attachment = {
      name: file.name,
      file: file,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      uploader: 'admin',
    };
    subtaskDraft.attachments.push(attachment);
  }

  return {
    handleBeforeUpload,
    handleAddFromResource,
    handleUploadChange,
    handleSubtaskAddFromResource,
    handleSubtaskUploadChange,
  };
}
