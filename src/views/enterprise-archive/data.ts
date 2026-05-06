/**
 * 企业档案库页面配置
 */
import { h } from 'vue';
import { Tag, Tooltip } from 'ant-design-vue';
import { StarOutlined, StarFilled } from '@ant-design/icons-vue';
import { BasicColumn, FormProps, FormSchema } from '@/components/Table';
import { getRatingLevelOptionsApi } from '@/api/enterprise-archive';
import type { EnterpriseItem, ExecutiveInfo } from '@/api/enterprise-archive/model';

/**
 * 状态配置
 */
const statusConfig = {
  normal: { label: '正常经营', color: '#52c41a' },
  changing: { label: '变更中', color: '#1890ff' },
  cancelled: { label: '注销', color: '#ff4d4f' },
};

/**
 * 角色名称映射
 */
const roleNameMap: Record<string, string> = {
  chairman: '董事长',
  viceChairman: '副董事长',
  director: '董事',
  supervisor: '监事',
  executive: '高管',
};

/**
 * 角色排序优先级
 */
const rolePriority: Record<string, number> = {
  chairman: 1,
  viceChairman: 2,
  director: 3,
  supervisor: 4,
  executive: 5,
};

/**
 * 获取表格列配置
 */
export function getColumns(onToggleFavorite: (record: EnterpriseItem) => void): BasicColumn[] {
  return [
    {
      title: '全称',
      dataIndex: 'name',
      width: 280,
      align: 'left',
      fixed: 'left',
      customRender: ({ record }) => {
        const item = record as EnterpriseItem;
        /* WORKAROUND: 实现带缩进的换行效果 - Part 1 （设置父容器为 flex 和 flexWrap） */
        return h(
          'div',
          {
            class: 'enterprise-name-cell',
            style: {
              display: 'flex',
              flexWrap: 'wrap',
            },
          },
          [
            h(
              'div',
              {
                class: 'enterprise-full-name',
                /* WORKAROUND: 实现带缩进的换行效果 - Part 2 （设置 flexBasis 为 100%） */
                style: { fontWeight: 500, color: '#1f2937', flexBasis: '100%' },
              },
              item.name,
            ),
            h(
              'div',
              {
                class: 'enterprise-sub-info',
                style: {
                  display: 'flex',
                  gap: '24px',
                  fontSize: '12px',
                  color: '#9ca3af',
                  marginTop: '4px',
                },
              },
              [
                h('span', { class: 'enterprise-short-name' }, item.shortName),
                h('span', { class: 'enterprise-code' }, item.enterpriseCode),
              ],
            ),
          ],
        );
      },
    },
    {
      title: '注册资本',
      dataIndex: 'registeredCapital',
      width: 80,
      align: 'right',
      sorter: true,
      customRender: ({ text, record }) => {
        const item = record as EnterpriseItem;
        const unit = item.capitalUnit || '万元';
        return h('span', `${text?.toLocaleString() || 0}${unit}`);
      },
    },
    {
      title: '股权比例',
      dataIndex: 'shareholdingRatio',
      width: 75,
      align: 'right',
      sorter: true,
      customRender: ({ text }) => {
        return h('span', `${text || 0}%`);
      },
    },
    {
      title: '状态',
      key: 'enterprise-archive-status',
      dataIndex: 'eiForms',
      width: 75,
      align: 'center',
      filters: [
        { text: '正常经营', value: 'normal' },
        { text: '变更中', value: 'changing' },
        { text: '注销', value: 'cancelled' },
      ],
      customRender: ({ record }) => {
        const item = record as EnterpriseItem;
        const statusKey = item.eiForms;
        const cellStyle = {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        } as const;
        if (statusKey == null) {
          return h(
            'div',
            { class: 'status-cell', style: cellStyle },
            [
              h('span', {
                class: 'status-dot',
                style: {
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  marginRight: '8px',
                  backgroundColor: '#d9d9d9',
                  flexShrink: 0,
                },
              }),
              h('span', { style: { color: '#9ca3af' } }, '—'),
            ],
          );
        }
        const config = statusConfig[statusKey];
        return h(
          'div',
          { class: 'status-cell', style: cellStyle },
          [
            h('span', {
              class: 'status-dot',
              style: {
                display: 'inline-block',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                marginRight: '8px',
                backgroundColor: config.color,
                flexShrink: 0,
              },
            }),
            h('span', { style: { color: config.color } }, config.label),
          ],
        );
      },
    },
    {
      title: '主营业务',
      dataIndex: 'mainBusiness',
      width: 200,
      align: 'left',
      customRender: ({ text }) => {
        const display = text === undefined || text === null || text === '' ? '—' : String(text);
        const tooltipTitle = display === '—' ? undefined : display;
        return h(
          Tooltip,
          { title: tooltipTitle, placement: 'topLeft' },
          {
            default: () =>
              h('span', {
                style: {
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  wordBreak: 'break-word',
                },
              }, display),
          },
        );
      },
    },
    {
      title: '委派董监高',
      dataIndex: 'executives',
      width: 200,
      customRender: ({ record }) => {
        const item = record as EnterpriseItem;
        const executives = item.executives || [];

        // 按角色排序，同角色内我方人员优先
        const sortedExecutives = [...executives].sort((a, b) => {
          const roleDiff = (rolePriority[a.role] || 99) - (rolePriority[b.role] || 99);
          if (roleDiff !== 0) return roleDiff;
          // 同角色内，我方人员优先靠前
          if (a.isOurs && !b.isOurs) return -1;
          if (!a.isOurs && b.isOurs) return 1;
          return 0;
        });

        // 按角色分组
        const groupedByRole = sortedExecutives.reduce(
          (acc, exec) => {
            const key = exec.role;
            if (!acc[key]) {
              acc[key] = [];
            }
            acc[key].push(exec);
            return acc;
          },
          {} as Record<string, ExecutiveInfo[]>,
        );

        const roleOrder = ['chairman', 'viceChairman', 'director', 'supervisor', 'executive'];
        const rows: any[] = [];

        roleOrder.forEach((role) => {
          const execs = groupedByRole[role];
          if (execs && execs.length > 0) {
            // 董事长和副董事长：完整展示（多行换行）
            if (role === 'chairman' || role === 'viceChairman') {
              const nameElements: any[] = execs.map((exec) =>
                h(
                  'span',
                  {
                    class: 'executive-name-item',
                    style: { display: 'flex', alignItems: 'center' },
                    key: exec.name,
                  },
                  [
                    h('span', { style: { color: '#374151' } }, exec.name),
                    exec.isLegalPerson
                      ? h(
                          Tag,
                          {
                            class: 'legal-person-tag',
                            color: 'blue',
                            style: {
                              fontSize: '10px',
                              lineHeight: '16px',
                              padding: '0 4px',
                              marginLeft: '4px',
                            },
                          },
                          { default: () => '法人' },
                        )
                      : null,
                  ],
                ),
              );

              rows.push(
                h(
                  'div',
                  {
                    class: 'executive-row',
                    style: {
                      display: 'flex',
                      alignItems: 'flex-start',
                      fontSize: '12px',
                      lineHeight: '20px',
                    },
                    key: role,
                  },
                  [
                    h(
                      'span',
                      {
                        class: 'executive-role',
                        style: {
                          color: '#9ca3af',
                          marginRight: '8px',
                          width: '56px',
                          flexShrink: 0,
                        },
                      },
                      roleNameMap[role],
                    ),
                    h(
                      'div',
                      {
                        class: 'executive-names',
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '6px',
                          flex: 1,
                          minWidth: 0,
                          justifyContent: 'center',
                        },
                      },
                      nameElements,
                    ),
                  ],
                ),
              );
            } else {
              // 董事/监事/高管：单行省略显示，悬停展示完整人员
              const tooltipText = `${roleNameMap[role]}: ${execs.map((e) => e.name + (e.isLegalPerson ? '[法人]' : '')).join('、')}`;

              // 构建内联元素（名字 + 法人标签）
              const inlineElements: any[] = [];
              execs.forEach((exec, idx) => {
                if (idx > 0) {
                  inlineElements.push(h('span', '、'));
                }
                inlineElements.push(h('span', { style: { color: '#374151' } }, exec.name));
                if (exec.isLegalPerson) {
                  inlineElements.push(
                    h(
                      Tag,
                      {
                        class: 'legal-person-tag',
                        color: 'blue',
                        style: {
                          fontSize: '10px',
                          lineHeight: '16px',
                          padding: '0 4px',
                          marginLeft: '4px',
                          verticalAlign: 'middle',
                        },
                      },
                      { default: () => '法人' },
                    ),
                  );
                }
              });

              rows.push(
                h(
                  Tooltip,
                  { title: tooltipText, placement: 'leftBottom' },
                  {
                    default: () =>
                      h(
                        'div',
                        {
                          class: 'executive-row',
                          style: {
                            display: 'flex',
                            alignItems: 'flex-start',
                            fontSize: '12px',
                            lineHeight: '20px',
                          },
                          key: role,
                        },
                        [
                          h(
                            'span',
                            {
                              class: 'executive-role',
                              style: {
                                color: '#9ca3af',
                                marginRight: '8px',
                                width: '56px',
                                flexShrink: 0,
                              },
                            },
                            roleNameMap[role],
                          ),
                          h(
                            'div',
                            {
                              class: 'executive-names',
                              style: {
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                flex: 1,
                              },
                            },
                            inlineElements,
                          ),
                        ],
                      ),
                  },
                ),
              );
            }
          }
        });

        return h('div', { class: 'executives-cell' }, rows);
      },
    },
    {
      title: '',
      dataIndex: 'favorite',
      width: 50,
      align: 'center',
      customRender: ({ record }) => {
        const item = record as EnterpriseItem;
        return h(
          'span',
          {
            class: 'favorite-btn',
            style: {
              fontSize: '18px',
              display: 'inline-flex',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s',
            },
            onClick: (e: Event) => {
              e.stopPropagation();
              onToggleFavorite(item);
            },
          },
          [
            item.isFavorite
              ? h(StarFilled, { style: { color: '#f7e545', fontSize: '20px' } })
              : h(StarOutlined, { style: { color: '#d9d9d9', fontSize: '20px' } }),
          ],
        );
      },
    },
  ];
}

