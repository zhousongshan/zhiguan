/**
 * 资产管理任务API接口
 */
import { defHttp } from '@/utils/http/axios';

import type {
  GetTaskStatusCountResult,
  GetTaskListParams,
  GetTaskListResult,
  GetTaskDetailParams,
  GetTaskDetailResult,
  GetFavoriteCompanyListResult,
  GetFavoriteCompanyListParams,
  GetWorkListParams,
  GetWorkListResult,
  GetWorkStatusCountResult,
  GetTodayEventsParams,
  GetTodayEventsResult,
  CreateTaskParams,
  CreateTaskResult,
  UpdateTaskParams,
  UpdateTaskResult,
  DeleteSubtaskParams,
  DeleteSubtaskResult,
  CreateSubtaskParams,
  CreateSubtaskResult,
  UpdateSubtaskParams,
  UpdateSubtaskResult,
  UploadTaskAttachmentParams,
  UploadTaskAttachmentResult,
  DeleteTaskAttachmentParams,
  DeleteTaskAttachmentResult,
} from './model';

enum Api {
  GetTaskStatusCount = '/basic-api/asset-management-tasks/getTaskStatusCount',
  GetTaskList = '/basic-api/asset-management-tasks/getTaskList',
  CreateTask = '/basic-api/asset-management-tasks/createTask',
  UpdateTask = '/basic-api/asset-management-tasks/updateTask',
  GetTaskDetail = '/basic-api/asset-management-tasks/getTaskDetail',
  CreateSubtask = '/basic-api/asset-management-tasks/createSubtask',
  DeleteSubtask = '/basic-api/asset-management-tasks/deleteSubtask',
  UpdateSubtask = '/basic-api/asset-management-tasks/updateSubtask',
  UploadTaskAttachment = '/basic-api/asset-management-tasks/uploadTaskAttachment',
  DeleteTaskAttachment = '/basic-api/asset-management-tasks/deleteTaskAttachment',
  GetTodayEvents = '/basic-api/asset-management-tasks/getTodayEvents',
  GetFavoriteCompanyList = '/basic-api/asset-management-tasks/getFavoriteCompanyList',
  GetWorkStatusCount = '/basic-api/asset-management-tasks/getWorkStatusCount',
  GetWorkList = '/basic-api/asset-management-tasks/getWorkList',
}

/**
 * @description: 获取任务状态统计
 */
export const getTaskStatusCountApi = () => {
  return defHttp.get<GetTaskStatusCountResult>({ url: Api.GetTaskStatusCount });
};

/**
 * @description: 获取任务列表
 */
export const getTaskListApi = (params: GetTaskListParams) => {
  return defHttp.get<GetTaskListResult>({ url: Api.GetTaskList, params });
};

/**
 * @description: 创建任务
 */
export const createTaskApi = (params: CreateTaskParams) => {
  return defHttp.post<CreateTaskResult>({ url: Api.CreateTask, params });
};

/**
 * @description: 编辑任务
 */
export const updateTaskApi = (params: UpdateTaskParams) => {
  return defHttp.put<UpdateTaskResult>({ url: Api.UpdateTask, params });
};

/**
 * @description: 获取任务详情
 */
export const getTaskDetailApi = (params: GetTaskDetailParams) => {
  return defHttp.get<GetTaskDetailResult>({ url: Api.GetTaskDetail, params });
};

/**
 * @description: 创建子任务
 */
export const createSubtaskApi = (params: CreateSubtaskParams) => {
  return defHttp.post<CreateSubtaskResult>({ url: Api.CreateSubtask, params });
};

/**
 * @description: 删除子任务
 */
export const deleteSubtaskApi = (params: DeleteSubtaskParams) => {
  return defHttp.delete<DeleteSubtaskResult>({ url: Api.DeleteSubtask, params });
};

/**
 * @description: 更新子任务
 */
export const updateSubtaskApi = (params: UpdateSubtaskParams) => {
  return defHttp.put<UpdateSubtaskResult>({ url: Api.UpdateSubtask, params });
};

/**
 * @description: 上传任务附件
 */
export const uploadTaskAttachmentApi = (params: UploadTaskAttachmentParams) => {
  const formData = new FormData();
  formData.append('file', params.file);
  if (params.filename) {
    formData.append('filename', params.filename);
  }
  return defHttp.post<UploadTaskAttachmentResult>({
    url: Api.UploadTaskAttachment,
    data: formData,
    params: {
      taskId: params.taskId,
    },
  });
};

/**
 * @description: 删除任务附件
 */
export const deleteTaskAttachmentApi = (params: DeleteTaskAttachmentParams) => {
  return defHttp.delete<DeleteTaskAttachmentResult>({ url: Api.DeleteTaskAttachment, params });
};

/**
 * @description: 获取今日事项列表
 */
export const getTodayEventsApi = (params: GetTodayEventsParams) => {
  return defHttp.get<GetTodayEventsResult>({ url: Api.GetTodayEvents, params });
};

/**
 * @description: 获取收藏的公司列表
 */
export const getFavoriteCompanyListApi = (params?: GetFavoriteCompanyListParams) => {
  return defHttp.get<GetFavoriteCompanyListResult>({ url: Api.GetFavoriteCompanyList, params });
};

/**
 * @description: 获取工作状态统计
 */
export const getWorkStatusCountApi = () => {
  return defHttp.get<GetWorkStatusCountResult>({ url: Api.GetWorkStatusCount });
};

/**
 * @description: 获取工作列表
 */
export const getWorkListApi = (params: GetWorkListParams) => {
  return defHttp.get<GetWorkListResult>({ url: Api.GetWorkList, params });
};
