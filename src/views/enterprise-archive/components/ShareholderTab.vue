<template>
  <ASpin :spinning="tabLoading" tip="加载中...">
    <div class="shareholder-tab">
    <!-- 股东信息 -->
    <div class="section">
      <!-- <div class="section-title">股东信息</div> -->
      <a-table
        :dataSource="shareholderList"
        :columns="shareholderColumns"
        :pagination="false"
        rowKey="id"
        bordered
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <!-- 股东名称列 -->
          <template v-if="column.dataIndex === 'name'">
            <div>
              <span class="shareholder-name">{{ record.name }}</span>
              <!-- <a-tag v-if="record.isOurs" color="blue" class="ours-tag">我方</a-tag> -->
            </div>
          </template>
          <!-- 认缴资本列 -->
          <template v-if="column.dataIndex === 'subscribedCapital'">
            <span>{{ record.subscribedCapital }}{{ record.capitalUnit || '万元' }}</span>
          </template>
          <!-- 持股比例列 -->
          <template v-if="column.dataIndex === 'shareholdingRatio'">
            <span>{{ record.shareholdingRatio }}%</span>
          </template>
          <!-- 委派董监高列 -->
          <template v-if="column.dataIndex === 'directors'">
            <div class="directors-list">
              <div v-for="(director, index) in record.directors" :key="index" class="director-item">
                <div class="director-avatar">
                  {{ getFirstChar(director.name) }}
                </div>
                <div class="director-info">
                  <div class="director-name-row">
                    <span class="director-name">{{ director.name }}</span>
                    <span v-if="director.isLegalPerson" class="legal-person-tag">法人</span>
                  </div>
                  <div class="director-role">{{ director.role }}</div>
                </div>
              </div>
            </div>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 股东变更历史 -->
    <div class="section">
      <div class="section-title">股东变更历史</div>
      <a-table
        :dataSource="changeHistoryList"
        :columns="changeHistoryColumns"
        :pagination="changeHistoryPagination"
        rowKey="id"
        bordered
        size="small"
        @change="handleChangeHistoryTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'beforeChange'">
            <div class="change-cell">
              <template v-if="showPersonnelExitMark(record)">
                <span class="personnel-mark personnel-mark--exit">退出</span>
                <span>{{ formatPersonnelBeforeDisplay(record.beforeChange) }}</span>
              </template>
              <template v-else>
                <span>{{ record.beforeChange }}</span>
              </template>
            </div>
          </template>
          <template v-if="column.dataIndex === 'afterChange'">
            <div class="change-cell">
              <template v-if="showPersonnelNewMark(record)">
                <span class="personnel-mark personnel-mark--new">新增</span>
                <span>{{ formatPersonnelAfterDisplay(record.afterChange) }}</span>
              </template>
              <template v-else>
                <span>{{ record.afterChange }}</span>
              </template>
            </div>
          </template>
        </template>
      </a-table>
    </div>
    </div>
  </ASpin>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue';
  import { Table as ATable, Spin as ASpin } from 'ant-design-vue';
  import { getShareholderListApi, getEnterpriseInfoChangeHistoryApi } from '@/api/enterprise-archive';
  import type { ShareholderInfo, ShareholderChangeRecord } from '@/api/enterprise-archive/model';

  interface Props {
    enterpriseId: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    enterpriseId: '',
  });

  const tabLoading = ref(false);

  // 股东列表数据
  const shareholderList = ref<ShareholderInfo[]>([]);
  // 变更历史数据
  const changeHistoryList = ref<ShareholderChangeRecord[]>([]);
  // 变更历史分页
  const changeHistoryPagination = ref({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 条记录`,
  });

  // 股东信息表格列
  const shareholderColumns = [
    { title: '股东名称', dataIndex: 'name', width: 300 },
    {
      title: '认缴资本',
      dataIndex: 'subscribedCapital',
      width: 160,
      align: 'right' as const,
    },
    {
      title: '持股比例',
      dataIndex: 'shareholdingRatio',
      width: 120,
      align: 'right' as const,
    },
    {
      title: '委派董监高',
      dataIndex: 'directors',
      width: 400,
      customCell: (record: ShareholderInfo) => {
        if (record.directorsRowSpan !== undefined) {
          return { rowSpan: record.directorsRowSpan };
        }
        return {};
      },
    },
  ];

  // 变更历史表格列
  const changeHistoryColumns = [
    { title: '变更日期', dataIndex: 'changeDate', width: 120 },
    { title: '变更事项', dataIndex: 'changeType', width: 140 },
    { title: '变更前', dataIndex: 'beforeChange' },
    { title: '变更后', dataIndex: 'afterChange' },
  ];

  const KEY_PERSONNEL_CHANGE_TYPE = '主要人员变更';

  function asChangeRecord(record: unknown): ShareholderChangeRecord {
    return record as ShareholderChangeRecord;
  }

  /** 主要人员变更且接口 isAdd/isExit 时用红/绿块（不因变更后文本含「[新增]」启用） */
  function rowUsesPersonnelAnchoredTags(record: unknown): boolean {
    const r = asChangeRecord(record);
    if (r.changeType !== KEY_PERSONNEL_CHANGE_TYPE) {
      return false;
    }
    return r.isAdd === true || r.isExit === true;
  }

  function formatPersonnelBeforeDisplay(raw: string | undefined): string {
    let s = (raw ?? '').trim();
    s = s.replace(/^\[退出\]\s*/, '').replace(/\[退出\]/g, '').trim();
    return s;
  }

  function formatPersonnelAfterDisplay(raw: string | undefined): string {
    let s = (raw ?? '').trim();
    s = s.replace(/\[新增\]/g, '').replace(/\s*、\s*/g, '、').replace(/、+/g, '、').trim();
    return s;
  }

  function showPersonnelExitMark(record: unknown): boolean {
    const r = asChangeRecord(record);
    if (!rowUsesPersonnelAnchoredTags(record)) {
      return false;
    }
    const t = formatPersonnelBeforeDisplay(r.beforeChange);
    return t !== '' && t !== '-';
  }

  function showPersonnelNewMark(record: unknown): boolean {
    const r = asChangeRecord(record);
    if (!rowUsesPersonnelAnchoredTags(record)) {
      return false;
    }
    return r.isAdd === true;
  }

  // 获取名字首字符（兼容中英文名）
  function getFirstChar(name: string): string {
    if (!name) return '';
    // 如果以英文字母开头(外国名)，取第一个字母
    if (/^[A-Za-z]/.test(name)) return name.charAt(0).toUpperCase();
    // 中文名取第一个字
    return name.charAt(0);
  }

  // 加载股东列表
  async function loadShareholderList() {
    if (!props.enterpriseId.trim()) {
      shareholderList.value = [];
      return;
    }
    const res = await getShareholderListApi({ enterpriseId: props.enterpriseId });
    shareholderList.value = res;
  }

  // 加载变更历史
  async function loadChangeHistory() {
    if (!props.enterpriseId.trim()) {
      changeHistoryList.value = [];
      changeHistoryPagination.value.total = 0;
      return;
    }
    const res = await getEnterpriseInfoChangeHistoryApi({
      enterpriseId: props.enterpriseId,
      page: changeHistoryPagination.value.current,
      pageSize: changeHistoryPagination.value.pageSize,
    });
    changeHistoryList.value = res.list;
    changeHistoryPagination.value.total = res.total;
  }

  async function reloadShareholderTab() {
    tabLoading.value = true;
    try {
      changeHistoryPagination.value.current = 1;
      await loadShareholderList();
      await loadChangeHistory();
    } finally {
      tabLoading.value = false;
    }
  }

  watch(
    () => props.enterpriseId,
    () => {
      reloadShareholderTab();
    },
    { immediate: true },
  );

  // 变更历史表格分页变化
  async function handleChangeHistoryTableChange(pagination: {
    current?: number;
    pageSize?: number;
  }) {
    changeHistoryPagination.value.current = pagination.current ?? 1;
    changeHistoryPagination.value.pageSize = pagination.pageSize ?? 10;
    tabLoading.value = true;
    try {
      await loadChangeHistory();
    } finally {
      tabLoading.value = false;
    }
  }
</script>

<style lang="less" scoped>
  .shareholder-tab {
    .section {
      margin-bottom: 24px;

      &:last-child {
        margin-bottom: 0;
      }

      .section-title {
        margin-bottom: 12px;
        padding-left: 8px;
        border-left: 3px solid #1890ff;
        color: #262626;
        font-size: 16px;
        font-weight: 600;
      }
    }

    .shareholder-name {
      color: #262626;
      font-weight: 500;
    }

    .ours-tag {
      margin-left: 8px;
      font-size: 11px;
    }

    .directors-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;

      .director-item {
        display: flex;
        align-items: flex-start;
        min-width: 120px;
        gap: 8px;

        .director-avatar {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #1890ff;
          color: #fff;
          font-size: 14px;
          font-weight: 500;
        }

        .director-info {
          .director-name-row {
            display: flex;
            align-items: center;
            min-width: 80px;
            gap: 4px;

            .director-name {
              color: #262626;
              font-weight: 500;
            }

            .legal-person-tag {
              padding: 0 4px;
              border-radius: 2px;
              background: #e6f7ff;
              color: #1890ff;
              font-size: 11px;
            }
          }

          .director-role {
            margin-top: 2px;
            color: #8c8c8c;
            font-size: 12px;
          }
        }
      }
    }

    .change-cell {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    .personnel-mark {
      display: inline-block;
      flex-shrink: 0;
      padding: 0 6px;
      border-radius: 4px;
      font-size: 12px;
      line-height: 20px;
      font-weight: 500;
    }

    .personnel-mark--exit {
      background: #fff2f0;
      color: #c62828;
    }

    .personnel-mark--new {
      background: #f6ffed;
      color: #237804;
    }
  }
</style>
