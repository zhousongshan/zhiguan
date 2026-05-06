import { Tag } from 'ant-design-vue';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { h } from 'vue';

import {
  TaskStatus,
  TaskCategory,
  ImportanceLevel,
  IsSupervised,
  TaskRepeatCycle,
  TaskRepeatUnit,
} from '@/api/asset-management-tasks/model';
import type { TemplateItem } from '@/api/template-library/model';
import type { FormSchema } from '@/components/Form';

/** 是否督办选项 */
export const isSupervisedOptions = [
  { label: '否', value: IsSupervised.NO },
  { label: '是', value: IsSupervised.YES },
];

/** 自定义重复：单位选项 */
export const taskRepeatUnitOptions = [
  { label: '天', value: TaskRepeatUnit.DAY },
  { label: '周', value: TaskRepeatUnit.WEEK },
  { label: '月', value: TaskRepeatUnit.MONTH },
  { label: '年', value: TaskRepeatUnit.YEAR },
];

/** 自定义重复：「每 n」下拉（1～99） */
export const taskRepeatIntervalSelectOptions = Array.from({ length: 99 }, (_, i) => {
  const n = i + 1;
  return { label: `每 ${n}`, value: n };
});

/** 定期任务重复周期（下拉展示） */
export const taskRepeatCycleMenuItems: { key: TaskRepeatCycle; label: string }[] = [
  { key: TaskRepeatCycle.NONE, label: '不重复' },
  { key: TaskRepeatCycle.DAILY, label: '每天重复' },
  { key: TaskRepeatCycle.WEEKLY, label: '每周重复' },
  { key: TaskRepeatCycle.MONTHLY, label: '每月重复' },
  { key: TaskRepeatCycle.YEARLY, label: '每年重复' },
  { key: TaskRepeatCycle.CUSTOM, label: '自定义' },
];

/** 重要紧急程度选项 */
export const importanceLevelOptions = [
  { label: '一般', value: ImportanceLevel.NORMAL },
  { label: '紧急', value: ImportanceLevel.URGENT },
  { label: '特急', value: ImportanceLevel.VERY_URGENT },
];

/** 重要紧急程度映射 */
export const importanceLevelMap = {
  [ImportanceLevel.NORMAL]: { label: '一般', color: 'blue' },
  [ImportanceLevel.URGENT]: { label: '紧急', color: 'red' },
  [ImportanceLevel.VERY_URGENT]: { label: '特急', color: 'orange' },
};

/** 资管任务业务类型（面包屑等展示） */
export const taskCategoryNavLabelMap: Record<TaskCategory, string> = {
  [TaskCategory.ENTERPRISE_ARCHIVE]: '企业档案',
  [TaskCategory.RATING]: '评分评级',
  [TaskCategory.FINANCIAL_REPORT_UPLOAD]: '财报上传',
};

/**
 * 模板库项 → 资管任务业务类型（与 mock/template-library 中 routeName、id 约定一致）
 */
export function templateItemToTaskCategory(template: TemplateItem): TaskCategory {
  const byRouteName: Record<string, TaskCategory> = {
    EnterpriseArchiveNew: TaskCategory.ENTERPRISE_ARCHIVE,
    EnterpriseRatingNew: TaskCategory.RATING,
    __upload_financial_report__: TaskCategory.FINANCIAL_REPORT_UPLOAD,
  };
  const rn = template.routeName;
  if (rn && byRouteName[rn]) {
    return byRouteName[rn];
  }
  const byId: Record<string, TaskCategory> = {
    '1': TaskCategory.ENTERPRISE_ARCHIVE,
    '2': TaskCategory.RATING,
    '3': TaskCategory.FINANCIAL_REPORT_UPLOAD,
  };
  if (template.id && byId[template.id]) {
    return byId[template.id];
  }
  console.warn(
    '[templateItemToTaskCategory] unknown template, fallback to ENTERPRISE_ARCHIVE',
    template,
  );
  return TaskCategory.ENTERPRISE_ARCHIVE;
}

