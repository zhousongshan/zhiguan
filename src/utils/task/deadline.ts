import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

export function timeLimitToStrings(tl: unknown, includeTime = false): [string, string] {
  if (!tl || !Array.isArray(tl) || tl.length < 2) return ['', ''];
  const [, b] = tl;
  const toStrDate = (x: unknown) => {
    if (x == null || x === '') return '';
    if (dayjs.isDayjs(x)) return x.format('YYYY-MM-DD');
    if (typeof x === 'string' || typeof x === 'number' || x instanceof Date) {
      const d = dayjs(x);
      return d.isValid() ? d.format('YYYY-MM-DD') : String(x);
    }
    return String(x);
  };
  const toStrDateTime = (x: unknown) => {
    if (x == null || x === '') return '';
    if (dayjs.isDayjs(x)) return x.format('YYYY-MM-DD HH:mm:ss');
    if (typeof x === 'string' || typeof x === 'number' || x instanceof Date) {
      const d = dayjs(x);
      return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : String(x);
    }
    return String(x);
  };
  return ['', includeTime ? toStrDateTime(b) : toStrDate(b)];
}

/** 根据已保存的截止时间推断是否应展示「时分」 */
export function inferDeadlineIncludeTime(endRaw: unknown): boolean {
  if (endRaw == null || endRaw === '') return false;
  if (typeof endRaw === 'string') {
    const s = endRaw.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  }
  const d = dayjs.isDayjs(endRaw) ? endRaw : dayjs(endRaw as string | number | Date);
  if (!d.isValid()) return false;
  return d.hour() !== 0 || d.minute() !== 0 || d.second() !== 0;
}

export function formatSubtaskDeadlineLabel(end: string): string {
  const d = dayjs(end);
  if (!d.isValid()) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(end).trim())) {
    return d.format('YYYY年MM月DD日');
  }
  if (d.hour() === 0 && d.minute() === 0 && d.second() === 0) {
    return d.format('YYYY年MM月DD日');
  }
  return `${d.format('YYYY年MM月DD日')} ${d.format('HH:mm')}`;
}

export function deadlinePickerValue(tl: unknown): Dayjs | undefined {
  if (!tl || !Array.isArray(tl) || tl.length < 2) return undefined;
  const end = tl[1];
  if (end == null || end === '') return undefined;
  const d = dayjs.isDayjs(end) ? end : dayjs(end as string | number | Date);
  return d.isValid() ? d : undefined;
}

export function deadlineTimePickerValue(model: {
  timeLimit?: [unknown, unknown] | null;
  deadlineIncludeTime?: boolean;
}): Dayjs | undefined {
  if (!model.deadlineIncludeTime) return undefined;
  return deadlinePickerValue(model.timeLimit);
}

/** DatePicker：禁止选择今天之前的日期 */
export function disabledLimitDate(current: Dayjs) {
  return current && current < dayjs().startOf('day');
}
