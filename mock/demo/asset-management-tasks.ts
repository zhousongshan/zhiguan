import { MockMethod } from 'vite-plugin-mock';

import {
  TaskStatus,
  Task,
  TaskCategory,
  CompanyStatus,
  FavoriteCompany,
  WorkStatus,
  WorkItem,
  WorkPriority,
  TodayEvent,
  ImportanceLevel,
  IsSupervised,
  type Attachment,
  type Subtask,
} from '../../src/api/asset-management-tasks/model';

import { resultSuccess, resultError, formatLocalDate, formatLocalDateTimeISO } from '../_util';

/** 新建主任务时带入的子任务草稿、或历史数据可能没有 id，补齐后 delete/updateSubtask 才能命中 */
function ensureSubtasksHaveIds(subtasks: Subtask[]): Subtask[] {
  if (!subtasks?.length) return subtasks;
  let maxId = Math.max(0, ...subtasks.map((st) => (typeof st.id === 'number' && st.id > 0 ? st.id : 0)));
  return subtasks.map((st) => {
    if (typeof st.id === 'number' && st.id > 0) return st;
    maxId += 1;
    return { ...st, id: maxId };
  });
}

// 任务数据存储（模块级别，可以被修改）
let taskDataStore: Task[] = [
  {
    id: 1,
    name: '物业、土地台账统计',
    details: '定期更新物业、土地台账信息, 按月跟进汇总租金指标完成情况, 为公司经营决策提供数据支撑。',
    createBy: '洪健辉',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '洪健辉',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.VERY_URGENT,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '',
  },
  {
    id: 3,
    name: '投资企业评级',
    details: '根据《投后企业管控手册》项目季度监控及分级处理机制, 项目季度卡, 现依据管控手册指引, 对各公司提取11项财务指标进行评分, 同时根据具体经营等情况进行附加分的调整, 得出各公司的对应评级。',
    createBy: '李昂',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '李昂',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.RATING,
    remark: '',
  },
  {
    id: 11,
    name: '年度合并财务报表上传',
    details:
      '按国资监管及集团财务管理要求, 组织各下属企业完成上年度合并口径财务报表编制, 并在规定期限内通过系统上传经审计的财务报表及相关附注说明。',
    createBy: '李昂',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '李昂',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.FINANCIAL_REPORT_UPLOAD,
    remark: '',
  },
  {
    id: 4,
    name: '应实缴未实缴企业统计',
    details: '《中华人民共和国公司法》(2024年7月1日起施行)明确有限责任公司自公司成立之日起五年内缴足注册资本。根据要求统计集团体系内企业实缴情况, 并督促其依法依规施行。',
    createBy: '刘尧古月',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '刘尧古月',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '',
  },

  {
    id: 2,
    name: '物业运行监测系统数据',
    details: '区国资局为全面、动态、准确的了解国企物业运行现状, 要求定期更新区属国企物业运行监测系统数据。',
    createBy: '洪健辉',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '洪健辉',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '',
  },



  {
    id: 5,
    name: '上一年年度档案整理归档',
    details: '按档案分类规则完成年度资料整理、编号、归档移交。',
    createBy: '柯小培',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '柯小培',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '确保档案的完整性 系统地保存各项工作活动中形成的各种门类、载体的档案材料。',
  },
  {
    id: 6,
    name: '参股企业董事会汇报事项',
    details: '《广州开发区国有企业参股管理办法》要求, 需汇报参股企业整体情况、投资状况、退出安排等内容, 形成《参股企业情况报告》。',
    createBy: '刘尧古月',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '刘尧古月',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '《广州开发区国有企业参股管理暂行办法》要求',
  },
  {
    id: 7,
    name: '混合所有制企业经营情况汇报',
    details: '向党委专题汇报混合所有制企业经营情况',
    createBy: '张雅',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '张雅',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '',
  },
  {
    id: 8,
    name: '工商年检(部门化管理企业)',
    details: '通过国家企业信用信息公示系统在线填报年检信息, 生成并公示的《企业年度报告》, 保证信息真实准确。',
    createBy: '黄丹纯',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '黄丹纯',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '关乎企业信用与合规性',
  },
  {
    id: 9,
    name: '下属单位的年度目标责任书',
    details: '组织集团公司下属全资、控股企业填报《20XX年度目标责任书》, 现呈请集团公司二级企业经营业绩考核与薪酬管理领导小组审定和签署。',
    createBy: '陈晓安',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '陈晓安',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '',
  },
  {
    id: 10,
    name: '部门半年度/年度工作总结',
    details: '提交半年度/年度工作总结',
    createBy: '张雅',
    createTime: formatLocalDateTimeISO(new Date(2025, 11, 4)),
    assignedTo: '张雅',
    timeLimit: ['2025-12-04', '2026-06-04'],
    progress: 50,
    status: TaskStatus.WARNING,
    importanceLevel: ImportanceLevel.NORMAL,
    isSupervised: IsSupervised.NO,
    subtasks: [],
    attachments: [],
    taskCategory: TaskCategory.ENTERPRISE_ARCHIVE,
    remark: '',
  },
];
// 创建不同状态的工作数据
const allWorks: WorkItem[] = [
  {
    id: 1,
    title: '物业、土地合账统计',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PENDING,
  },
  {
    id: 2,
    title: '物业运行监测系统数据',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PENDING,
  },
  {
    id: 3,
    title: '投资企业评级',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PENDING,
  },
  {
    id: 4,
    title: '应收账款子企业应收账款统计',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PENDING,
  },
  {
    id: 5,
    title: '上一年年度档案整理归档',
    priority: WorkPriority.NORMAL,
    status: WorkStatus.PENDING,
  },
  {
    id: 6,
    title: '参股企业董事会汇报事项',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PENDING,
  },
  {
    id: 7,
    title: '混合所有制企业经营情况汇报',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PENDING,
  },
  {
    id: 8,
    title: '上市资产评估(部门化改革方案)',
    priority: WorkPriority.EMERGENCY,
    status: WorkStatus.PENDING,
  },
  {
    id: 9,
    title: '下属单位年度工作总结',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PROCESSING,
  },
  {
    id: 10,
    title: '部门半年度/年度工作总结',
    priority: WorkPriority.NORMAL,
    status: WorkStatus.PROCESSING,
  },
  {
    id: 11,
    title: '集团公司注销或解散股东持股比例调项审批',
    priority: WorkPriority.EMERGENCY,
    status: WorkStatus.PROCESSING,
  },
  {
    id: 12,
    title: '股权管理评价审计及评估专项工作',
    priority: WorkPriority.URGENT,
    status: WorkStatus.PROCESSING,
  },
  {
    id: 13,
    title: '专项检查',
    priority: WorkPriority.URGENT,
    status: WorkStatus.COMPLETED,
  },
  {
    id: 14,
    title: '年度财务预算编制与审批',
    priority: WorkPriority.URGENT,
    status: WorkStatus.COMPLETED,
  },
  {
    id: 15,
    title: '产权登记档及报告',
    priority: WorkPriority.EMERGENCY,
    status: WorkStatus.COPIED,
  },
  {
    id: 16,
    title: '股权处置',
    priority: WorkPriority.URGENT,
    status: WorkStatus.WARNING,
  },
];