/**
 * 获取搜索表单Schema
 */
export function getSearchSchema(): FormSchema[] {
  return [
    {
      field: 'keyword',
      label: '关键词',
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: '企业名称/代码/法人/董监高/持股类型',
        allowClear: true,
      },
    },
    {
      field: 'shareholdingType',
      label: '持股类型',
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: [
          { label: '全资', value: 'wholly-owned' },
          { label: '控股', value: 'controlling' },
          { label: '参股', value: 'participating' },
        ],
      },
    },
    {
      field: 'managementLevel',
      label: '管理层级',
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: [
          { label: '二级', value: '2' },
          { label: '三级', value: '3' },
          { label: '四级', value: '4' },
          { label: '五级及以下', value: '5' },
        ],
      },
    },
    {
      field: 'businessLevel',
      label: '工商层级',
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: [
          { label: '二级', value: '2' },
          { label: '三级', value: '3' },
          { label: '四级', value: '4' },
          { label: '五级及以下', value: '5+' },
        ],
      },
    },
    {
      field: 'ratingLevel',
      label: '评分评价层级',
      component: 'ApiSelect',
      colProps: { span: 8 },
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        api: getRatingLevelOptionsApi,
        labelField: 'label',
        valueField: 'value',
      },
    },
    {
      field: 'operatingStatus',
      label: '企业经营状态',
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: [
          { label: '初创期', value: 'limited-startup' },
          { label: '发展期', value: 'limited-development' },
          { label: '成熟期', value: 'limited-mature' },
          { label: '经营末期', value: 'limited-end' },
        ],
      },
    },
  ];
}

/**
 * 获取搜索表单配置
 */
export function getFormConfig(): FormProps {
  return {
    labelWidth: 100,
    schemas: getSearchSchema(),
    autoSubmitOnEnter: true,
    showAdvancedButton: true,
    alwaysShowLines: 1,
  };
}
