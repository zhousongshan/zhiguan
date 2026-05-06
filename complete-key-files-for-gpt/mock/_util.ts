// Interface data format used to return a unified format
import type { MockMethod } from 'vite-plugin-mock';
import { ResultEnum } from '@/enums/httpEnum';

/** 开发/生产 mock 统一延迟（毫秒）。在路由上写 `timeout: MOCK_DEFAULT_DELAY_MS`，或用 `applyMockDelay` 包一层 export。单条路由可自设 `timeout` 覆盖。 */
export const MOCK_DEFAULT_DELAY_MS = 0;

/** 为所有未设置 `timeout` 的 mock 路由补上统一延迟 */
export function applyMockDelay(methods: MockMethod[], delayMs = MOCK_DEFAULT_DELAY_MS): MockMethod[] {
  if (!delayMs) return methods;
  return methods.map((m) => (m.timeout != null ? m : { ...m, timeout: delayMs }));
}

export function resultSuccess<T = Recordable>(data: T, { msg = 'ok' } = {}) {
  return {
    code: ResultEnum.SUCCESS,
    data,
    msg,
    type: 'success',
  };
}

export function resultPageSuccess<T = any>(
  current: number,
  size: number,
  pages: number,
  list: T[],
  { msg = 'ok' } = {},
) {
  const pageData = pagination(current, size, list);

  return {
    ...resultSuccess({
      current: current,
      records: pageData,
      size: size,
      total: list.length,
      pages: pages,
    }),
    msg,
  };
}

export function resultError(
  msg = 'Request failed',
  { code = ResultEnum.ERROR, result = null } = {},
) {
  return {
    code,
    result,
    msg,
    type: 'error',
  };
}

export function pagination<T = any>(pageNo: number, pageSize: number, array: T[]): T[] {
  const offset = (pageNo - 1) * Number(pageSize);
  return offset + Number(pageSize) >= array.length
    ? array.slice(offset, array.length)
    : array.slice(offset, offset + Number(pageSize));
}

export interface requestParams {
  method: string;
  body: any;
  headers?: { authorization?: string };
  query: any;
}

/** 补零 */
function pad2(n: number) {
  return String(n).padStart(2, '0');
}

/** 格式化为本地日期 YYYY-MM-DD */
export function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** 格式化为本地日期时间 YYYY-MM-DD HH:mm:ss */
export function formatLocalDateTime(date: Date): string {
  return `${formatLocalDate(date)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

/** 格式化为本地日期时间 ISO 风格，供 dayjs 等解析 */
export function formatLocalDateTimeISO(date: Date): string {
  return `${formatLocalDate(date)}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

/**
 * @description 本函数用于从request数据中获取token，请根据项目的实际情况修改
 *
 */
export function getRequestToken({ headers }: requestParams): string | undefined {
  return headers?.authorization;
}
