import { h } from 'vue';
import { notification, Tooltip, Dropdown, Menu } from 'ant-design-vue';
import { CheckOutlined } from '@ant-design/icons-vue';
import {
  NotificationItem,
  NotificationUrgency,
  NotificationToastStyle,
} from '@/api/notification/model';

const MenuItem = Menu.Item;

/**
 * 计算截止时间距今剩余天数
 */
function getDaysRemaining(deadline: string): number {
  const now = new Date();
  const target = new Date(deadline);
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * 是否为加急 / 特急
 */
function isUrgent(urgency: NotificationUrgency): boolean {
  return urgency === NotificationUrgency.URGENT || urgency === NotificationUrgency.VERY_URGENT;
}

function isSuccessToast(item: NotificationItem): boolean {
  return item.toastStyle === NotificationToastStyle.SUCCESS;
}

/**
 * 获取紧急程度标签文本
 */
function getUrgencyLabel(urgency: NotificationUrgency): string {
  if (urgency === NotificationUrgency.URGENT) return '加急';
  if (urgency === NotificationUrgency.VERY_URGENT) return '特急';
  return '';
}

/**
 * 渲染通知卡片标题 (message 部分)
 */
function renderMessage(item: NotificationItem, onViewDetail: (item: NotificationItem) => void) {
  if (isSuccessToast(item)) {
    return h(
      'span',
      { style: { verticalAlign: 'middle', color: 'rgba(0, 0, 0, 0.85)' } },
      item.title,
    );
  }

  const urgent = isUrgent(item.urgency);
  const label = getUrgencyLabel(item.urgency);

  const children: any[] = [];

  // 加急/特急标签
  if (urgent && label) {
    children.push(
      h(
        'span',
        {
          style: {
            display: 'inline-block',
            padding: '0 6px',
            fontSize: '12px',
            lineHeight: '20px',
            borderRadius: '2px',
            color: '#fff',
            backgroundColor:
              item.urgency === NotificationUrgency.VERY_URGENT ? '#f5222d' : '#fa541c',
            marginRight: '8px',
            verticalAlign: 'middle',
          },
        },
        label,
      ),
    );
  }

  // 标题文本
  if (urgent) {
    // 加急/特急标题可点击，点击查看详情
    children.push(
      h(
        'span',
        {
          style: {
            cursor: 'pointer',
            color: '#1890ff',
            verticalAlign: 'middle',
          },
          onClick: () => onViewDetail(item),
        },
        item.title,
      ),
    );
  } else {
    children.push(h('span', { style: { verticalAlign: 'middle' } }, item.title));
  }

  return h('span', {}, children);
}

/**
 * 渲染通知卡片描述 (description 部分)
 */
function renderDescription(
  item: NotificationItem,
  onViewDetail: (item: NotificationItem) => void,
  onRemindLater: (item: NotificationItem, minutes: number) => void,
) {
  if (isSuccessToast(item)) {
    return h('div', {}, [
      h(
        'div',
        { style: { color: '#666', fontSize: '13px', marginBottom: '4px' } },
        item.categoryText,
      ),
      h('div', { style: { marginTop: '4px', textAlign: 'right' } }, [
        h(
          'span',
          {
            style: {
              cursor: 'pointer',
              color: '#1890ff',
              fontSize: '13px',
            },
            onClick: () => onViewDetail(item),
          },
          '查看详情',
        ),
      ]),
    ]);
  }

  const urgent = isUrgent(item.urgency);
  const lines: any[] = [];

  // 任务分类
  lines.push(
    h(
      'div',
      { style: { color: '#666', fontSize: '13px', marginBottom: '4px' } },
      item.categoryText,
    ),
  );

  // 截止时间行 + 稍后提醒 (仅加急/特急)
  if (urgent && item.deadline) {
    const days = getDaysRemaining(item.deadline);

    // 左侧截止时间节点
    let deadlineNode: any;
    if (days < 3 && days >= 0) {
      // 倒计时：直接展示「剩余X天」，悬停 Tooltip 显示「截止 XX」
      deadlineNode = h(
        Tooltip,
        { title: `截止 ${item.deadline}`, placement: 'bottom' },
        {
          default: () =>
            h(
              'span',
              {
                style: {
                  color: '#f5222d',
                  fontWeight: 'bold',
                  cursor: 'default',
                  fontSize: '13px',
                },
              },
              `剩余${days}天`,
            ),
        },
      );
    } else if (days < 0) {
      deadlineNode = h(
        'span',
        { style: { color: '#f5222d', fontWeight: 'bold', fontSize: '13px' } },
        `已逾期${Math.abs(days)}天`,
      );
    } else {
      deadlineNode = h(
        'span',
        { style: { fontSize: '13px', color: '#999' } },
        `截止 ${item.deadline}`,
      );
    }

    // 右侧「稍后提醒」下拉菜单
    // getPopupContainer 挂载到 body，避免被 notification 容器 overflow 裁剪
    const menuOverlay = h(
      Menu,
      {},
      {
        default: () =>
          [1, 5, 10].map((min) =>
            h(
              MenuItem,
              {
                key: String(min),
                onClick: (e: Event) => {
                  e.stopPropagation();
                  onRemindLater(item, min);
                },
              },
              { default: () => `${min}分钟后提醒` },
            ),
          ),
      },
    );

    const remindDropdown = h(
      Dropdown,
      {
        trigger: ['click'],
        getPopupContainer: () => document.body,
      },
      {
        default: () =>
          h(
            'span',
            {
              style: {
                cursor: 'pointer',
                color: '#1890ff',
                fontSize: '12px',
                flexShrink: 0,
                userSelect: 'none',
              },
            },
            '稍后提醒 ▾',
          ),
        overlay: () => menuOverlay,
      },
    );

    lines.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '4px',
          },
        },
        [deadlineNode, remindDropdown],
      ),
    );
  } else if (urgent) {
    // 加急但无截止日期：单独一行放「稍后提醒」
    const menuOverlay = h(
      Menu,
      {},
      {
        default: () =>
          [1, 5, 10].map((min) =>
            h(
              MenuItem,
              {
                key: String(min),
                onClick: (e: Event) => {
                  e.stopPropagation();
                  onRemindLater(item, min);
                },
              },
              { default: () => `${min}分钟后提醒` },
            ),
          ),
      },
    );
    lines.push(
      h('div', { style: { marginTop: '4px', textAlign: 'right' } }, [
        h(
          Dropdown,
          {
            trigger: ['click'],
            getPopupContainer: () => document.body,
          },
          {
            default: () =>
              h(
                'span',
                {
                  style: {
                    cursor: 'pointer',
                    color: '#1890ff',
                    fontSize: '12px',
                    userSelect: 'none',
                  },
                },
                '稍后提醒 ▾',
              ),
            overlay: () => menuOverlay,
          },
        ),
      ]),
    );
  } else {
    // 普通通知：查看详情按钮
    lines.push(
      h('div', { style: { marginTop: '4px', textAlign: 'right' } }, [
        h(
          'span',
          {
            style: {
              cursor: 'pointer',
              color: '#1890ff',
              fontSize: '13px',
            },
            onClick: () => onViewDetail(item),
          },
          '查看详情',
        ),
      ]),
    );
  }

  return h('div', {}, lines);
}

