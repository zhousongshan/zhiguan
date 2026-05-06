<template>
  <ASpin :spinning="tabLoading" tip="加载中...">
    <div class="document-tab">
    <!-- 顶部第一行 -->
    <div class="toolbar-row">
      <div class="toolbar-left">
        <a-input-search
          v-model:value="keyword"
          placeholder="文档名称/文件关键字/所属企业名称法人/文档创建者等"
          style="width: 360px"
          @search="handleSearch"
        />
      </div>
      <div class="toolbar-right">
        <a-segmented v-model:value="viewMode" :options="viewModeOptions" size="small" />
        <a-button @click="filterExpanded = !filterExpanded">
          <template #icon><FilterOutlined /></template>
          {{ filterExpanded ? '收起筛选' : '展开筛选' }}
        </a-button>
        <a-button type="primary" @click="handleUpload">
          <template #icon><UploadOutlined /></template>
          上传文件
        </a-button>
      </div>
    </div>

    <!-- 顶部第二行（可展开/收起） -->
    <div class="filter-row" v-show="filterExpanded">
      <a-select
        v-model:value="filterParams.docType"
        placeholder="文档类型"
        style="width: 150px"
        allowClear
        :options="docTypeOptions"
        @change="handleSearch"
      />
      <a-range-picker
        v-model:value="filterParams.uploadDateRange"
        :placeholder="['上传开始日期', '上传结束日期']"
        style="width: 240px"
        @change="handleSearch"
      />
      <a-range-picker
        v-model:value="filterParams.modifyDateRange"
        :placeholder="['修改开始日期', '修改结束日期']"
        style="width: 240px"
        @change="handleSearch"
      />
    </div>

    <div class="document-layout">
      <!-- 左侧分类树 -->
      <div class="category-panel">
        <div class="panel-title">文件分类</div>
        <div class="category-list">
          <div
            v-for="category in categoryTree"
            :key="category.id"
            class="category-item"
            :class="{
              active: selectedCategoryId === category.id,
              'has-selected-child': isParentOfSelected(category),
              hovered: hoveredCategory?.id === category.id,
            }"
            @click="handleCategorySelect(category)"
            @mouseenter="handleCategoryHover(category)"
            @mouseleave="handleCategoryItemLeave"
          >
            <FolderOutlined class="folder-icon" />
            <span class="category-name">{{ category.name }}</span>
            <RightOutlined
              v-if="category.children && category.children.length > 0"
              class="arrow-icon"
            />
          </div>
        </div>

        <!-- 子分类悬浮展示（树状结构） -->
        <div
          class="subcategory-popup"
          v-if="hoveredCategory?.children && hoveredCategory.children.length > 0"
          @mouseenter="handlePopupMouseEnter"
          @mouseleave="handlePopupMouseLeave"
        >
          <div class="popup-content">
            <div class="popup-title">{{ hoveredCategory.name }}</div>
            <div class="subcategory-tree">
              <div v-for="sub in hoveredCategory.children" :key="sub.id" class="tree-node">
                <div
                  class="tree-item level-2"
                  :class="{
                    active: selectedCategoryId === sub.id,
                    'has-selected-child': isParentOfSelected(sub),
                  }"
                  @click="handleSubCategorySelect(sub)"
                >
                  <FolderOutlined class="folder-icon" />
                  <span class="item-name">{{ sub.name }}</span>
                </div>
                <div class="tree-children" v-if="sub.children && sub.children.length > 0">
                  <div
                    v-for="third in sub.children"
                    :key="third.id"
                    class="tree-item level-3"
                    :class="{ active: selectedCategoryId === third.id }"
                    @click="handleSubCategorySelect(third)"
                  >
                    <FolderOutlined class="folder-icon" />
                    <span class="item-name">{{ third.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧文件列表 -->
      <div class="file-panel">
        <!-- 列表视图 -->
        <div class="file-list" v-if="viewMode === 'list'">
          <a-table
            :dataSource="documentList"
            :columns="columns"
            :pagination="false"
            rowKey="id"
            size="small"
            tableLayout="fixed"
            :rowClassName="getRowClassName"
            :customRow="customRow"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'name'">
                <div class="file-name-cell">
                  <component
                    :is="getFileIcon((record as DocumentItem).fileType)"
                    class="file-icon"
                  />
                  <a
                    class="file-name"
                    :title="(record as DocumentItem).name"
                    @click="handlePreview(record as DocumentItem)"
                    >{{ (record as DocumentItem).name }}</a
                  >
                  <div
                    class="file-actions"
                    :class="{ visible: hoveredRowId === (record as DocumentItem).id }"
                  >
                    <a-tooltip title="分享">
                      <ShareAltOutlined @click.stop="handleShare(record as DocumentItem)" />
                    </a-tooltip>
                    <a-tooltip title="下载">
                      <DownloadOutlined @click.stop="handleDownload(record as DocumentItem)" />
                    </a-tooltip>
                  </div>
                </div>
              </template>
              <template v-if="column.dataIndex === 'size'">
                <span class="nowrap-cell">{{ formatFileSize((record as DocumentItem).size) }}</span>
              </template>
              <template v-if="column.dataIndex === 'modifyTime'">
                <span class="nowrap-cell">{{ (record as DocumentItem).modifyTime }}</span>
              </template>
            </template>
          </a-table>
        </div>

        <!-- 平铺视图（占位符） -->
        <div class="grid-view-placeholder" v-else>
          <a-empty description="平铺视图功能开发中" />
        </div>
      </div>
    </div>
  </div>
  </ASpin>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, h } from 'vue';
  import {
    InputSearch as AInputSearch,
    Button as AButton,
    Table as ATable,
    Select as ASelect,
    RangePicker as ARangePicker,
    Tooltip as ATooltip,
    Empty as AEmpty,
    Segmented as ASegmented,
    Spin as ASpin,
    message,
  } from 'ant-design-vue';
  import {
    UploadOutlined,
    FilterOutlined,
    UnorderedListOutlined,
    AppstoreOutlined,
    FolderOutlined,
    FilePdfOutlined,
    FileWordOutlined,
    FileExcelOutlined,
    FileImageOutlined,
    FileTextOutlined,
    PlayCircleOutlined,
    FileOutlined,
    AudioOutlined,
    ShareAltOutlined,
    DownloadOutlined,
    RightOutlined,
  } from '@ant-design/icons-vue';
  import { getDocumentCategoriesApi, getDocumentListApi } from '@/api/enterprise-archive';
  import {
    getTaskProgressApi,
    uploadExcelAsyncApi,
    uploadOcrAsyncApi,
  } from '@/api/asset-management-database/financial-database';
  import type { DocumentCategory, DocumentItem } from '@/api/enterprise-archive/model';

  interface Props {
    enterpriseId: string;
  }

  const props = defineProps<Props>();

  const tabLoading = ref(false);

  // 视图模式
  const viewMode = ref<'list' | 'grid'>('list');
  const viewModeOptions = [
    { label: h(UnorderedListOutlined), value: 'list' },
    { label: h(AppstoreOutlined), value: 'grid' },
  ];

  // 筛选展开状态
  const filterExpanded = ref(false);

  // 筛选参数
  const filterParams = reactive({
    docType: undefined as string | undefined,
    uploadDateRange: undefined as [string, string] | undefined,
    modifyDateRange: undefined as [string, string] | undefined,
  });

  // 文档类型选项
  const docTypeOptions = [
    { label: 'PDF文档', value: 'pdf' },
    { label: 'Word文档', value: 'doc' },
    { label: 'Excel表格', value: 'xls' },
    { label: '图片', value: 'image' },
    { label: '视频', value: 'video' },
    { label: '音频', value: 'audio' },
    { label: '文本文件', value: 'txt' },
  ];

  // 分类树
  const categoryTree = ref<DocumentCategory[]>([]);
  const selectedCategoryId = ref<string>('all');
  const selectedCategoryParentId = ref<string | null>(null); // 记录选中分类的父级ID
  const hoveredCategory = ref<DocumentCategory | null>(null);
  const popupHovered = ref(false);

  // 文件列表
  const documentList = ref<DocumentItem[]>([]);
  const keyword = ref('');
  const hoveredRowId = ref<string | null>(null);

  // 表格列
  const columns = [
    { title: '文件名', dataIndex: 'name' },
    { title: '大小', dataIndex: 'size', width: 110 },
    { title: '修改时间', dataIndex: 'modifyTime', width: 190 },
  ];
  const EXCEL_EXTS = ['.xlsx', '.xls'];
  const OCR_EXTS = ['.pdf', '.jpg', '.jpeg', '.png'];
  const FINANCIAL_UPLOAD_MESSAGE_KEY = 'financial-upload';

  // 获取行类名（斑马纹）
  function getRowClassName(_record: DocumentItem, index: number) {
    return index % 2 === 0 ? 'even-row' : 'odd-row';
  }

  // 自定义行属性（悬浮检测）
  function customRow(record: DocumentItem) {
    return {
      onMouseenter: () => {
        hoveredRowId.value = record.id;
      },
      onMouseleave: () => {
        hoveredRowId.value = null;
      },
    };
  }

  // 获取文件图标
  function getFileIcon(fileType: string) {
    const iconMap: Record<string, any> = {
      pdf: FilePdfOutlined,
      doc: FileWordOutlined,
      docx: FileWordOutlined,
      xls: FileExcelOutlined,
      xlsx: FileExcelOutlined,
      png: FileImageOutlined,
      jpg: FileImageOutlined,
      jpeg: FileImageOutlined,
      gif: FileImageOutlined,
      txt: FileTextOutlined,
      mp4: PlayCircleOutlined,
      avi: PlayCircleOutlined,
      mp3: AudioOutlined,
      wav: AudioOutlined,
    };
    return iconMap[fileType] || FileOutlined;
  }

  // 格式化文件大小
  function formatFileSize(size: number): string {
    if (size < 1024) return size + ' B';
    if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB';
    if (size < 1024 * 1024 * 1024) return (size / 1024 / 1024).toFixed(1) + ' MB';
    return (size / 1024 / 1024 / 1024).toFixed(1) + ' GB';
  }

  onMounted(async () => {
    tabLoading.value = true;
    try {
      await loadCategories();
      await loadDocuments({ silent: true });
    } finally {
      tabLoading.value = false;
    }
  });

  // 加载分类
  async function loadCategories() {
    const res = await getDocumentCategoriesApi({});
    // 在前端手动添加"全部文件"分类节点，选中时不传 edCategoryId 参数即可获取全部文件
    const allCategory: DocumentCategory = {
      id: 'all',
      name: '全部文件',
      children: [],
    };
    categoryTree.value = [allCategory, ...res];
  }

  // 加载文档列表
  async function loadDocuments(options?: { silent?: boolean }) {
    const silent = options?.silent === true;
    if (!silent) {
      tabLoading.value = true;
    }
    try {
      const res = await getDocumentListApi({
        enterpriseId: props.enterpriseId,
        categoryId: selectedCategoryId.value,
        keyword: keyword.value,
      });
      documentList.value = res;
    } finally {
      if (!silent) {
        tabLoading.value = false;
      }
    }
  }

  // 判断某个分类是否是当前选中分类的父级
  function isParentOfSelected(category: DocumentCategory): boolean {
    if (!selectedCategoryId.value || selectedCategoryId.value === category.id) return false;
    return checkIsParent(category, selectedCategoryId.value);
  }

  // 递归检查是否是父级
  function checkIsParent(parent: DocumentCategory, targetId: string): boolean {
    if (!parent.children) return false;
    for (const child of parent.children) {
      if (child.id === targetId) return true;
      if (checkIsParent(child, targetId)) return true;
    }
    return false;
  }

  // 延时器引用
  let hoverTimeout: ReturnType<typeof setTimeout> | null = null;

  // 处理一级分类悬浮
  function handleCategoryHover(category: DocumentCategory) {
    // 清除任何待执行的关闭操作
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      hoverTimeout = null;
    }
    hoveredCategory.value = category;
  }

  // 处理分类项鼠标离开（添加延时以允许移动到悬浮列表）
  function handleCategoryItemLeave() {
    hoverTimeout = setTimeout(() => {
      if (!popupHovered.value) {
        hoveredCategory.value = null;
      }
    }, 150);
  }

  // 处理悬浮列表鼠标进入
  function handlePopupMouseEnter() {
    // 清除延时关闭
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      hoverTimeout = null;
    }
    popupHovered.value = true;
  }

  // 处理悬浮列表鼠标离开
  function handlePopupMouseLeave() {
    popupHovered.value = false;
    hoveredCategory.value = null;
  }

  // 一级分类选择
  function handleCategorySelect(category: DocumentCategory) {
    selectedCategoryId.value = category.id;
    selectedCategoryParentId.value = null;
    loadDocuments();
  }

  // 子分类选择（二、三级）
  function handleSubCategorySelect(category: DocumentCategory) {
    selectedCategoryId.value = category.id;
    selectedCategoryParentId.value = hoveredCategory.value?.id || null;
    loadDocuments();
    // 不关闭悬浮面板，让用户看到选中状态
  }

  // 搜索
  function handleSearch() {
    loadDocuments();
  }

  // 上传
  async function handleUpload() {
    const selectedCategory = findCategoryById(categoryTree.value, selectedCategoryId.value);
    const isFinancialReport = ['财务报表', '年度财务报表（经审计）'].indexOf(selectedCategory?.name)>-1;
    if (!isFinancialReport) {
      message.warning('当前仅支持财务报表文件上传');
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls,.pdf,.jpg,.jpeg,.png';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      const isExcel = EXCEL_EXTS.includes(ext);
      const isOcr = OCR_EXTS.includes(ext);
      if (!isExcel && !isOcr) {
        message.error('仅支持上传 Excel、PDF、JPG、JPEG、PNG');
        return;
      }
      await uploadFinancialReportFile(file, isExcel);
    };
    input.click();
  }

  async function uploadFinancialReportFile(file: File, isExcel: boolean) {
    message.loading({
      content: '正在上传财务报表...',
      key: FINANCIAL_UPLOAD_MESSAGE_KEY,
      duration: 0,
    });
    try {
      const formData = new FormData();
      formData.append('files', file);
      formData.append('enterprise_id', props.enterpriseId);
      const taskId = isExcel ? await uploadExcelAsyncApi(formData) : await uploadOcrAsyncApi(formData);
      // 上传接口有响应后立即隐藏提示，后续仅后台轮询
     setTimeout(() => {
      message.destroy(FINANCIAL_UPLOAD_MESSAGE_KEY);
     }, 1000);
      if (!taskId) {
        message.error({ content: '上传失败：未获取到任务ID', key: FINANCIAL_UPLOAD_MESSAGE_KEY });
        return;
      }
      const done = await pollTaskUntilDone(taskId);
      if (done) {
        message.success({ content: '财务报表上传并解析完成', key: FINANCIAL_UPLOAD_MESSAGE_KEY });
        await loadDocuments({ silent: true });
      }
    } catch {
      message.destroy(FINANCIAL_UPLOAD_MESSAGE_KEY);
      message.error({ content: '上传失败，请稍后重试', key: FINANCIAL_UPLOAD_MESSAGE_KEY });
    }
  }

  async function pollTaskUntilDone(taskId: string): Promise<boolean> {
    const maxPollCount = 120; // 最长约 4 分钟
    for (let i = 0; i < maxPollCount; i++) {
      const result = await getTaskProgressApi(taskId);
      if (!result) {
        await delay(10000);
        continue;
      }
      if (result.status === 'SUCCESS') {
        return true;
      }
      if (result.errorMessage || result.status !== 'RUNNING') {
        message.error(result.errorMessage || '解析任务失败');
        return false;
      }
      await delay(10000);
    }
    message.error('解析超时，请稍后在列表中查看结果');
    return false;
  }

  function delay(ms: number) {
    return new Promise<void>((resolve) => {
      window.setTimeout(() => resolve(), ms);
    });
  }

  function findCategoryById(list: DocumentCategory[], id: string): DocumentCategory | null {
    for (const item of list) {
      if (item.id === id) return item;
      if (item.children?.length) {
        const found = findCategoryById(item.children, id);
        if (found) return found;
      }
    }
    return null;
  }

  // 预览
  function handlePreview(record: DocumentItem) {
    if (!record.url) {
      message.error('文档预览地址无效');
      return;
    }
    // 预览入口统一走后端返回的文档地址
    window.open(record.url, '_blank');
  }

  // 分享
  function handleShare(record: DocumentItem) {
    message.info('分享功能开发中');
    console.log('Share:', record);
  }

  // 下载
  async function handleDownload(record: DocumentItem) {
    if (!record.url) {
      message.error('文件下载地址无效');
      return;
    }

    try {
      const response = await fetch(record.url);
      if (!response.ok) {
        throw new Error(`下载失败: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = record.name || 'download';
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement('a');
      link.href = record.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.append(link);
      link.click();
      link.remove();
      message.warning('当前环境限制直接下载，已为你打开文件地址');
    }
  }
</script>

<style lang="less" scoped>
  .document-tab {
    .toolbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;

      .toolbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    }

    .filter-row {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
      padding: 12px;
      border-radius: 4px;
      background: #fafafa;
    }

    .document-layout {
      display: flex;
      gap: 16px;
      min-width: 0;
      min-height: 500px;

      .category-panel {
        position: relative;
        flex-shrink: 0;
        width: 200px;
        padding: 16px;
        border-radius: 8px;
        background: #fafafa;

        .panel-title {
          margin-bottom: 12px;
          color: #262626;
          font-size: 15px;
          font-weight: 600;
        }

        .category-list {
          .category-item {
            display: flex;
            align-items: center;
            margin-bottom: 4px;
            padding: 8px 12px;
            transition: background-color 0.2s;
            border-radius: 4px;
            cursor: pointer;
            gap: 8px;

            &:hover,
            &.hovered {
              background-color: #f0f0f0;
            }

            &.active {
              background-color: #e6f7ff;
              color: #1890ff;

              .folder-icon {
                color: #1890ff;
              }
            }

            &.has-selected-child {
              background-color: #e6f7ff;
              color: #1890ff;

              .folder-icon {
                color: #1890ff;
              }
            }

            .folder-icon {
              color: #faad14;
            }

            .category-name {
              flex: 1;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .arrow-icon {
              color: #8c8c8c;
              font-size: 10px;
            }
          }
        }

        .subcategory-popup {
          position: absolute;
          z-index: 1000;
          top: 0;
          left: 100%;
          min-width: 280px;
          height: 100%;
          margin-left: 8px;

          .popup-content {
            height: 100%;
            padding: 16px;
            overflow: auto;
            border-radius: 8px;
            background: #fff;
            box-shadow: 0 2px 8px rgb(0 0 0 / 15%);

            .popup-title {
              margin-bottom: 12px;
              padding-bottom: 8px;
              border-bottom: 1px solid #f0f0f0;
              color: #262626;
              font-weight: 500;
            }

            .subcategory-tree {
              .tree-node {
                margin-bottom: 4px;

                .tree-item {
                  display: flex;
                  align-items: center;
                  padding: 6px 8px;
                  transition: all 0.2s;
                  border-radius: 4px;
                  cursor: pointer;
                  gap: 6px;

                  .folder-icon {
                    color: #faad14;
                    font-size: 14px;
                  }

                  .item-name {
                    flex: 1;
                    color: #595959;
                  }

                  &:hover {
                    background: #f5f5f5;
                  }

                  &.active {
                    background: #e6f7ff;
                    color: #1890ff;

                    .item-name {
                      color: #1890ff;
                    }

                    .folder-icon {
                      color: #1890ff;
                    }
                  }

                  &.has-selected-child {
                    .item-name {
                      color: #1890ff;
                    }

                    .folder-icon {
                      color: #1890ff;
                    }
                  }

                  &.level-2 {
                    font-weight: 500;
                  }
                }

                .tree-children {
                  margin-top: 2px;
                  padding-left: 20px;

                  .tree-item.level-3 {
                    font-weight: 400;
                  }
                }
              }
            }
          }
        }
      }

      .file-panel {
        flex: 1;
        min-width: 480px;
        overflow: auto;

        .file-list {
          :deep(.ant-table) {
            .even-row {
              background: #fafafa;
            }

            .odd-row {
              background: #fff;
            }

            .ant-table-cell {
              white-space: nowrap;
            }
          }

          .file-name-cell {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 128px;

            .file-icon {
              flex-shrink: 0;
              color: #1890ff;
              font-size: 18px;
            }

            .file-name {
              display: block;
              flex: 1;
              min-width: 0;
              overflow: hidden;
              color: #262626;
              text-overflow: ellipsis;
              white-space: nowrap;
              cursor: pointer;

              &:hover {
                color: #1890ff;
              }
            }

            .file-actions {
              display: flex;
              flex-shrink: 0;
              justify-content: flex-end;
              min-width: 44px;
              gap: 12px;
              margin-left: auto;
              transition: opacity 0.2s;
              opacity: 0;
              color: #1890ff;

              &.visible {
                opacity: 1;
              }

              .anticon {
                cursor: pointer;

                &:hover {
                  color: #40a9ff;
                }
              }
            }
          }

          .nowrap-cell {
            display: inline-block;
            white-space: nowrap;
          }
        }

        .grid-view-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 400px;
          border: 1px dashed #d9d9d9;
          border-radius: 8px;
          background: #fafafa;
        }
      }
    }
  }
</style>