/** 状态映射 */
export const statusMap = {
  [TaskStatus.PROCESSING]: { label: '进行中', color: 'blue' },
  [TaskStatus.COMPLETED]: { label: '已完成', color: 'green' },
  [TaskStatus.WARNING]: { label: '预警', color: 'yellow' },
  [TaskStatus.EXPIRED]: { label: '超期限', color: 'red' },
};

/** 分派对象 Mentions 演示候选项（后续可替换为接口） */
export const TASK_ASSIGNEE_MENTION_OPTIONS: { value: string; label: string }[] = [
  // { value: '李昂', label: '李昂' },
  { value: '松林', label: '松林' },
  { value: '里斯', label: '里斯' },
  { value: '洪健辉', label: '洪健辉' },
  { value: '刘尧古月', label: '刘尧古月' },
  { value: '柯小培', label: '柯小培' },
  { value: '张雅', label: '张雅' },
  { value: '黄丹纯', label: '黄丹纯' },
  { value: '陈晓安', label: '陈晓安' },
];

// 新增任务表单
export function getFormSchema(): FormSchema[] {
  return [
    {
      field: 'repeatCycle',
      label: '定期重复',
      component: 'Input',
      show: false,
      defaultValue: TaskRepeatCycle.NONE,
    },
    {
      field: 'repeatInterval',
      label: '自定义重复间隔',
      component: 'InputNumber',
      show: false,
      defaultValue: 10,
    },
    {
      field: 'repeatUnit',
      label: '自定义重复单位',
      component: 'Input',
      show: false,
      defaultValue: TaskRepeatUnit.DAY,
    },
    {
      field: 'isParent',
      label: '是否为父级任务',
      component: 'RadioGroup',
      componentProps: {
        options: [
          { label: '是', value: true },
          { label: '否', value: false },
        ],
      },
      defaultValue: true,
      show: false,
    },
    // {
    //   field: 'showAttachments',
    //   label: '是否显示关联附件',
    //   component: 'Input',
    //   defaultValue: true,
    //   show: false,
    // },
    {
      field: 'name',
      label: '',
      slot: 'taskTitle',
      colProps: {
        span: 24,
        class: 'task-modal-field-title',
      },
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
      },
      required: true,
      /* 纯 slot 无 component 时 defaultMsg 为空，必填不会显示 explain 文案，需显式 message */
      rules: [
        {
          required: true,
          trigger: ['change', 'blur'],
          validator: async (_rule, value) => {
            if (value === undefined || value === null || String(value).trim() === '') {
              return Promise.reject('请输入任务主题');
            }
            return Promise.resolve();
          },
        },
      ],
    },
    {
      field: 'assignedTo',
      label: '',
      slot: 'assignedTo',
      colProps: {
        span: 24,
        class: 'task-modal-field-assigned',
      },
      /**
       * autoLink: false — 分派用 Mentions 绑定的是独立 mentionDraft，真正写入 assignedTo 在 @select 里 setFieldsValue。
       * 若 autoLink 为 true，子控件变更会先触发表单项校验，此时 assignedTo 仍为空，会误报「请输入分派对象」且与后续写入交错。
       */
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
        autoLink: false,
      },
      required: true,
      rules: [
        {
          required: true,
          trigger: 'change',
          validator: async (_rule, value) => {
            if (value === undefined || value === null || String(value).trim() === '') {
              return Promise.reject('请输入分派对象');
            }
            return Promise.resolve();
          },
        },
      ],
    },
    {
      field: 'importanceLevel',
      label: '',
      component: 'Input',
      show: false,
      defaultValue: ImportanceLevel.NORMAL,
    },
    {
      field: 'isSupervised',
      label: '',
      component: 'Input',
      show: false,
      defaultValue: IsSupervised.NO,
    },
    {
      field: 'deadlineIncludeTime',
      label: '',
      component: 'Input',
      show: false,
      defaultValue: false,
    },
    {
      field: 'timeLimit',
      label: '',
      slot: 'timeLimit',
      defaultValue: [null, null],
      colProps: {
        span: 24,
      },
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
      },
      dynamicRules: ({ model }) => [
        {
          validator: async (_rule, value) => {
            const tl = value;
            if (!tl || !Array.isArray(tl) || tl.length < 2 || tl[1] == null || tl[1] === '') {
              return Promise.reject(new Error('请选择截止日期'));
            }
            // 子任务弹窗不展示优先级/督办/定期，仅校验截止日期
            if (!model.isParent) {
              return Promise.resolve();
            }
            const il = model.importanceLevel;
            if (il === undefined || il === null || il === '') {
              return Promise.reject(new Error('请选择优先级'));
            }
            const sup = model.isSupervised;
            if (sup === undefined || sup === null || sup === '') {
              return Promise.reject(new Error('请选择是否督办'));
            }
            return Promise.resolve();
          },
          trigger: ['change', 'blur'],
        },
      ],
    },
    {
      field: 'details',
      label: '',
      slot: 'details',
      colProps: {
        span: 24,
      },
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
      },
      required: true,
      rules: [
        {
          required: true,
          trigger: ['change', 'blur'],
          validator: async (_rule, value) => {
            if (value === undefined || value === null || String(value).trim() === '') {
              return Promise.reject('请输入任务详情');
            }
            return Promise.resolve();
          },
        },
      ],
    },
    {
      field: 'attachmentsInline',
      label: '',
      slot: 'attachmentsInline',
      colProps: {
        span: 24,
      },
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
      },
      ifShow: ({ model }) => !!model.isParent,
    },
    {
      field: 'subtasksInline',
      label: '',
      slot: 'subtasksInline',
      colProps: {
        span: 24,
      },
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
      },
      ifShow: ({ model }) => !!model.isParent,
    },
    {
      field: 'weight',
      label: '',
      slot: 'weight',
      colProps: {
        span: 24,
        class: 'task-modal-field-weight',
      },
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
      },
      required: true,
      defaultValue: 1,
      rules: [
        {
          required: true,
          trigger: ['change', 'blur'],
          validator: async (_rule, value) => {
            if (value === undefined || value === null || value === '') {
              return Promise.reject('请输入任务权重');
            }
            const n = Number(value);
            if (Number.isNaN(n) || n < 1 || n > 100) {
              return Promise.reject('任务权重需在 1～100 之间');
            }
            return Promise.resolve();
          },
        },
      ],
      ifShow: ({ model }) => {
        return !model.isParent;
      },
    },
    {
      field: 'subtaskAttachmentsInline',
      label: '',
      slot: 'subtaskAttachmentsInline',
      colProps: {
        span: 24,
      },
      itemProps: {
        labelCol: { span: 0 },
        wrapperCol: { span: 24 },
      },
      ifShow: ({ model }) => !model.isParent,
    },
  ];
}

