import {
  NotificationItem,
  NotificationUrgency,
  NotificationCategory,
  NotificationToastStyle,
} from './model';

/** Mock 通知数据 */
function createMockNotifications(): NotificationItem[] {
  // 用 ISO 字符串，兼顾"正常显示截止日期"和"<3天倒计时"两个分支
  const now = new Date();
  const in2Days = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const in1Day = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return [
    {
      id: 'notif-done-business-monitor',
      title: '本月经营监测汇总已完成',
      category: NotificationCategory.BUSINESS_MONITOR,
      categoryText: '经营监测',
      urgency: NotificationUrgency.NORMAL,
      toastStyle: NotificationToastStyle.SUCCESS,
      createdAt: now.toISOString(),
      description: '可前往列表查看明细。',
    },
    {
      id: 'notif-done-financial-db',
      title: '提交三叶电机25年年报',
      category: NotificationCategory.ASSET_TASK,
      categoryText: '资管任务',
      urgency: NotificationUrgency.NORMAL,
      toastStyle: NotificationToastStyle.SUCCESS,
      createdAt: now.toISOString(),
      description: '任务已提交成功。',
    },
    {
      id: 'notif-001',
      title: '经营监测数据日报已生成',
      category: NotificationCategory.BUSINESS_MONITOR,
      categoryText: '经营监测',
      urgency: NotificationUrgency.NORMAL,
      createdAt: now.toISOString(),
      description: '2026年3月经营监测日报已自动生成，请查阅。',
    },
    {
      id: 'notif-002',
      title: '经营监测季度汇总报告待审批',
      category: NotificationCategory.BUSINESS_MONITOR,
      categoryText: '经营监测',
      urgency: NotificationUrgency.NORMAL,
      createdAt: now.toISOString(),
      description: '2026年Q1经营监测季度汇总报告已提交，待审批。',
    },
    {
      id: 'notif-003',
      title: '资管任务逾期风险提醒',
      category: NotificationCategory.ASSET_TASK,
      categoryText: '资管任务',
      urgency: NotificationUrgency.URGENT,
      deadline: in7Days,
      createdAt: now.toISOString(),
      description: '您有一项资管任务即将到期，请及时处理。',
    },
        /* 太多了，减少4个 */
    // {
    //   id: 'notif-004',
    //   title: '资产处置审批待办',
    //   category: NotificationCategory.ASSET_TASK,
    //   categoryText: '资管任务',
    //   urgency: NotificationUrgency.VERY_URGENT,
    //   deadline: in2Days,
    //   createdAt: now.toISOString(),
    //   description: '资产处置审批流程需要您的紧急审批，距截止仅剩2天。',
    // },

    // {
    //   id: 'notif-005',
    //   title: '资管数据库更新通知',
    //   category: NotificationCategory.ASSET_TASK,
    //   categoryText: '资管任务',
    //   urgency: NotificationUrgency.NORMAL,
    //   createdAt: now.toISOString(),
    //   description: '资管数据库已完成本期更新。',
    // },
    // {
    //   id: 'notif-006',
    //   title: '风险预警处置',
    //   category: NotificationCategory.ASSET_TASK,
    //   categoryText: '资管任务',
    //   urgency: NotificationUrgency.VERY_URGENT,
    //   deadline: in1Day,
    //   createdAt: now.toISOString(),
    //   description: '有一项高风险资产需要立即处置，距截止仅剩1天。',
    // },
    // {
    //   id: 'notif-007',
    //   title: '企业档案补录任务分配',
    //   category: NotificationCategory.ASSET_TASK,
    //   categoryText: '资管任务',
    //   urgency: NotificationUrgency.URGENT,
    //   createdAt: now.toISOString(),
    //   description: '您有一批企业档案补录任务已分配，请尽快处理。',
    // },
  ];
}

let mockData: NotificationItem[] | null = null;

function getMockData(): NotificationItem[] {
  if (!mockData) {
    mockData = createMockNotifications();
  }
  return mockData;
}

/**
 * 模拟获取通知列表
 * 后续替换为真实请求: defHttp.get({ url: Api.List })
 */
export function getNotificationList(): Promise<NotificationItem[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getMockData());
    }, 200);
  });
}

/**
 * 模拟标记通知已读
 * 后续替换为真实请求: defHttp.put({ url: Api.MarkRead, params: { id } })
 */
export function markNotificationRead(id: string): Promise<boolean> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const list = getMockData();
      const item = list.find((n) => n.id === id);
      if (item) item.read = true;
      resolve(true);
    }, 100);
  });
}
