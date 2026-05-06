<!--
  人员选择器弹窗组件
  ==================
  支持最近联系、行政组织两个Tab，支持搜索、单选人员
-->
<template>
  <BasicModal
    v-bind="$attrs"
    title="选择"
    width="900px"
    :show-ok-btn="true"
    @register="registerModal"
    @ok="handleConfirm"
  >
    <div class="user-selector">
      <!-- 全局搜索 -->
      <AInput
        v-model:value="globalSearchText"
        placeholder="搜索人员"
        allow-clear
        style="margin-bottom: 12px"
      >
        <template #prefix>
          <SearchOutlined style="color: #bfbfbf" />
        </template>
      </AInput>

      <!-- Tabs -->
      <ATabs v-model:activeKey="activeTab">
        <!-- 最近联系 Tab -->
        <ATabPane key="recent" tab="最近联系">
          <div class="tab-content">
            <div class="person-list">
              <div
                v-for="person in filteredRecentContacts"
                :key="person.id"
                class="person-item"
                @click="handleSelectPerson(person)"
              >
                <div class="person-radio">
                  <span
                    class="radio-dot"
                    :class="{ 'radio-dot-active': selectedPersonId === person.id }"
                  ></span>
                </div>
                <div class="person-avatar">
                  {{ person.name.charAt(0) }}
                </div>
                <div class="person-info">
                  <div class="person-name">{{ person.name }}</div>
                  <div class="person-org">{{ person.orgPath }}</div>
                </div>
              </div>
              <div v-if="filteredRecentContacts.length === 0" class="empty-tip">
                暂无最近联系人
              </div>
            </div>
          </div>
        </ATabPane>

        <!-- 行政组织 Tab -->
        <ATabPane key="organization" tab="行政组织">
          <div class="tab-content">
            <!-- 面包屑和排序 -->
            <div class="org-top-bar">
              <div class="breadcrumb">
                <span v-for="(crumb, idx) in breadcrumbs" :key="crumb.id" class="breadcrumb-item">
                  <span
                    class="breadcrumb-link"
                    :class="{ 'breadcrumb-link-active': idx === breadcrumbs.length - 1 }"
                    @click="handleBreadcrumbClick(crumb, idx)"
                  >
                    {{ crumb.name }}
                  </span>
                  <span v-if="idx < breadcrumbs.length - 1" class="breadcrumb-separator">/</span>
                </span>
              </div>
              <ASelect
                v-model:value="sortRule"
                size="small"
                style="width: 100px"
                :options="[
                  { label: '默认排序', value: 'default' },
                  { label: '按姓名', value: 'name' },
                ]"
              />
            </div>

            <!-- 左右分栏 -->
            <div class="org-main">
              <!-- 左侧树 -->
              <div class="org-tree-panel">
                <AInput
                  v-model:value="orgSearchText"
                  placeholder="搜索组织"
                  size="small"
                  allow-clear
                  style="margin-bottom: 8px"
                >
                  <template #prefix>
                    <SearchOutlined style="color: #bfbfbf" />
                  </template>
                </AInput>
                <ATree
                  v-if="organizationTree.length > 0"
                  :tree-data="organizationTree as any"
                  :field-names="{ title: 'name', key: 'id', children: 'children' }"
                  :selected-keys="selectedDeptKeys"
                  @select="handleDeptSelect as any"
                />
              </div>

              <!-- 右侧人员列表 -->
              <div class="org-list-panel">
                <ASpin :spinning="deptMembersLoading">
                  <div class="person-list">
                    <div
                      v-for="person in filteredDeptMembers"
                      :key="person.id"
                      class="person-item"
                      @click="handleSelectPerson(person)"
                    >
                      <div class="person-radio">
                        <span
                          class="radio-dot"
                          :class="{ 'radio-dot-active': selectedPersonId === person.id }"
                        ></span>
                      </div>
                      <div class="person-avatar">
                        {{ person.name.charAt(0) }}
                      </div>
                      <div class="person-info">
                        <div class="person-name">{{ person.name }}</div>
                        <div class="person-org">{{ person.orgPath }}</div>
                      </div>
                    </div>
                    <div
                      v-if="filteredDeptMembers.length === 0 && !deptMembersLoading"
                      class="empty-tip"
                    >
                      {{ selectedDeptKeys.length > 0 ? '该部门暂无人员' : '请在左侧选择部门' }}
                    </div>
                  </div>
                </ASpin>
              </div>
            </div>
          </div>
        </ATabPane>
      </ATabs>
    </div>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { ref, computed } from 'vue';
  import {
    Input as AInput,
    Tabs as ATabs,
    Spin as ASpin,
    Select as ASelect,
    Tree as ATree,
  } from 'ant-design-vue';
  import { SearchOutlined } from '@ant-design/icons-vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import {
    getRecentContactsApi,
    getOrganizationTreeApi,
    getDepartmentMembersApi,
  } from '@/api/enterprise-archive';
  import type { PersonOption, OrganizationNode } from '@/api/enterprise-archive/model';

  const ATabPane = ATabs.TabPane;

  const emit = defineEmits<{
    (e: 'success', data: PersonOption): void;
    (e: 'register', ...args: any[]): void;
  }>();

  const globalSearchText = ref('');
  const activeTab = ref('recent');
  const sortRule = ref('default');
  const orgSearchText = ref(''); /* TODO: 组织树搜索过滤待后端接口支持后实现 */

  // 最近联系人
  const recentContacts = ref<PersonOption[]>([]);
  const selectedPersonId = ref<string>('');
  const selectedPerson = ref<PersonOption | null>(null);

  // 组织架构
  const organizationTree = ref<OrganizationNode[]>([]);
  const selectedDeptKeys = ref<string[]>([]);
  const deptMembers = ref<PersonOption[]>([]);
  const deptMembersLoading = ref(false);
  const breadcrumbs = ref<{ id: string; name: string }[]>([]);

  const filteredRecentContacts = computed(() => {
    if (!globalSearchText.value) return recentContacts.value;
    const keyword = globalSearchText.value.toLowerCase();
    return recentContacts.value.filter((p) => p.name.toLowerCase().includes(keyword));
  });

  const filteredDeptMembers = computed(() => {
    let list = deptMembers.value;
    if (globalSearchText.value) {
      const keyword = globalSearchText.value.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(keyword));
    }
    /* TODO: 排序规则（sortRule）待后端接口支持后实现实际排序逻辑 */
    if (sortRule.value === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'));
    }
    return list;
  });

  const [registerModal, { closeModal }] = useModalInner(async () => {
    selectedPersonId.value = '';
    selectedPerson.value = null;
    activeTab.value = 'recent';
    globalSearchText.value = '';
    orgSearchText.value = '';
    breadcrumbs.value = [];
    deptMembers.value = [];
    selectedDeptKeys.value = [];

    try {
      const [contacts, tree] = await Promise.all([
        getRecentContactsApi(),
        getOrganizationTreeApi(),
      ]);
      recentContacts.value = contacts;
      organizationTree.value = tree;
    } catch {
      recentContacts.value = [];
      organizationTree.value = [];
    }
  });

  function handleSelectPerson(person: PersonOption) {
    if (selectedPersonId.value === person.id) {
      selectedPersonId.value = '';
      selectedPerson.value = null;
    } else {
      selectedPersonId.value = person.id;
      selectedPerson.value = person;
    }
  }

  async function handleDeptSelect(keys: string[], info: any) {
    selectedDeptKeys.value = keys;
    if (keys.length > 0) {
      // 更新面包屑
      const node = info.node;
      updateBreadcrumbs(node);

      // 加载部门成员
      deptMembersLoading.value = true;
      try {
        const members = await getDepartmentMembersApi({ departmentId: keys[0] });
        deptMembers.value = members;
      } catch {
        deptMembers.value = [];
      } finally {
        deptMembersLoading.value = false;
      }
    }
  }

  function updateBreadcrumbs(node: any) {
    const targetId = node.key || node.id;
    // 在原始树数据中查找路径，避免依赖 ATree 内部 parent 属性
    function findPath(
      nodes: OrganizationNode[],
      id: string,
      current: { id: string; name: string }[],
    ): { id: string; name: string }[] | null {
      for (const n of nodes) {
        const next = [...current, { id: n.id, name: n.name }];
        if (n.id === id) return next;
        if (n.children?.length) {
          const found = findPath(n.children, id, next);
          if (found) return found;
        }
      }
      return null;
    }
    breadcrumbs.value = findPath(organizationTree.value, targetId, []) || [];
  }

  function handleBreadcrumbClick(crumb: { id: string; name: string }, idx: number) {
    if (idx < breadcrumbs.value.length - 1) {
      selectedDeptKeys.value = [crumb.id];
      breadcrumbs.value = breadcrumbs.value.slice(0, idx + 1);
    }
  }

  function handleConfirm() {
    if (selectedPerson.value) {
      emit('success', selectedPerson.value);
    }
    closeModal();
  }
