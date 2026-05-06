/**
 * 历史经营页 — 路由月份工具（YYYYMM → 详情路由 period YYYY-MM）
 */
export function monthToRoutePeriod(month: string): string {
  const s = String(month).trim();
  if (s.length !== 6) return s;
  return `${s.slice(0, 4)}-${s.slice(4, 6)}`;
}
