<template>
  <BasicModal
    v-bind="$attrs"
    width="800px"
    :title="getTitle"
    :show-ok-btn="modalType !== 'preview'"
    :body-style="{ maxHeight: 'calc(80vh - 120px)', overflowY: 'auto' }"
    :destroy-on-close="true"
    @register="registerModel"
    @ok="handleSubmit"
  >
    <BasicForm :schemas="schemas" @register="registerForm">
      <template #menuIdList="{ model }">
        <div class="max-h-[40vh] overflow-y-auto">
          <Tree
            :tree-data="menuList"
            v-model:checkedKeys="model.menuIdList"
            :checkable="true"
            :fieldNames="{ key: 'menuId', title: 'menuName', children: 'children' }"
          />
        </div>
      </template>
    </BasicForm>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted } from 'vue';
  import { Tree } from 'ant-design-vue';

  import { BasicForm, FormSchema, useForm } from '@/components/Form/index';
  import { BasicModal, useModalInner } from '@/components/Modal';

  import { getFormSchema, getPreviewSchema } from './data';
  import { getMenuTreeApi, Menu } from '@/api/sys/menu';

  const emit = defineEmits(['register', 'success']);

  const menuIdToParentId = ref<Record<number, number>>({});
  const menuList = ref<Menu[]>([]);
  const modalType = ref<string>('add');
  const schemas = ref<FormSchema[]>([]);
  const getTitle = computed(() => {
    return {
      add: '添加',
      edit: '编辑',
      preview: '预览',
    }[modalType.value];
  });

  onMounted(async () => {});

  const [registerForm, { validate, resetFields, setFieldsValue, clearValidate }] = useForm({
    labelWidth: 90,
    showActionButtonGroup: false,
  });

  const [registerModel, { setModalProps }] = useModalInner(async (params) => {
    modalType.value = params.modalType;

    if (modalType.value === 'preview') {
      schemas.value = getPreviewSchema();
      clearValidate();
    } else {
      schemas.value = getFormSchema();
    }

    // 当不是新增时，编辑和预览都需要回显数据
    if (modalType.value !== 'add') {
      setFieldsValue({
        ...params.record,
      });
    } else {
      resetFields();
    }
    try {
      setModalProps({ loading: true });
      const res = await getMenuTreeApi({
        disabled: 0,
      });
      getMenuIdToParentId(res);
      menuList.value = res;
    } finally {
      setModalProps({ loading: false });
    }
  });

  async function getMenuIdToParentId(list: Menu[]) {
    list.forEach((item) => {
      menuIdToParentId.value[item.menuId] = item.parentId;
      if (item.children) {
        getMenuIdToParentId(item.children);
      }
    });
  }

  // function findParentId(id: number) {
  //   const parentIdList: number[] = [id];
  //   if (menuIdToParentId.value[id]) {
  //     parentIdList.push(...findParentId(menuIdToParentId.value[id]));
  //   }

  //   return parentIdList;
  // }

  async function handleSubmit() {
    // 在这里把参数的格式处理好，在外部调用直接使用就行
    const values = await validate();
    // 原本是用 ApiTreeSelect 组件，该组件不会返回父级节点 Id 所以需要手动处理，后面开发 Tree 组件就不存在问题，因此不再需要特殊处理
    // values.menuIdList = values.menuIdList.reduce((acc, item) => {
    //   acc.push(...findParentId(item));
    //   return acc;
    // }, []);
    // values.menuIdList = [...new Set(values.menuIdList)].filter((item) => item != 0);

    setModalProps({ confirmLoading: true });
    emit('success', { values, modalType: modalType.value });
  }
</script>
