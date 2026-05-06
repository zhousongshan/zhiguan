<!--
  公司选择器弹窗组件
  ==================
  支持搜索、单选公司，回填数据
-->
<template>
  <BasicModal
    v-bind="$attrs"
    title="选择公司"
    width="680px"
    :show-ok-btn="true"
    @register="registerModal"
    @ok="handleConfirm"
  >
    <div class="company-selector">
      <!-- 搜索框 -->
      <AInput
        v-model:value="searchText"
        placeholder="请输入公司名称搜索"
        allow-clear
        @change="handleSearch"
      >
        <template #prefix>
          <SearchOutlined style="color: #bfbfbf" />
        </template>
      </AInput>

      <!-- 列表区域 -->
      <div class="company-list" :style="{ marginTop: '12px' }">
        <ASpin :spinning="loading">
          <div v-if="companyList.length === 0 && !loading" class="empty-tip"> 暂无数据 </div>
          <div
            v-for="item in companyList"
            :key="item.id"
            class="company-item"
            :class="{ 'company-item-selected': selectedId === item.id }"
            @click="handleSelect(item)"
          >
            <div class="company-radio">
              <span
                class="radio-dot"
                :class="{ 'radio-dot-active': selectedId === item.id }"
              ></span>
            </div>
            <div class="company-info">
              <div class="company-name">{{ item.name }}</div>
              <div class="company-meta">
                <span v-if="item.creditCode">{{ item.creditCode }}</span>
                <span v-if="item.companyType" style="margin-left: 12px">{{
                  item.companyType
                }}</span>
                <span v-if="item.establishDate" style="margin-left: 12px">{{
                  item.establishDate
                }}</span>
              </div>
            </div>
          </div>
          <div v-if="hasMore && companyList.length > 0" class="load-more-wrap">
            <AButton type="link" :loading="loadingMore" @click="handleLoadMore">加载更多</AButton>
          </div>
        </ASpin>
      </div>
    </div>

    <template #insertFooter>
      <span class="selected-count" style="float: left; line-height: 32px">
        已选 {{ selectedId ? 1 : 0 }} 项
      </span>
    </template>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import { Input as AInput, Spin as ASpin, Button as AButton } from 'ant-design-vue';
  import { SearchOutlined } from '@ant-design/icons-vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { searchParentCompanyPageApi } from '@/api/enterprise-archive';
  import type { ParentCompanyOption } from '@/api/enterprise-archive/model';

  const emit = defineEmits<{
    (e: 'success', data: ParentCompanyOption): void;
    (e: 'register', ...args: any[]): void;
  }>();

  const searchText = ref('');
  const loading = ref(false);
  const loadingMore = ref(false);
  const companyList = ref<ParentCompanyOption[]>([]);
  const current = ref(1);
  const size = ref(20);
  const total = ref(0);
  const hasMore = ref(false);
  const selectedId = ref<string>('');
  const selectedItem = ref<ParentCompanyOption | null>(null);

  const [registerModal, { closeModal }] = useModalInner(async () => {
    searchText.value = '';
    selectedId.value = '';
    selectedItem.value = null;
    await loadCompanyList(true);
  });

  async function loadCompanyList(reset = false) {
    if (reset) {
      current.value = 1;
      total.value = 0;
      hasMore.value = false;
      companyList.value = [];
    }
    loading.value = reset;
    loadingMore.value = !reset;
    try {
      const page = await searchParentCompanyPageApi({
        keyword: searchText.value || '',
        current: current.value,
        size: size.value,
      });
      const nextList = page.list || [];
      companyList.value = reset ? nextList : [...companyList.value, ...nextList];
      total.value = page.total || 0;
      hasMore.value = companyList.value.length < total.value;
    } catch {
      if (reset) {
        companyList.value = [];
      }
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  }

  function handleSearch() {
    loadCompanyList(true);
  }

  function handleLoadMore() {
    if (!hasMore.value || loadingMore.value) return;
    current.value += 1;
    loadCompanyList(false);
  }

  function handleSelect(item: ParentCompanyOption) {
    if (selectedId.value === item.id) {
      selectedId.value = '';
      selectedItem.value = null;
    } else {
      selectedId.value = item.id;
      selectedItem.value = item;
    }
  }

  function handleConfirm() {
    if (selectedItem.value) {
      emit('success', selectedItem.value);
    }
    closeModal();
  }
</script>

<style lang="less" scoped>
  .company-selector {
    min-height: 300px;
  }

  .company-list {
    max-height: 400px;
    overflow-y: auto;
  }

  .empty-tip {
    padding: 40px 0;
    color: #999;
    text-align: center;
  }

  .company-item {
    display: flex;
    align-items: center;
    padding: 10px 12px;
    transition: background-color 0.2s;
    border-radius: 4px;
    cursor: pointer;

    &:hover {
      background: #f5f5f5;
    }

    &-selected {
      background: #e6f7ff;

      &:hover {
        background: #e6f7ff;
      }
    }
  }

  .company-radio {
    flex-shrink: 0;
    margin-right: 12px;
  }

  .radio-dot {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 1px solid #d9d9d9;
    border-radius: 50%;

    &-active {
      border: 5px solid #1890ff;
    }
  }

  .company-info {
    flex: 1;
    overflow: hidden;
  }

  .company-name {
    color: #333;
    font-size: 14px;
    font-weight: 500;
  }

  .company-meta {
    margin-top: 2px;
    color: #999;
    font-size: 12px;
  }

  .selected-count {
    color: #999;
    font-size: 13px;
  }

  .load-more-wrap {
    display: flex;
    justify-content: center;
    padding: 8px 0 4px;
  }
</style>
