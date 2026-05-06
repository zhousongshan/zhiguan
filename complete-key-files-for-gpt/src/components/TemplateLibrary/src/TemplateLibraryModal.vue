<!--
  模板库弹窗组件
  ================
  用于在列表页面选择模板，创建新的记录
-->
<template>
  <BasicModal
    v-bind="$attrs"
    @register="registerModal"
    @open-change="handleOpenChange"
    width="900px"
    :showOkBtn="false"
    :showCancelBtn="false"
    :canFullscreen="false"
    :closable="false"
    :footer="null"
    wrapClassName="template-library-modal-wrap"
  >
    <div class="template-library-content">
      <!-- 左侧分类侧边栏 -->
      <div class="category-sidebar">
        <div class="sidebar-header">
          <span class="sidebar-title">模板库</span>
          <ADropdown :trigger="['click']">
            <AButton type="text" size="small" class="more-btn">
              <template #icon><EllipsisOutlined /></template>
            </AButton>
            <template #overlay>
              <AMenu @click="handleMenuClick">
                <!-- TODO: 后续添加更多操作项 -->
                <AMenuItem key="placeholder">占位选项</AMenuItem>
              </AMenu>
            </template>
          </ADropdown>
        </div>
        <div class="category-list">
          <div
            v-for="category in categories"
            :key="category.id"
            :class="['category-item', { active: selectedCategoryId === category.id }]"
            @click="handleCategorySelect(category.id)"
          >
            <span class="category-name">{{ category.name }}</span>
            <span class="category-count">{{ category.count }}</span>
          </div>
        </div>
      </div>

      <!-- 右侧模板列表区 -->
      <div class="template-list-area">
        <!-- 顶部工具栏 -->
        <div class="filter-bar">
          <div class="filter-bar-right">
            <AInputSearch
              v-model:value="templateSearchValue"
              placeholder="搜索模板名称"
              class="template-search"
              @search="handleTemplateSearch"
            />
            <AButton @click="handleAddTemplate">
              <template #icon><PlusOutlined /></template>
              新增模板
            </AButton>
          </div>
        </div>

        <!-- 模板卡片网格 -->
        <div class="template-cards" v-loading="loading">
          <div v-if="templateList.length === 0" class="empty-state">
            <AEmpty description="暂无模板" />
          </div>
          <div v-else class="card-grid">
            <div
              v-for="template in templateList"
              :key="template.id"
              class="template-card"
              @click="handleUseTemplate(template)"
            >
              <!-- 卡片头部：蓝色文档图标 + 标题 + 收藏星号 -->
              <div class="card-header">
                <div class="card-header-left">
                  <FileTextOutlined :style="{ color: '#1890ff', fontSize: '16px' }" />
                  <ATooltip :title="template.name" placement="topLeft">
                    <span class="template-name">{{ template.name }}</span>
                  </ATooltip>
                </div>
                <div class="favorite-btn" @click.stop="handleToggleFavorite(template)">
                  <StarFilled
                    v-if="template.isFavorite"
                    :style="{ color: '#fadb14', fontSize: '16px' }"
                  />
                  <StarOutlined v-else :style="{ color: '#d9d9d9', fontSize: '16px' }" />
                </div>
              </div>

              <!-- 卡片主体：图片占位区域 -->
              <div class="card-cover">
                <img
                  v-if="template.thumbnail"
                  :src="template.thumbnail"
                  :alt="template.name"
                  @error="handleImageError"
                />
                <div v-else class="cover-placeholder">
                  <FileTextOutlined :style="{ color: '#bfbfbf', fontSize: '36px' }" />
                </div>
              </div>

              <!-- 卡片底部：时间信息 -->
              <div class="card-footer">
                {{ formatTimeLabel(template) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </BasicModal>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import {
    PlusOutlined,
    StarOutlined,
    StarFilled,
    FileTextOutlined,
    EllipsisOutlined,
  } from '@ant-design/icons-vue';
  import { Empty, Button, Input, Dropdown, Menu, Tooltip } from 'ant-design-vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { useMessage } from '@/hooks/web/useMessage';
  import {
    getTemplateCategoriesApi,
    getTemplateListApi,
    toggleTemplateFavoriteApi,
  } from '@/api/template-library';
  import type { TemplateCategory, TemplateItem } from '@/api/template-library/model';

  const AButton = Button;
  const AEmpty = Empty;
  const AInputSearch = Input.Search;
  const ADropdown = Dropdown;
  const AMenu = Menu;
  const AMenuItem = Menu.Item;
  const ATooltip = Tooltip;

  const emit = defineEmits<{
    (e: 'select', template: TemplateItem): void;
    (e: 'register', ...args: any[]): void;
  }>();

  const { createMessage } = useMessage();

  // 状态
  const loading = ref(false);
  const categories = ref<TemplateCategory[]>([]);
  const templateList = ref<TemplateItem[]>([]);
  const selectedCategoryId = ref('all');
  const templateSearchValue = ref('');

  // 注册弹窗
  const [registerModal, { closeModal }] = useModalInner(() => {
    loadCategories();
    loadTemplates();
  });

  // 监听弹窗打开状态变化
  function handleOpenChange(open: boolean) {
    if (open) {
      loadCategories();
      loadTemplates();
    }
  }

  // 加载分类
  async function loadCategories() {
    try {
      const data = await getTemplateCategoriesApi();
      categories.value = data;
    } catch (error) {
      console.error('加载模板分类失败', error);
    }
  }

  // 加载模板列表
  async function loadTemplates() {
    loading.value = true;
    try {
      const result = await getTemplateListApi({
        categoryId: selectedCategoryId.value,
        keyword: templateSearchValue.value,
      });
      templateList.value = result.list;
    } catch (error) {
      console.error('加载模板列表失败', error);
    } finally {
      loading.value = false;
    }
  }

  // 选择分类
  function handleCategorySelect(categoryId: string) {
    selectedCategoryId.value = categoryId;
    loadTemplates();
  }

  // 模板搜索
  function handleTemplateSearch() {
    loadTemplates();
  }

  // 切换收藏
  async function handleToggleFavorite(template: TemplateItem) {
    try {
      await toggleTemplateFavoriteApi({
        id: template.id,
        isFavorite: !template.isFavorite,
      });
      template.isFavorite = !template.isFavorite;
      createMessage.success(template.isFavorite ? '已收藏' : '已取消收藏');
    } catch (error) {
      createMessage.error('操作失败');
    }
  }

  // 使用模板
  function handleUseTemplate(template: TemplateItem) {
    closeModal();
    emit('select', template);
  }

  // 添加模板
  function handleAddTemplate() {
    /* TODO: 实现添加模板功能 */
    createMessage.info('需求确认中');
  }

  // 侧边栏更多菜单点击
  function handleMenuClick(info: { key: string | number }) {
    /* TODO: 实现更多操作项功能 */
    createMessage.info(`点击了: ${info.key}`);
  }

  // 格式化时间标签
  function formatTimeLabel(template: TemplateItem): string {
    const timeStr = template.updateTime || template.createTime;
    if (!timeStr) return '';
    const date = new Date(timeStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    if (template.updateTime && template.updateTime !== template.createTime) {
      return `修改于 ${month}月${day}日`;
    }
    return `创建于 ${month}月${day}日`;
  }

  // 图片加载失败处理
  function handleImageError(e: Event) {
    const target = e.target as HTMLImageElement;
    target.style.display = 'none';
    // 显示同级的占位元素
    const parent = target.parentElement;
    if (parent) {
      const placeholder = document.createElement('div');
      placeholder.className = 'cover-placeholder';
      placeholder.style.cssText =
        'display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#f7f8fa;';
      placeholder.innerHTML =
        '<span style="color: #bfbfbf; font-size: 36px;" role="img" aria-label="file-text" class="anticon anticon-file-text"><svg viewBox="64 64 896 896" focusable="false" data-icon="file-text" width="1em" height="1em" fill="currentColor"><path d="M854.6 288.6L639.4 73.4c-6-6-14.1-9.4-22.6-9.4H192c-17.7 0-32 14.3-32 32v832c0 17.7 14.3 32 32 32h640c17.7 0 32-14.3 32-32V311.3c0-8.5-3.4-16.7-9.4-22.7zM790.2 326H602V137.8L790.2 326zm1.8 562H232V136h302v216a42 42 0 0042 42h216v494zM504 618H320c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8h184c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8zM312 490v48c0 4.4 3.6 8 8 8h384c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8H320c-4.4 0-8 3.6-8 8z"></path></svg></span>';
      parent.appendChild(placeholder);
    }
  }

  onMounted(() => {
    // 初始化时不加载，等弹窗打开时加载
  });
</script>

<style lang="less">
  .template-library-modal-wrap {
    .ant-modal-header {
      display: none !important;
    }

    .ant-modal-footer {
      display: none !important;
    }

    .scrollbar__wrap,
    .scrollbar__wrap--hidden-default {
      margin-bottom: 0 !important;
    }
  }
</style>

<style lang="less" scoped>
  .template-library-content {
    display: flex;
    height: 520px;
    gap: 16px;
  }

  .category-sidebar {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    width: 180px;
    padding-right: 12px;
    border-right: 1px solid #f0f0f0;

    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      padding: 0 4px;

      .sidebar-title {
        color: #262626;
        font-size: 16px;
        font-weight: 700;
      }

      .more-btn {
        color: #8c8c8c;

        &:hover {
          color: #262626;
        }
      }
    }

    .category-list {
      flex: 1;
      overflow-y: auto;

      .category-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
        transition: all 0.2s;
        border-radius: 6px;
        font-size: 14px;
        cursor: pointer;

        &:hover {
          background-color: #f5f5f5;
        }

        &.active {
          background-color: #e6f4ff;
          color: #1890ff;
          font-weight: 500;
        }

        .category-name {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .category-count {
          margin-left: 8px;
          color: #8c8c8c;
          font-size: 12px;
        }
      }
    }
  }

  .template-list-area {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;

    .filter-bar {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 16px;

      .filter-bar-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .template-search {
        width: 220px;
      }
    }

    .template-cards {
      flex: 1;
      overflow-y: auto;

      .empty-state {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
      }

      .card-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;

        @media (max-width: 1200px) {
          grid-template-columns: repeat(3, 1fr);
        }

        @media (max-width: 900px) {
          grid-template-columns: repeat(2, 1fr);
        }
      }
    }
  }

  .template-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    transition: all 0.2s;
    border: 1px solid #e8e8e8;
    border-radius: 4px;
    background: #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 6%);
    cursor: pointer;

    &:hover {
      border-color: #69b1ff;
      box-shadow: 0 2px 8px rgb(24 144 255 / 20%);
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 12px 8px;
      overflow: hidden;

      .card-header-left {
        display: flex;
        flex: 1;
        align-items: center;
        min-width: 0;
        gap: 8px;

        .template-name {
          overflow: hidden;
          color: #262626;
          font-size: 14px;
          font-weight: 500;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .favorite-btn {
        flex-shrink: 0;
        transition: transform 0.2s;
        line-height: 1;
        cursor: pointer;

        &:hover {
          transform: scale(1.15);
        }
      }
    }

    .card-cover {
      position: relative;
      margin: 0 12px;
      overflow: hidden;
      border-radius: 4px;
      background: #f7f8fa;
      aspect-ratio: 1 / 1;

      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .cover-placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        background: #f7f8fa;
      }
    }

    .card-footer {
      padding: 8px 12px 12px;
      color: #8c8c8c;
      font-size: 12px;
    }
  }
</style>
