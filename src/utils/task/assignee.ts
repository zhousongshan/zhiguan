/** 解析 Mentions 存储的 `@姓名` 串，去重保序 */
export function parseAssignees(s: string | undefined | null): string[] {
  if (s === undefined || s === null) return [];
  const str = String(s).trim();
  if (!str) return [];
  const re = /@([^\s@]+)/g;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(str)) !== null) {
    out.push(m[1]);
  }
  return [...new Set(out)];
}

export function serializeAssignees(names: string[]): string {
  return names.map((n) => `@${n}`).join(' ');
}

/**
 * 将接口/列表回显的 assignedTo 转为表单内 `@姓名` 串，便于 Mentions 与标签展示。
 * 若已含 `@mention` 则先解析再序列化；否则将纯文本按空白拆成多位分派人。
 */
export function normalizeAssignedToForForm(raw: string | undefined | null): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  const fromAt = parseAssignees(str);
  if (fromAt.length > 0) return serializeAssignees(fromAt);
  return serializeAssignees(str.split(/\s+/).filter(Boolean));
}

/**
 * 表单内 `assignedTo` 使用 Mentions 约定存成 `@姓名`；提交给后端时去掉 `@`，空格连接。
 * 若字符串中无 `@mention`（例如接口回显的纯文本），则原样返回 trim 后的值。
 */
export function assignedToPlainForApi(s: string | undefined | null): string {
  const str = String(s ?? '').trim();
  if (!str) return '';
  const names = parseAssignees(str);
  if (names.length > 0) return names.join(' ');
  return str;
}
