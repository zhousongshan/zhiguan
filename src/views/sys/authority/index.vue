<template>
  <div>
    <BasicTable :columns="columns" :form-config="formConfig" @register="registerTable">
      <template #toolbar>
        <a-button type="primary" @click="handleCreate"> 添加 </a-button>
      </template>
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'disabled'">
          <Switch
            :checked="record.disabled"
            :unCheckedValue="true"
            :checkedValue="false"
            checkedChildren="启用"
            unCheckedChildren="禁用"
            @change="handleDisabledChange(record)"
          />
        </template>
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
    <FormModal @register="registerModal" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue';
  import { Switch } from 'ant-design-vue';
  import {
    createAuthorityApi,
    deleteAuthorityApi,
    updateAuthorityApi,
    getAuthorityListPageApi,
    enableAuthorityApi,
    disableAuthorityApi,
  } from '@/api/sys/authority';
  import { useModal } from '@/components/Modal';

  import { BasicTable, useTable, TableAction, FormProps, BasicColumn } from '@/components/Table';
  import { useMessage } from '@/hooks/web/useMessage';

  import { getColumns, getFormConfig } from './data';
  import FormModal from './FormModal.vue';

  // 页面缓存，name需要和 router 配置一致，否则无法缓存
  defineOptions({
    name: 'SystemAuthorityManagement',
  });

  const { createMessage } = useMessage();
  let tempRecord: any = {};
  const rowKey = 'authorityId';
  const columns = ref<BasicColumn[]>([]);
  const formConfig = ref<FormProps>({});

  const [registerModal, { openModal, closeModal, setModalProps }] = useModal();
  const [registerTable, { reload, setLoading }] = useTable({
    rowKey,
    api: getAuthorityListPageApi,
    showIndexColumn: false,
    useSearchForm: true,
    bordered: true,
    actionColumn: {
      width: 260,
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
    },
  });

  onMounted(() => {
    columns.value = getColumns();
    formConfig.value = getFormConfig();
  });

  async function handleDisabledChange(record: Recordable) {
    try {
      setLoading(true);
      if (record.disabled) {
        await enableAuthorityApi(record[rowKey]);
      } else {
        await disableAuthorityApi(record[rowKey]);
      }
      reload();
    } finally {
      setLoading(false);
    }
  }

  function handleCreate() {
    openModal(true, {
      modalType: 'add',
    });
  }

  function handleEdit(record: Recordable) {
    tempRecord = record;
    openModal(true, {
      record,
      modalType: 'edit',
    });
  }
  function handleView(record: Recordable) {
    openModal(true, {
      record,
      modalType: 'preview',
    });
  }
  async function handleDelete(record: Recordable) {
    // 当删除成功之后，刷新表格数据
    try {
      setLoading(true);
      await deleteAuthorityApi(record[rowKey]);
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
        await createAuthorityApi(values);
        createMessage.success('添加成功');
      } else {
        await updateAuthorityApi({ ...values, [rowKey]: tempRecord[rowKey] });
        createMessage.success('编辑成功');
      }
      reload();
      closeModal();
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }
</script>
