import type { AxiosResponse } from 'axios';
import { defHttp } from '@/utils/http/axios';

/** OpenAPI: POST /asset/qiniu/upload（经网关为 /api/asset/qiniu/upload） */
export const QINIU_UPLOAD_URL = '/api/asset/qiniu/upload';

/** 与后端实际返回一致：成功时 `data` 为文件 URL 字符串 */
export interface QiniuUploadResultEnvelope {
  code?: number;
  errorCode?: string;
  success?: boolean;
  msg?: string;
  data?: string;
  requestId?: string;
}

/**
 * 从上传接口响应体解析文件 URL。
 * - 兼容文档中的纯字符串 200；
 * - 兼容实际接口：`{ code, success, data: "https://..." }`。
 */
export function parseQiniuUploadUrlFromResponse(body: unknown): string {
  if (typeof body === 'string' && body.trim() !== '') {
    return body.trim();
  }
  if (body !== null && typeof body === 'object' && 'data' in body) {
    const d = (body as QiniuUploadResultEnvelope).data;
    if (typeof d === 'string' && d.trim() !== '') {
      return d.trim();
    }
  }
  throw new Error('上传失败：未返回文件地址');
}

/**
 * 七牛云上传：multipart 字段名 `file`。
 */
export async function uploadQiniuFile(file: File): Promise<string> {
  const res = (await defHttp.uploadFile(
    { url: QINIU_UPLOAD_URL },
    { file, name: 'file' },
  )) as AxiosResponse<unknown>;
  return parseQiniuUploadUrlFromResponse(res.data);
}

/**
 * 供 `ImageUpload` 的 `api` 使用（与 `info.onSuccess!(res.data)` 约定一致）。
 */
export async function qiniuUploadApiForImageUpload(params: {
  file: File;
  [key: string]: unknown;
}): Promise<{ data: { url: string } }> {
  const url = await uploadQiniuFile(params.file);
  return { data: { url } };
}