export default [
  // 资管任务首页-任务状态统计
  {
    url: '/basic-api/asset-management-tasks/getTaskStatusCount',
    timeout: 1000,
    method: 'get',
    response: () => {
      // 根据taskDataStore计算统计结果
      const statusCount = {
        [TaskStatus.PROCESSING]: 0,
        [TaskStatus.COMPLETED]: 0,
        [TaskStatus.WARNING]: 0,
        [TaskStatus.EXPIRED]: 0,
      };
      taskDataStore.forEach((task) => {
        if (task.status && statusCount.hasOwnProperty(task.status)) {
          statusCount[task.status]++;
        }
      });
      return resultSuccess(statusCount);
    },
  },
  // 资管任务首页-任务列表
  {
    url: '/basic-api/asset-management-tasks/getTaskList',
    timeout: 1000,
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 10, status } = query;

      // 根据状态筛选
      let filteredTasks = taskDataStore;
      if (status) {
        filteredTasks = taskDataStore.filter((task) => task.status === status);
      }

      // 分页处理
      const start = (Number(page) - 1) * Number(size);
      const end = start + Number(size);
      const rawItems = filteredTasks.slice(start, end);

      // 根据子任务完成状态计算进度：无子任务则100%，有子任务则按完成数量/总数
      const items = rawItems.map((task) => {
        const subtasks = task.subtasks ?? [];
        const progress =
          subtasks.length === 0
            ? 100
            : Math.round(
                (subtasks.filter((st) => st.status === TaskStatus.COMPLETED).length /
                  subtasks.length) *
                  100,
              );
        return { ...task, progress };
      });

      return resultSuccess({
        items,
        total: filteredTasks.length,
      });
    },
  },
  // 资管任务首页-新建任务
  {
    url: '/basic-api/asset-management-tasks/createTask',
    timeout: 1000,
    method: 'post',
    response: ({ body }) => {
      // 生成新的任务ID（取当前最大ID + 1）
      const maxId =
        taskDataStore.length > 0 ? Math.max(...taskDataStore.map((task) => task.id || 0)) : 0;
      const newId = maxId + 1;

      // 创建新任务（子任务草稿常不带 id，必须在此分配，否则详情页无法删改）
      const newTask: Task = {
        id: newId,
        name: body.name,
        details: body.details,
        createBy: body.createBy || '当前用户',
        createTime: formatLocalDateTimeISO(new Date()),
        assignedTo: body.assignedTo,
        timeLimit: body.timeLimit,
        importanceLevel: body.importanceLevel,
        isSupervised: body.isSupervised,
        subtasks: ensureSubtasksHaveIds((body.subtasks || []) as Subtask[]),
        attachments: body.attachments || [],
        progress: body.progress || 0,
        status: body.status || TaskStatus.PROCESSING,
        remark: body.remark ?? '',
        // 缺省表示客户端未传业务类型（兼容旧请求），与 create 页选模板后应显式传入 taskCategory
        taskCategory: body.taskCategory ?? TaskCategory.ENTERPRISE_ARCHIVE,
      };

      // 将新任务添加到数据存储中
      taskDataStore.unshift(newTask);

      return resultSuccess({
        id: newId,
      });
    },
  },
  // 资管任务首页-编辑任务
  {
    url: '/basic-api/asset-management-tasks/updateTask',
    timeout: 1000,
    method: 'put',
    response: ({ body }) => {
      const task = taskDataStore.find((t) => t.id === body.taskId);
      if (!task) {
        return resultError('任务不存在');
      }
      if (body.name !== undefined) task.name = body.name;
      if (body.details !== undefined) task.details = body.details;
      if (body.assignedTo !== undefined) task.assignedTo = body.assignedTo;
      if (body.timeLimit !== undefined) task.timeLimit = body.timeLimit;
      if (body.importanceLevel !== undefined) task.importanceLevel = body.importanceLevel;
      if (body.isSupervised !== undefined) task.isSupervised = body.isSupervised;
      if (body.remark !== undefined) task.remark = body.remark;
      if (body.taskCategory !== undefined) task.taskCategory = body.taskCategory;
      if (body.ratingDetail !== undefined) {
        task.ratingDetail = { ...task.ratingDetail, ...body.ratingDetail };
      }
      return resultSuccess({ success: true });
    },
  },
  // 资管任务首页-任务详情
  {
    url: '/basic-api/asset-management-tasks/getTaskDetail',
    timeout: 1000,
    method: 'get',
    response: ({ query }) => {
      const { id } = query;

      // 从数据存储中查找对应的任务
      const task = taskDataStore.find((t) => t.id === Number(id));

      if (!task) {
        return resultError('任务不存在');
      }

      if (task.subtasks?.length) {
        task.subtasks = ensureSubtasksHaveIds(task.subtasks);
      }

      // 根据子任务完成状态动态计算进度：无子任务则100%，有子任务则按完成数量/总数
      const subtasks = task.subtasks ?? [];
      const progress =
        subtasks.length === 0
          ? 100
          : Math.round(
              (subtasks.filter((st) => st.status === TaskStatus.COMPLETED).length /
                subtasks.length) *
                100,
            );

      return resultSuccess({ ...task, progress });
    },
  },
  // 资管任务首页-新建子任务
  {
    url: '/basic-api/asset-management-tasks/createSubtask',
    timeout: 1000,
    method: 'post',
    response: ({ body }) => {
      const { taskId, ...subtaskData } = body;

      if (!taskId) {
        return resultError('参数错误：缺少 taskId');
      }

      // 从数据存储中查找对应的任务
      const task = taskDataStore.find((t) => t.id === Number(taskId));

      if (!task) {
        return resultError('任务不存在');
      }

      // 确保子任务列表存在
      if (!task.subtasks) {
        task.subtasks = [];
      }

      // 生成新的子任务ID（取当前最大ID + 1）
      const maxSubtaskId =
        task.subtasks.length > 0 ? Math.max(...task.subtasks.map((st) => st.id || 0)) : 0;
      const newSubtaskId = maxSubtaskId + 1;

      // 创建新子任务
      const newSubtask = {
        id: newSubtaskId,
        name: subtaskData.name,
        details: subtaskData.details,
        weight: subtaskData.weight,
        assignedTo: subtaskData.assignedTo,
        importanceLevel: subtaskData.importanceLevel,
        isSupervised: subtaskData.isSupervised,
        timeLimit: subtaskData.timeLimit,
        status: TaskStatus.PROCESSING, // 默认状态为进行中
        attachments: (subtaskData as { attachments?: Attachment[] }).attachments ?? [],
      };

      // 将新子任务添加到任务中
      task.subtasks.push(newSubtask);

      return resultSuccess({
        id: newSubtaskId,
      });
    },
  },
  // 资管任务首页-删除子任务
  {
    url: '/basic-api/asset-management-tasks/deleteSubtask',
    timeout: 1000,
    method: 'delete',
    response: ({ body }) => {
      const { taskId, subtaskId } = body;

      if (!taskId || !subtaskId) {
        return resultError('参数错误：缺少 taskId 或 subtaskId');
      }

      // 从数据存储中查找对应的任务
      const task = taskDataStore.find((t) => t.id === Number(taskId));

      if (!task) {
        return resultError('任务不存在');
      }

      // 检查子任务是否存在
      if (!task.subtasks || task.subtasks.length === 0) {
        return resultError('子任务列表为空');
      }

      const subtaskIndex = task.subtasks.findIndex((st) => st.id === Number(subtaskId));

      if (subtaskIndex === -1) {
        return resultError('子任务不存在');
      }

      // 删除子任务
      task.subtasks.splice(subtaskIndex, 1);

      return resultSuccess({
        success: true,
      });
    },
  },
  // 资管任务首页-更新子任务
  {
    url: '/basic-api/asset-management-tasks/updateSubtask',
    timeout: 1000,
    method: 'put',
    response: ({ body }) => {
      const { taskId, subtaskId, ...updateFields } = body;

      if (!taskId || !subtaskId) {
        return resultError('参数错误：缺少 taskId 或 subtaskId');
      }

      // 从数据存储中查找对应的任务
      const task = taskDataStore.find((t) => t.id === Number(taskId));

      if (!task) {
        return resultError('任务不存在');
      }

      // 检查子任务是否存在
      if (!task.subtasks || task.subtasks.length === 0) {
        return resultError('子任务列表为空');
      }

      const subtask = task.subtasks.find((st) => st.id === Number(subtaskId));

      if (!subtask) {
        return resultError('子任务不存在');
      }

      // 更新子任务字段（只更新传入的字段）
      if (updateFields.name !== undefined) {
        subtask.name = updateFields.name;
      }
      if (updateFields.details !== undefined) {
        subtask.details = updateFields.details;
      }
      if (updateFields.weight !== undefined) {
        subtask.weight = updateFields.weight;
      }
      if (updateFields.assignedTo !== undefined) {
        subtask.assignedTo = updateFields.assignedTo;
      }
      if (updateFields.importanceLevel !== undefined) {
        subtask.importanceLevel = updateFields.importanceLevel;
      }
      if (updateFields.isSupervised !== undefined) {
        subtask.isSupervised = updateFields.isSupervised;
      }
      if (updateFields.timeLimit !== undefined) {
        subtask.timeLimit = updateFields.timeLimit;
      }
      if (updateFields.status !== undefined) {
        subtask.status = updateFields.status;
      }

      // 根据子任务完成状态同步父任务状态：全部完成则父任务完成，否则为进行中
      const allCompleted = task.subtasks.every((st) => st.status === TaskStatus.COMPLETED);
      task.status = allCompleted ? TaskStatus.COMPLETED : TaskStatus.PROCESSING;

      return resultSuccess({
        success: true,
      });
    },
  },
  // 资管任务首页-上传任务附件
  {
    url: '/basic-api/asset-management-tasks/uploadTaskAttachment',
    timeout: 3000,
    method: 'post',
    response: ({ body, query }) => {
      const taskId = query?.taskId || body?.taskId;

      if (!taskId) {
        return resultError('参数错误：缺少 taskId');
      }

      // 从数据存储中查找对应的任务
      const task = taskDataStore.find((t) => t.id === Number(taskId));

      if (!task) {
        return resultError('任务不存在');
      }

      // 模拟文件上传，生成附件信息
      // 从FormData中获取文件名（body可能是FormData对象或已解析的对象）
      let fileName = '上传的文件';
      if (body?.filename) {
        fileName = body.filename;
      } else if (body?.file?.name) {
        fileName = body.file.name;
      } else if (typeof body === 'object' && body.constructor?.name === 'FormData') {
        // 如果是FormData对象，尝试获取文件名
        const file = (body as any).get?.('file');
        if (file?.name) {
          fileName = file.name;
        }
      }

      const maxAttachmentId =
        task.attachments && task.attachments.length > 0
          ? Math.max(...task.attachments.map((att) => att.id || 0))
          : 100;

      const newAttachment = {
        id: maxAttachmentId + 1,
        name: fileName,
        url: `/mock/files/${fileName}`,
        uploader: '当前用户',
        createTime: formatLocalDateTimeISO(new Date()),
      };

      // 添加附件到任务
      if (!task.attachments) {
        task.attachments = [];
      }
      task.attachments.push(newAttachment);

      return resultSuccess({
        id: newAttachment.id,
        name: newAttachment.name,
        url: newAttachment.url,
        uploader: newAttachment.uploader,
        createTime: newAttachment.createTime,
      });
    },
  },
  // 资管任务首页-删除任务附件
  {
    url: '/basic-api/asset-management-tasks/deleteTaskAttachment',
    timeout: 1000,
    method: 'delete',
    response: ({ body }) => {
      const { taskId, attachmentId } = body;

      if (!taskId || !attachmentId) {
        return resultError('参数错误：缺少 taskId 或 attachmentId');
      }

      // 从数据存储中查找对应的任务
      const task = taskDataStore.find((t) => t.id === Number(taskId));

      if (!task) {
        return resultError('任务不存在');
      }

      // 检查附件列表是否存在
      if (!task.attachments || task.attachments.length === 0) {
        return resultError('附件列表为空');
      }

      const attachmentIndex = task.attachments.findIndex((att) => att.id === Number(attachmentId));

      if (attachmentIndex === -1) {
        return resultError('附件不存在');
      }

      // 删除附件
      task.attachments.splice(attachmentIndex, 1);

      return resultSuccess({
        success: true,
      });
    },
  },
  // 资管任务首页-今日事件
  {
    url: '/basic-api/asset-management-tasks/getTodayEvents',
    timeout: 500,
    method: 'get',
    response: ({ query }) => {
      const { date } = query;

      // 解析筛选日期（本地时区 YYYY-MM-DD）
      const filterDate = date || formatLocalDate(new Date());

      // 今日事项数据（图片内容）
      const todayEvents: TodayEvent[] = [
        {
          id: 1,
          time: filterDate,
          startTime: '09:30',
          title: '资管数智化平台设计研讨会',
          description: '603会议室·与贾维斯讨论平台设计',
        },
        {
          id: 2,
          time: filterDate,
          startTime: '11:30',
          title: '部门周例会',
          description: '605会议室·与市场部同步Q4进展',
        },
        {
          id: 3,
          time: filterDate,
          startTime: '14:30',
          title: '项目进度评审',
          description: '60X会议室·审核XX项目里程碑',
        },
        {
          id: 4,
          time: filterDate,
          startTime: '16:30',
          title: '季度预算审核',
          description: '60X会议室·讨论各部门预算分配',
        },
        {
          id: 5,
          time: filterDate,
          startTime: '18:30',
          title: '客户方案汇报',
          description: '腾讯会议·向ABC公司介绍新产品',
        },
      ];

      return resultSuccess({
        items: todayEvents,
        total: todayEvents.length,
      });
    },
  },
  // 资管任务首页-收藏公司列表
  {
    url: '/basic-api/asset-management-tasks/getFavoriteCompanyList',
    timeout: 1000,
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 10, status } = query;

      const allFavoriteCompanies: FavoriteCompany[] = [
        {
          id: 1,
          name: '土发公司',
          status: CompanyStatus.EXCELLENT,
        },
        {
          id: 2,
          name: '担保公司',
          status: CompanyStatus.EXCELLENT,
        },
        {
          id: 3,
          name: '华星光电',
          status: CompanyStatus.SAFE,
        },
        {
          id: 4,
          name: '中设智控',
          status: CompanyStatus.EXCELLENT,
        },
        {
          id: 5,
          name: '皇朝家居',
          status: CompanyStatus.RISK,
        },
        {
          id: 6,
          name: '威创股份',
          status: CompanyStatus.RESPONSE,
        },
        {
          id: 7,
          name: '科技发展集团',
          status: CompanyStatus.EXCELLENT,
        },
        {
          id: 8,
          name: '金融投资公司',
          status: CompanyStatus.SAFE,
        },
        {
          id: 9,
          name: '能源科技股份',
          status: CompanyStatus.RISK,
        },
        {
          id: 10,
          name: '创新服务企业',
          status: CompanyStatus.RESPONSE,
        },
      ];

      // 根据状态筛选
      let filteredCompanies = allFavoriteCompanies;
      if (status) {
        filteredCompanies = allFavoriteCompanies.filter((company) => company.status === status);
      }

      // 分页处理
      const start = (Number(page) - 1) * Number(size);
      const end = start + Number(size);
      const items = filteredCompanies.slice(start, end);

      return resultSuccess({
        items,
        total: filteredCompanies.length,
      });
    },
  },
  // 资管任务首页-工作状态统计
  {
    url: '/basic-api/asset-management-tasks/getWorkStatusCount',
    timeout: 1000,
    method: 'get',
    response: () => {
      // 根据 allWorks 计算统计结果
      const workStatusCount = {
        [WorkStatus.PENDING]: 0,
        [WorkStatus.PROCESSING]: 0,
        [WorkStatus.COMPLETED]: 0,
        [WorkStatus.COPIED]: 0,
        [WorkStatus.WARNING]: 0,
      };
      allWorks.forEach((work) => {
        if (work.status && workStatusCount.hasOwnProperty(work.status)) {
          workStatusCount[work.status]++;
        }
      });
      return resultSuccess(workStatusCount);
    },
  },
  // 资管任务首页-工作列表
  {
    url: '/basic-api/asset-management-tasks/getWorkList',
    timeout: 1000,
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 10, status } = query;

      // 根据状态筛选
      let filteredWorks = allWorks;
      if (status) {
        filteredWorks = allWorks.filter((work) => work.status === status);
      }

      // 分页处理
      const start = (Number(page) - 1) * Number(size);
      const end = start + Number(size);
      const items = filteredWorks.slice(start, end);

      return resultSuccess({
        items,
        total: filteredWorks.length,
      });
    },
  },
] as MockMethod[];
