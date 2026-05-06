import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

/**
 * 截止日期 + 可选时分：与 BasicForm 中 timeLimit[0]/timeLimit[1]、deadlineIncludeTime 联动。
 * 主任务与子任务草稿共用同一套逻辑。
 */

type DeadlineModel = {
  timeLimit?: [unknown, unknown] | null;
  deadlineIncludeTime?: boolean;
};

/**
 * 用户选择「日期」时：清空则重置 timeLimit；否则按是否含时分合并到 timeLimit[1]
 */
export function onDeadlineChange(model: DeadlineModel, v: Dayjs | string | null | undefined) {
  const normalized =
    v == null || v === ''
      ? undefined
      : dayjs.isDayjs(v)
        ? v
        : dayjs(v).isValid()
          ? dayjs(v)
          : undefined;
  if (!normalized) {
    model.deadlineIncludeTime = false;
    if (!model.timeLimit || !Array.isArray(model.timeLimit)) {
      model.timeLimit = [null, undefined];
    } else {
      model.timeLimit[0] = null;
      model.timeLimit[1] = undefined;
    }
    return;
  }

  const include = !!model.deadlineIncludeTime;
  let next = normalized;
  if (include) {
    const prev = model.timeLimit?.[1];
    const prevD =
      prev != null && prev !== ''
        ? dayjs.isDayjs(prev)
          ? prev
          : dayjs(prev as string | number | Date)
        : null;
    if (prevD?.isValid()) {
      next = normalized
        .hour(prevD.hour())
        .minute(prevD.minute())
        .second(prevD.second())
        .millisecond(0);
    } else {
      next = normalized.startOf('day');
    }
  } else {
    next = normalized.startOf('day');
  }

  if (!model.timeLimit || !Array.isArray(model.timeLimit)) {
    model.timeLimit = [null, next];
  } else {
    model.timeLimit[0] = null;
    model.timeLimit[1] = next;
  }
}

/**
 * 用户选择「时分」：无日期则忽略；清空时分则回到当日 0 点并关闭 deadlineIncludeTime
 */
export function onDeadlineTimeChange(model: DeadlineModel, v: Dayjs | string | null | undefined) {
  if (!model.timeLimit || !Array.isArray(model.timeLimit)) {
    model.timeLimit = [null, null];
  }
  const base = model.timeLimit[1];
  const dateBase =
    base != null && base !== ''
      ? dayjs.isDayjs(base)
        ? base
        : dayjs(base as string | number | Date)
      : null;

  if (v == null || v === undefined || v === '') {
    model.deadlineIncludeTime = false;
    if (dateBase?.isValid()) {
      model.timeLimit[1] = dateBase.startOf('day');
    }
    return;
  }

  if (!dateBase?.isValid()) {
    return;
  }

  const t = dayjs.isDayjs(v) ? v : dayjs(v);
  if (!t.isValid()) {
    return;
  }

  model.deadlineIncludeTime = true;
  model.timeLimit[1] = dateBase.hour(t.hour()).minute(t.minute()).second(0).millisecond(0);
}

/**
 * 供组件解构使用，与项目内其它 useXxx 命名一致
 */
export function useTaskModalDeadline() {
  return { onDeadlineChange, onDeadlineTimeChange };
}
