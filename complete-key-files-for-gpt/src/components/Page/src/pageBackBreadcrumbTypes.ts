import type { RouteLocationRaw } from 'vue-router';

/** 带返回入口的面包屑：除最后一项外可带 `to` 表示可点击跳转 */
export interface PageBackBreadcrumbSegment {
  label: string;
  to?: RouteLocationRaw;
}