</script>

<style lang="less" scoped>
  .user-selector {
    min-height: 400px;
  }

  .tab-content {
    min-height: 360px;
  }

  .person-list {
    max-height: 320px;
    overflow-y: auto;
  }

  .person-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    transition: background-color 0.2s;
    border-radius: 4px;
    cursor: pointer;

    &:hover {
      background: #f5f5f5;
    }
  }

  .person-radio {
    flex-shrink: 0;
    margin-right: 10px;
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

  .person-avatar {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    margin-right: 10px;
    border-radius: 50%;
    background: #1890ff;
    color: #fff;
    font-size: 14px;
  }

  .person-info {
    flex: 1;
    overflow: hidden;
  }

  .person-name {
    color: #333;
    font-size: 14px;
  }

  .person-org {
    margin-top: 2px;
    overflow: hidden;
    color: #999;
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .empty-tip {
    padding: 40px 0;
    color: #999;
    text-align: center;
  }

  .org-top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .breadcrumb {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    font-size: 13px;
  }

  .breadcrumb-link {
    color: #1890ff;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }

    &-active {
      color: #333;
      cursor: default;

      &:hover {
        text-decoration: none;
      }
    }
  }

  .breadcrumb-separator {
    margin: 0 4px;
    color: #ccc;
  }

  .org-main {
    display: flex;
    gap: 16px;
    min-height: 300px;
  }

  .org-tree-panel {
    flex-shrink: 0;
    width: 260px;
    max-height: 320px;
    padding: 8px;
    overflow-y: auto;
    border: 1px solid #f0f0f0;
    border-radius: 4px;
  }

  .org-list-panel {
    flex: 1;
    padding: 8px;
    border: 1px solid #f0f0f0;
    border-radius: 4px;
  }
</style>
