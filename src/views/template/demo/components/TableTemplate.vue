<template>
  <div>
    <BasicTable :columns="columns" :form-config="tableFormConfig" @register="registerTable">
      <template #toolbar>
        <a-button type="primary" @click="handleRefresh">刷新列表</a-button>
      </template>
      <template #bodyCell="{ column, record }">
        <!-- 自定义操作列 -->
        <template v-if="column.key === 'action'">
          <TableAction
            :actions="[
              {
                // 普通按钮
                label: '详情',
                onClick: handleView.bind(null, record),
              },
              {
                // 二次确认按钮
                label: '删除',
                color: 'error',
                popConfirm: {
                  title: '是否确认删除',
                  confirm: handleDelete.bind(null, record),
                },
              },
            ]"
          />
        </template>
      </template>
    </BasicTable>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, h } from 'vue';
  import dayjs from 'dayjs';
  import { Image } from 'ant-design-vue';

  import { getTemplateListApi } from '@/api/template/template';
  import {
    BasicTable,
    useTable,
    TableAction,
    BasicColumn,
    FormSchema,
    FormProps,
  } from '@/components/Table';

  const columns = ref<BasicColumn[]>([]);
  const tableFormConfig = ref<FormProps>({});

  const [registerTable, { reload }] = useTable({
    rowKey: 'id',
    // 请求数据接口
    api: getTemplateListApi,
    showIndexColumn: false,
    useSearchForm: true,
    bordered: true,
    actionColumn: {
      width: 260,
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
    },
    // 对参数进行格式化处理
    beforeFetch(params) {
      // 对筛选条件的值进行调整
      if (params.createStartTime && params.createEndTime) {
        params.createStartTime = dayjs(params.createStartTime).format('YYYY-MM-DD 00:00:00');
        params.createEndTime = dayjs(params.createEndTime).format('YYYY-MM-DD 23:59:59');
      }
    },
  });

  onMounted(() => {
    columns.value = getTableColumns();
    tableFormConfig.value = getTableFormConfig();
  });

  function getTableColumns(): BasicColumn[] {
    return [
      {
        title: '名称',
        dataIndex: 'name',
      },
      {
        title: '头像',
        dataIndex: 'avatar',
        customRender: ({ text }) => {
          return h(Image, {
            src: text,
            style: { width: '80px', height: '80px', objectFit: 'cover' },
          });
        },
      },
      {
        title: '性别',
        dataIndex: 'sex',
        customRender: ({ text }) => {
          return text === 0 ? '男' : '女';
        },
      },
    ];
  }

  function getTableFormConfig(): FormProps {
    return {
      labelWidth: 100,
      schemas: getTableFormSchema(),
      fieldMapToTime: [['rangeTime', ['createStartTime', 'createEndTime'], 'YYYY-MM-DD HH:mm:ss']],
      actionColOptions: {
        span: 4,
      },
    };
  }

  function getTableFormSchema(): FormSchema[] {
    return [
      {
        field: 'name',
        label: '姓名',
        component: 'Input',
        colProps: {
          span: 6,
        },
        itemProps: {
          colon: true,
        },
      },
      {
        field: 'sex',
        label: '性别',
        component: 'Select',
        colProps: {
          span: 6,
        },
        itemProps: {
          colon: true,
        },
        componentProps: {
          options: [
            { value: 0, label: '男' },
            { value: 1, label: '女' },
          ],
          showSearch: true,
          filterOption: (input, option) => {
            return option!.label.toLowerCase().indexOf(input.toLowerCase()) >= 0;
          },
        },
      },
      {
        field: 'rangeTime',
        label: '时间范围',
        component: 'RangePicker',
        colProps: {
          span: 8,
        },
        itemProps: {
          colon: true,
        },
      },
    ];
  }

  function handleRefresh() {
    reload();
  }

  function handleView(record: Recordable) {
    console.log('handleView', record);
  }

  function handleDelete(record: Recordable) {
    console.log('handleDelete', record);
  }
</script>
