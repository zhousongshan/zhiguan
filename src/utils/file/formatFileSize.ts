/** 将字节数格式化为可读字符串（B / KB / MB） */
export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0B';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
}