// 任务详情表单
export function getDetailFormSchema(): FormSchema[] {
  return [
    {
      field: 'createBy',
      label: '创建人',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        return model[field];
      },
    },
    {
      field: 'createTime',
      label: '创建时间',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        return model[field] && dayjs(model[field]).format('YYYY-MM-DD');
      },
    },
    {
      field: 'importanceLevel',
      label: '重要紧急程度',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        const importanceLevel = model[field] as ImportanceLevel;
        return h(
          Tag,
          { color: importanceLevelMap[importanceLevel]?.color || 'blue' },
          () => importanceLevelMap[importanceLevel]?.label || importanceLevel || '-',
        );
      },
    },
    {
      field: 'assignedTo',
      label: '分派对象',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        return model[field] || '-';
      },
    },
    {
      field: 'timeLimit',
      label: '时限',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        const tl = model[field];
        if (!Array.isArray(tl) || tl.length < 2) return '-';
        const start = tl[0] ? dayjs(tl[0]) : null;
        const end = tl[1] ? dayjs(tl[1]) : null;
        const sOk = start?.isValid();
        const eOk = end?.isValid();
        const endFmt = (e: Dayjs) =>
          e.hour() || e.minute() || e.second()
            ? e.format('YYYY-MM-DD HH:mm')
            : e.format('YYYY-MM-DD');
        if (sOk && eOk) {
          return `${start!.format('YYYY-MM-DD')} ~ ${endFmt(end!)}`;
        }
        if (eOk) return endFmt(end!);
        if (sOk) return start!.format('YYYY-MM-DD');
        return '-';
      },
    },
    {
      field: 'progress',
      label: '进度',
      component: 'Input',
      show: false,
    },
    {
      field: 'status',
      label: '状态',
      component: 'Input',
      colProps: {
        span: 8,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        const status = model[field] as TaskStatus;
        return h(
          Tag,
          { color: statusMap[status]?.color || '#999' },
          () => `${statusMap[status]?.label || ''} ${model.progress || 0}%`,
        );
      },
    },
    {
      field: 'details',
      label: '详情',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        return model[field] || model.detailDefault || '-';
      },
    },
    {
      field: 'remark',
      label: '备注',
      component: 'Input',
      colProps: {
        span: 24,
      },
      itemProps: {
        colon: true,
      },
      render: ({ model, field }) => {
        return model[field] || '-';
      },
    },
  ];
}

