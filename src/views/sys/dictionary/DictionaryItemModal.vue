<template>
  <div>
    <BasicModal
      v-bind="$attrs"
      width="1200px"
      :title="`${dictionaryTypeName} 字典选项`"
      :bodyStyle="{ maxHeight: 'calc(80vh - 120px)', overflowY: 'auto' }"
      :show-ok-btn="false"
      @register="registerModel"
    >
      <BasicTable :columns="columns" @register="registerTable">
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
    </BasicModal>
    <DictionaryItemFormModal @register="registerModal" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue';

  import {
    getDictionaryTypeItemListByIdApi,
    deleteDictionaryItemByIdApi,
    createDictionaryItemApi,
    updateDictionaryItemApi,
  } from '@/api/sys/dictionary';
  import { BasicModal, useModalInner, useModal } from '@/components/Modal';
  import { BasicTable, useTable, TableAction, BasicColumn } from '@/components/Table';
  import { useMessage } from '@/hooks/web/useMessage';
  import { useDictionaryStore } from '@/store/modules/dictionary';
  import { getDictionaryItemColumns } from './data';
  import DictionaryItemFormModal from './DictionaryItemFormModal.vue';

  const { createMessage } = useMessage();
  const dictionaryStore = useDictionaryStore();
  let tempRecord: any = {};
  const rowKey = 'dictionaryItemId';
  const dictionaryTypeId = ref<number>(0);
  const dictionaryTypeCode = ref<string>('');
  const dictionaryTypeName = ref<string>('');
  const columns = ref<BasicColumn[]>([]);

  const [registerModel] = useModalInner((params) => {
    dictionaryTypeId.value = params.dictionaryTypeId;
    dictionaryTypeCode.value = params.dictionaryTypeCode;
    dictionaryTypeName.value = params.dictionaryTypeName;
    reload();
  });

  const [registerModal, { openModal, closeModal, setModalProps }] = useModal();
  const [registerTable, { reload, setLoading }] = useTable({
    rowKey,
    api: getDictionaryTypeItemListByIdApi,
    showIndexColumn: false,
    useSearchForm: false,
    pagination: false,
    bordered: true,
    immediate: false,
    actionColumn: {
      width: 260,
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
    },
    beforeFetch(params) {
      params.dictionaryTypeId = dictionaryTypeId.value;
    },
  });

  onMounted(() => {
    columns.value = getDictionaryItemColumns();
  });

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
      await deleteDictionaryItemByIdApi(record[rowKey]);
      createMessage.success('删除成功');
      reload();
      dictionaryStore.setDictionaryItemList(dictionaryTypeCode.value);
    } finally {
      setLoading(false);
    }
  }
  async function handleSuccess({ values, modalType }) {
    // 当新增或编辑成功之后，刷新表格数据，并关闭弹窗
    try {
      if (modalType === 'add') {
        await createDictionaryItemApi({ ...values, typeCode: dictionaryTypeCode.value });
        createMessage.success('添加成功');
        dictionaryStore.setDictionaryItemList(dictionaryTypeCode.value);
      } else {
        await updateDictionaryItemApi({
          ...values,
          [rowKey]: tempRecord[rowKey],
          typeCode: dictionaryTypeCode.value,
        });
        createMessage.success('编辑成功');
        dictionaryStore.setDictionaryItemList(dictionaryTypeCode.value);
      }
      reload();
      closeModal();
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }
</script>
