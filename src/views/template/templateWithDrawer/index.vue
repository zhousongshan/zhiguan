<template>
  <div>
    <BasicTable :columns="columns" :form-config="formConfig" @register="registerTable">
      <template #toolbar>
        <a-button type="primary" @click="handleCreate">添加</a-button>
      </template>
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <TableAction
            :actions="[
              {
                label: '编辑',
                onClick: handleEdit.bind(null, record),
              },
              {
                label: '详情',
                onClick: handleView.bind(null, record),
              },
              {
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
    <FormDrawer @register="registerDrawer" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
  import dayjs from 'dayjs';
  import { onMounted, ref } from 'vue';

  import {
    addTemplateApi,
    deleteTemplateApi,
    getTemplateListApi,
    updateTemplateApi,
  } from '@/api/template/template';
  import { useDrawer } from '@/components/Drawer';
  import { BasicTable, useTable, TableAction, FormProps, BasicColumn } from '@/components/Table';
  import { useMessage } from '@/hooks/web/useMessage';

  import { getColumns, getFormConfig } from './data';
  import FormDrawer from './FormDrawer.vue';

  // 页面缓存，name需要和 router 配置一致，否则无法缓存
  defineOptions({
    name: 'TemplateWithDrawer',
  });

  const { createMessage } = useMessage();

  let tempRecord: any = {};
  const rowKey = 'templateId';
  const columns = ref<BasicColumn[]>([]);
  const formConfig = ref<FormProps>({});

  const [registerDrawer, { openDrawer, closeDrawer, setDrawerProps }] = useDrawer();
  const [registerTable, { reload, setLoading }] = useTable({
    rowKey,
    api: getTemplateListApi,
    showIndexColumn: false,
    useSearchForm: true,
    bordered: true,
    actionColumn: {
      width: 180,
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
    },
    beforeFetch(params) {
      // 对筛选条件的值进行调整
      if (params.createStartTime && params.createEndTime) {
        params.createStartTime = dayjs(params.createStartTime).format('YYYY-MM-DD 00:00:00');
        params.createEndTime = dayjs(params.createEndTime).format('YYYY-MM-DD 23:59:59');
      }
    },
  });

  onMounted(() => {
    columns.value = getColumns();
    formConfig.value = getFormConfig();
  });

  function handleCreate() {
    openDrawer(true, {
      modalType: 'add',
    });
  }
  function handleEdit(record: Recordable) {
    tempRecord = record;
    openDrawer(true, {
      record,
      modalType: 'edit',
    });
  }
  function handleView(record: Recordable) {
    openDrawer(true, {
      record,
      modalType: 'preview',
    });
  }
  async function handleDelete(record: Recordable) {
    // 当删除成功之后，刷新表格数据
    try {
      setLoading(true);
      await deleteTemplateApi(record[rowKey]);
      createMessage.success('删除成功');
      reload();
    } finally {
      setLoading(false);
    }
  }
  async function handleSuccess({ values, modalType }) {
    // 当新增或编辑成功之后，刷新表格数据，并关闭弹窗
    try {
      if (modalType === 'add') {
        await addTemplateApi(values);
        createMessage.success('添加成功');
      } else {
        await updateTemplateApi({ ...values, [rowKey]: tempRecord[rowKey] });
        createMessage.success('编辑成功');
      }
      reload();
      closeDrawer();
    } finally {
      setDrawerProps({ confirmLoading: false });
    }
  }
</script>