/**
 * 展示单条 Toast 通知
 */
export function showTaskToast(
  item: NotificationItem,
  options?: {
    onViewDetail?: (item: NotificationItem) => void;
    onRemindLater?: (item: NotificationItem, minutes: number) => void;
  },
) {
  const urgent = isUrgent(item.urgency);
  const success = isSuccessToast(item);
  const onViewDetail = options?.onViewDetail ?? defaultViewDetail;
  const onRemindLater = options?.onRemindLater ?? defaultRemindLater;

  const icon = success
    ? h(
        'span',
        {
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            backgroundColor: '#52c41a',
            color: '#fff',
          },
        },
        h(CheckOutlined, { style: { fontSize: '14px', color: '#fff' } }),
      )
    : urgent
      ? h(
          'span',
          {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: '#fff1f0',
              color: '#f5222d',
              fontSize: '16px',
            },
          },
          '!',
        )
      : h(
          'span',
          {
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: '#e6f7ff',
              color: '#1890ff',
              fontSize: '16px',
            },
          },
          'i',
        );

  notification.open({
    key: item.id,
    message: renderMessage(item, onViewDetail),
    description: renderDescription(item, onViewDetail, onRemindLater),
    icon,
    duration: urgent && !success ? 0 : 5,
    placement: 'topRight',
  });
}

/**
 * 批量展示 Toast 通知（间隔展示避免重叠）
 */
export function showTaskToastBatch(
  items: NotificationItem[],
  options?: {
    onViewDetail?: (item: NotificationItem) => void;
    onRemindLater?: (item: NotificationItem, minutes: number) => void;
  },
) {
  items.forEach((item, index) => {
    setTimeout(() => {
      showTaskToast(item, options);
    }, index * 300);
  });
}

/** 默认查看详情处理 */
function defaultViewDetail(item: NotificationItem) {
  /* TODO: 接入真实的详情页跳转逻辑 */
  console.log('[Toast] 查看详情:', item.id, item.title);
}

/** 默认稍后提醒处理 */
function defaultRemindLater(item: NotificationItem, minutes: number) {
  /* TODO: 接入真实的延迟提醒功能 */
  console.log(`[Toast] 稍后提醒: ${minutes}分钟后提醒`, item.id, item.title);
  notification.close(item.id);
}