/** 公司类型选项 */
const companyTypeOptions = [
  { label: '有限责任公司', value: '有限责任公司' },
  { label: '股份有限公司', value: '股份有限公司' },
  { label: '个人独资企业', value: '个人独资企业' },
  { label: '合伙企业', value: '合伙企业' },
  { label: '其他', value: '其他' },
];

/** 所属行业选项（示例，可按国标行业补充） */
const industryOptions = [
  { label: '农、林、牧、渔业', value: '农、林、牧、渔业' },
  { label: '制造业', value: '制造业' },
  { label: '信息传输、软件和信息技术服务业', value: '信息传输、软件和信息技术服务业' },
  { label: '金融业', value: '金融业' },
  { label: '房地产业', value: '房地产业' },
  { label: '其他', value: '其他' },
];

// 任务详情编辑表单（参考项目情况表单）
export function getDetailEditFormSchema(): FormSchema[] {
  return [
    {
      field: 'projectInfo',
      label: '项目情况',
      component: 'Divider',
      colProps: { span: 24 },
    },
    // 一、项目情况 - 第一行三列
    {
      field: 'establishmentDate',
      label: '成立时间',
      component: 'DatePicker',
      colProps: { span: 7 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
      required: true,
      componentProps: {
        style: { width: '100%' },
      },
    },
    {
      field: 'companyProfile',
      label: '公司简介',
      component: 'Input',
      colProps: { span: 7, offset: 1 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
      required: true,
    },
    {
      field: 'companyType',
      label: '公司类型',
      component: 'Select',
      colProps: { span: 8, offset: 1 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
      componentProps: {
        options: companyTypeOptions,
      },
      required: true,
    },
    // 第二行两列
    {
      field: 'industry',
      label: '所属行业 (按国标行业)',
      component: 'Select',
      colProps: { span: 7 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
      componentProps: {
        options: industryOptions,
      },
      required: true,
    },
    {
      field: 'annualProgress',
      label: '企业年度事项进展',
      component: 'Input',
      colProps: { span: 16, offset: 1 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
    },
    // 2、经营情况
    {
      field: 'businessOperations',
      label:
        '经营情况(包括:发展阶段、行业水平、研发生产状态、销售情况、盈利或亏损情况、公司人员情况、股权融资情况)',
      component: 'InputTextArea',
      colProps: { span: 24 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
      componentProps: {
        rows: 4,
      },
    },
    // 3、若为上市公司
    {
      field: 'listedCompanyDetails',
      label:
        '若为上市公司,请对重大交易、关联交易、大额投资、对外借款、对外担保、对外财务资助、股权转让、资产重组信息披露、经营团队变化情况合规管理、经营状况研判情况等进行特别说明;若非上市公司,则填"/"。',
      component: 'InputTextArea',
      colProps: { span: 24 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
      componentProps: {
        rows: 4,
      },
    },
    // 4、涉诉情况
    {
      field: 'litigationStatus',
      label: '涉诉情况',
      component: 'InputTextArea',
      colProps: { span: 24 },
      itemProps: {
        labelCol: {
          span: 24,
        },
      },
      componentProps: {
        rows: 4,
      },
    },
  ];
}
