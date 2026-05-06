<!--
  Tab1: 新公司成立信息
  ====================
  包含：企业工商信息表单、体系内股东信息表格、体系外股东信息表格、
  企业管理信息表单、公司信息变更表
-->
<template>
  <div class="tab1-content">
    <!-- Section: 企业工商信息 -->
    <ACard title="企业工商信息" class="section-card">
      <BasicForm @register="registerBusinessForm">
        <template #creditCode="{ model, field }">
          <div style="display: flex; gap: 8px">
            <AInput
              v-model:value="model[field]"
              placeholder="请输入统一社会信用代码"
              style="flex: 1; min-width: 0"
              :maxlength="64"
            />
            <AButton
              type="primary"
              style="min-width: auto; padding-right: 8px; padding-left: 8px"
              :loading="smartPrefillLoading"
              @click="handleSmartPrefill"
            >
              智能预填
            </AButton>
          </div>
        </template>
      </BasicForm>
    </ACard>

    <!-- Section: 体系内股东信息 -->
    <ACard title="体系内股东信息" class="section-card">
      <EditableTable
        :columns="internalShareholderColumns"
        :data-source="internalShareholders"
        :create-empty-row="createEmptyInternalRow"
        @update:data-source="internalShareholders = $event"
      >
        <!-- 上级公司 -->
        <template #cell-parentCompanyName="{ record }">
          <ASelect
            v-model:value="record.parentCompanyId"
            show-search
            :filter-option="false"
            placeholder="请输入公司名称进行搜索"
            style="width: 100%"
            :options="parentCompanyOptions"
            :field-names="{ label: 'label', value: 'value' }"
            @search="handleParentCompanySearch"
            @change="
              (val: any) =>
                handleInternalParentChange(record as InternalShareholderRow, String(val))
            "
          >
            <template #dropdownRender="{ menuNode: menu }">
              <div>
                <component :is="menu" />
                <div v-if="parentCompanyHasMore" style="padding: 8px; text-align: center">
                  <AButton
                    type="link"
                    size="small"
                    :loading="parentCompanyLoadingMore"
                    @click="loadMoreParentCompanies"
                  >
                    加载更多
                  </AButton>
                </div>
              </div>
            </template>
          </ASelect>
        </template>

        <!-- 上级公司层级（随上级公司带出，只读；存储仍为 LEVEL_*） -->
        <template #cell-parentCompanyLevel="{ record }">
          <span>{{ formatEiLevelForDisplay(record.parentCompanyLevel) }}</span>
        </template>

        <!-- 投资方式 -->
        <template #cell-investmentMethod="{ record }">
          <ASelect
            v-model:value="record.investmentMethod"
            placeholder="请选择"
            style="width: 100%"
            :options="investmentMethodOptions"
          />
        </template>

        <!-- 持股类型 -->
        <template #cell-holdingType="{ record }">
          <ASelect
            v-model:value="record.holdingType"
            placeholder="请选择"
            style="width: 100%"
            :options="INTERNAL_SHAREHOLDER_HOLDING_TYPE_SELECT_OPTIONS"
          />
        </template>

        <!-- 投资决策时间 -->
        <template #cell-investmentDecisionDate="{ record }">
          <ADatePicker
            v-model:value="record.investmentDecisionDate"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </template>

        <!-- 投资时估值（万元） -->
        <template #cell-investmentValuation="{ record }">
          <AInputNumber
            v-model:value="record.investmentValuation"
            :min="0"
            :precision="2"
            style="width: 100%"
            placeholder="请输入"
          />
        </template>

        <!-- 投资决策金额（万元） -->
        <template #cell-investmentDecisionAmount="{ record }">
          <AInputNumber
            v-model:value="record.investmentDecisionAmount"
            :min="0"
            :precision="2"
            style="width: 100%"
            placeholder="请输入"
          />
        </template>

        <!-- 实缴金额 -->
        <template #cell-paidAmount="{ record }">
          <AInputNumber
            v-model:value="record.paidAmount"
            :min="0"
            :precision="2"
            style="width: 100%"
            placeholder="请输入"
          />
        </template>

        <!-- 实缴金额单位 -->
        <template #cell-paidAmountUnit="{ record }">
          <ASelect
            v-model:value="record.paidAmountUnit"
            style="width: 100%"
            :options="currencyOptions"
          />
        </template>

        <!-- 持股比例 -->
        <template #cell-shareholdingRatio="{ record }">
          <AInputNumber
            v-model:value="record.shareholdingRatio"
            :min="0"
            :max="100"
            :precision="2"
            style="width: 100%"
            placeholder="请输入"
            :addon-after="'%'"
          />
        </template>
      </EditableTable>
    </ACard>

    <!-- Section: 体系外股东信息 -->
    <ACard title="体系外股东信息" class="section-card">
      <EditableTable
        :columns="externalShareholderColumns"
        :data-source="externalShareholders"
        :create-empty-row="createEmptyExternalRow"
        @update:data-source="externalShareholders = $event"
      >
        <!-- 公司名称 -->
        <template #cell-companyName="{ record }">
          <AInput v-model:value="record.companyName" placeholder="请输入" />
        </template>

        <!-- 注册资本 -->
        <template #cell-registeredCapital="{ record }">
          <AInputNumber
            v-model:value="record.registeredCapital"
            :min="0"
            :precision="2"
            style="width: 100%"
            placeholder="请输入"
          />
        </template>

        <!-- 注册资本单位 -->
        <template #cell-registeredCapitalUnit="{ record }">
          <ASelect
            v-model:value="record.registeredCapitalUnit"
            style="width: 100%"
            :options="currencyOptions"
          />
        </template>

        <!-- 实缴金额 -->
        <template #cell-paidAmount="{ record }">
          <AInputNumber
            v-model:value="record.paidAmount"
            :min="0"
            :precision="2"
            style="width: 100%"
            placeholder="请输入"
          />
        </template>

        <!-- 实缴金额单位 -->
        <template #cell-paidAmountUnit="{ record }">
          <ASelect
            v-model:value="record.paidAmountUnit"
            style="width: 100%"
            :options="currencyOptions"
          />
        </template>

        <!-- 持股比例 -->
        <template #cell-shareholdingRatio="{ record }">
          <AInputNumber
            v-model:value="record.shareholdingRatio"
            :min="0"
            :max="100"
            :precision="2"
            style="width: 100%"
            placeholder="请输入"
            :addon-after="'%'"
          />
        </template>
      </EditableTable>
    </ACard>

    <!-- Section: 企业管理信息 -->
    <ACard title="企业管理信息" class="section-card">
      <BasicForm @register="registerManagementForm">
        <template #parentManagementCompanyId="{ model, field }">
          <ASelect
            v-model:value="model[field]"
            show-search
            :filter-option="false"
            placeholder="请输入公司名称进行搜索"
            style="width: 100%"
            :options="managementCompanyDisplayOptions"
            :field-names="{ label: 'label', value: 'value' }"
            @search="handleManagementCompanySearch"
            @change="(val: any) => handleManagementCompanyChange(String(val ?? ''))"
          >
            <template #dropdownRender="{ menuNode: menu }">
              <div>
                <component :is="menu" />
                <div v-if="managementCompanyHasMore" style="padding: 8px; text-align: center">
                  <AButton
                    type="link"
                    size="small"
                    :loading="managementCompanyLoadingMore"
                    @click="loadMoreManagementCompanies"
                  >
                    加载更多
                  </AButton>
                </div>
              </div>
            </template>
          </ASelect>
        </template>
        <template #transferDepartment="{ model, field }">
          <AInput
            :value="model[field]"
            :disabled="model.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE"
            placeholder="请点击选择"
            readonly
            allow-clear
            :style="{
              cursor:
                model.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE
                  ? 'not-allowed'
                  : 'pointer',
            }"
            @click="onTransferDepartmentFieldClick(model)"
            @change="
              (e: any) => {
                if (!e.target.value) {
                  model[field] = undefined;
                  managementFormData.transferDepartmentId = undefined;
                }
              }
            "
          />
        </template>
      </BasicForm>
    </ACard>

    <!-- Section: 公司信息变更表 -->
    <ACard title="公司信息变更表" class="section-card">
      <EditableTable
        :columns="changeTableColumns"
        :data-source="companyChanges"
        :create-empty-row="createEmptyChangeRow"
        @update:data-source="companyChanges = $event"
      >
        <!-- 变更项目 -->
        <template #cell-changeItem="{ record }">
          <AInput v-model:value="record.changeItem" placeholder="请输入" />
        </template>

        <!-- 变更类型 -->
        <template #cell-changeType="{ record }">
          <AInput v-model:value="record.changeType" placeholder="请输入" />
        </template>

        <!-- 变更日期 -->
        <template #cell-changeDate="{ record }">
          <ADatePicker
            v-model:value="record.changeDate"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </template>

        <!-- 变更前内容 -->
        <template #cell-beforeContent="{ record }">
          <ATextarea
            v-model:value="record.beforeContent"
            :auto-size="{ minRows: 1, maxRows: 3 }"
            placeholder="请输入"
            show-count
          />
        </template>

        <!-- 变更后内容 -->
        <template #cell-afterContent="{ record }">
          <ATextarea
            v-model:value="record.afterContent"
            :auto-size="{ minRows: 1, maxRows: 3 }"
            placeholder="请输入"
            show-count
          />
        </template>

        <!-- 历史信息标签 -->
        <template #cell-historyLabel="{ record }">
          <AInput v-model:value="record.historyLabel" placeholder="请输入" />
        </template>
      </EditableTable>
    </ACard>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, computed } from 'vue';
  import {
    Card as ACard,
    Input as AInput,
    InputNumber as AInputNumber,
    Select as ASelect,
    DatePicker as ADatePicker,
    Button as AButton,
    message,
  } from 'ant-design-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import type { FormSchema } from '@/components/Form';
  import { searchParentCompanyPageApi } from '@/api/enterprise-archive';
  import {
    EI_MANAGEMENT_LEVEL_SELECT_OPTIONS,
    formatEiLevelForDisplay,
    INTERNAL_SHAREHOLDER_HOLDING_TYPE_SELECT_OPTIONS,
    mapParentEiManagementLevelToChildCompanyEi,
  } from '@/api/enterprise-archive/adapters/common';
  import { getQixinIntegratedInfoApi } from '@/api/qixin';
  import type { QixinEnterpriseIntegratedDTO } from '@/api/qixin/model';
  import type {
    InternalShareholderRow,
    ExternalShareholderRow,
    CompanyChangeRow,
    ParentCompanyOption,
  } from '@/api/enterprise-archive/model';
  import EditableTable from './EditableTable.vue';

  const ATextarea = AInput.TextArea;

  const emit = defineEmits<{
    (e: 'openCompanySelector', params: { source: string; rowId?: string }): void;
    (e: 'smartPrefillData', data: QixinEnterpriseIntegratedDTO): void;
  }>();

  // ===================== 常量选项 =====================
  /** 主表「企业控股类型」→ OpenAPI eiShareholdingType（全资 / 控股 / 参股），与体系内股东子表 holdingType 枚举不同 */
  const holdingTypeOptions = [
    { label: '全资', value: '全资' },
    { label: '控股', value: '控股' },
    { label: '参股', value: '参股' },
  ];

  const businessLevelOptions = [
    { label: '二级', value: 2 },
    { label: '三级', value: 3 },
    { label: '四级', value: 4 },
    { label: '五级及以下', value: 5 },
  ];

  const investmentMethodOptions = [
    { label: '股权转让', value: '股权转让' },
    { label: '减资', value: '减资' },
    { label: '增资', value: '增资' },
    { label: '其他', value: '其他' },
    { label: '增资入股', value: '增资入股' },
    { label: '无偿划转', value: '无偿划转' },
    { label: '股权收购', value: '股权收购' },
    { label: '新设企业', value: '新设企业' },
  ];

  const currencyOptions = [
    { label: '元', value: '元' },
    { label: '美元', value: '美元' },
    { label: '港币', value: '港币' },
    { label: '英镑', value: '英镑' },
    { label: '欧元', value: '欧元' },
    { label: '日元', value: '日元' },
  ];

  const managementMethodOptions = [
    { label: '独立运作', value: '独立运作' },
    { label: '托管', value: '托管' },
    { label: '部门化管理', value: '部门化管理' },
  ];

  /** 上级管理公司：无上级（非后端 ID，适配层仅数字串才映射 parentId） */
  const NO_PARENT_MANAGEMENT_VALUE = '__NO_PARENT_MANAGEMENT__';

  // ===================== 上级公司搜索 =====================
  const parentCompanyOptions = ref<{ label: string; value: string }[]>([]);
  const parentCompanyMap = ref<Map<string, ParentCompanyOption>>(new Map());
  const parentCompanyKeyword = ref('');
  const parentCompanyCurrent = ref(1);
  const parentCompanySize = ref(20);
  const parentCompanyTotal = ref(0);
  const parentCompanyHasMore = ref(false);
  const parentCompanyLoadingMore = ref(false);

  async function loadParentCompanyOptions(reset = false) {
    if (reset) {
      parentCompanyCurrent.value = 1;
      parentCompanyTotal.value = 0;
      parentCompanyHasMore.value = false;
      parentCompanyOptions.value = [];
      parentCompanyMap.value.clear();
    } else if (parentCompanyLoadingMore.value) {
      return;
    }
    parentCompanyLoadingMore.value = true;
    try {
      const page = await searchParentCompanyPageApi({
        keyword: parentCompanyKeyword.value,
        current: parentCompanyCurrent.value,
        size: parentCompanySize.value,
      });
      const options = page.list.map((item) => {
        parentCompanyMap.value.set(item.id, item);
        return {
          label: item.name,
          value: item.id,
        };
      });
      const merged = reset ? options : [...parentCompanyOptions.value, ...options];
      const unique = Array.from(new Map(merged.map((item) => [item.value, item])).values());
      parentCompanyOptions.value = unique;
      parentCompanyTotal.value = page.total;
      parentCompanyHasMore.value = parentCompanyOptions.value.length < parentCompanyTotal.value;
    } catch {
      if (reset) {
        parentCompanyOptions.value = [];
      }
    } finally {
      parentCompanyLoadingMore.value = false;
    }
  }

  function handleParentCompanySearch(keyword: string) {
    parentCompanyKeyword.value = keyword || '';
    parentCompanyCurrent.value = 1;
    loadParentCompanyOptions(true);
  }

  function loadMoreParentCompanies(e?: Event) {
    e?.preventDefault();
    if (!parentCompanyHasMore.value || parentCompanyLoadingMore.value) return;
    parentCompanyCurrent.value += 1;
    loadParentCompanyOptions(false);
  }

  // ===================== 管理信息搜索(独立数据源) =====================
  const managementCompanyOptions = ref<{ label: string; value: string }[]>([]);
  const managementCompanyMap = ref<Map<string, ParentCompanyOption>>(new Map());
  const managementCompanyKeyword = ref('');
  const managementCompanyCurrent = ref(1);
  const managementCompanySize = ref(20);
  const managementCompanyTotal = ref(0);
  const managementCompanyHasMore = ref(false);
  const managementCompanyLoadingMore = ref(false);

  async function loadManagementCompanyOptions(reset = false) {
    if (reset) {
      managementCompanyCurrent.value = 1;
      managementCompanyTotal.value = 0;
      managementCompanyHasMore.value = false;
      managementCompanyOptions.value = [];
      managementCompanyMap.value.clear();
    } else if (managementCompanyLoadingMore.value) {
      return;
    }
    managementCompanyLoadingMore.value = true;
    try {
      const page = await searchParentCompanyPageApi({
        keyword: managementCompanyKeyword.value,
        current: managementCompanyCurrent.value,
        size: managementCompanySize.value,
      });
      const options = page.list.map((item) => {
        managementCompanyMap.value.set(item.id, item);
        return {
          label: item.name,
          value: item.id,
        };
      });
      const merged = reset ? options : [...managementCompanyOptions.value, ...options];
      const unique = Array.from(new Map(merged.map((item) => [item.value, item])).values());
      managementCompanyOptions.value = unique;
      managementCompanyTotal.value = page.total;
      managementCompanyHasMore.value =
        managementCompanyOptions.value.length < managementCompanyTotal.value;
    } catch {
      if (reset) {
        managementCompanyOptions.value = [];
      }
    } finally {
      managementCompanyLoadingMore.value = false;
    }
  }

  function handleManagementCompanySearch(keyword: string) {
    managementCompanyKeyword.value = keyword || '';
    managementCompanyCurrent.value = 1;
    loadManagementCompanyOptions(true);
  }

  function loadMoreManagementCompanies(e?: Event) {
    e?.preventDefault();
    if (!managementCompanyHasMore.value || managementCompanyLoadingMore.value) return;
    managementCompanyCurrent.value += 1;
    loadManagementCompanyOptions(false);
  }

  const managementCompanyDisplayOptions = computed(() => {
    const base = managementCompanyOptions.value;
    if (!managementCompanyKeyword.value.trim()) {
      return [{ label: '无上级管理公司', value: NO_PARENT_MANAGEMENT_VALUE }, ...base];
    }
    return base;
  });

  // 初始化加载公司选项
  onMounted(() => {
    loadParentCompanyOptions(true);
    loadManagementCompanyOptions(true);
  });

  // ===================== 企业工商信息表单 =====================
  const businessFormSchemas: FormSchema[] = [
    {
      field: 'companyName',
      label: '公司名称',
      component: 'Input',
      required: true,
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入公司名称',
        maxlength: 256,
      },
    },
    {
      field: 'creditCode',
      label: '统一社会信用代码',
      required: true,
      colProps: { span: 12 },
      slot: 'creditCode',
    },
    {
      field: 'businessLevel',
      label: '公司工商层级',
      component: 'Select',
      required: true,
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: businessLevelOptions,
      },
    },
    {
      field: 'businessProcedureDate',
      label: '完成工商手续时间',
      component: 'DatePicker',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择日期',
        style: { width: '100%' },
        valueFormat: 'YYYY-MM-DD',
      },
    },
    {
      field: 'holdingType',
      label: '企业控股类型',
      component: 'Select',
      required: true,
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: holdingTypeOptions,
      },
    },
    {
      field: 'plannedInvestment',
      label: '计划总投资金额（万元）',
      component: 'InputNumber',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        style: { width: '100%' },
        min: 0,
        precision: 2,
      },
    },
    {
      field: 'actualInvestment',
      label: '实际已投金额（万元）',
      component: 'InputNumber',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        style: { width: '100%' },
        min: 0,
        precision: 2,
      },
    },
    {
      field: 'investmentYear',
      label: '投资年度',
      component: 'DatePicker',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择年度',
        style: { width: '100%' },
        picker: 'year',
        valueFormat: 'YYYY',
      },
    },
    {
      field: 'annualInvestment',
      label: '年度已投金额（万元）',
      component: 'InputNumber',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        style: { width: '100%' },
        min: 0,
        precision: 2,
      },
    },
    {
      field: 'totalDividend',
      label: '累计分红金额（万元）',
      component: 'InputNumber',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        style: { width: '100%' },
        min: 0,
        precision: 2,
      },
    },
  ];

  const [
    registerBusinessForm,
    {
      validate: validateBusinessForm,
      getFieldsValue: getBusinessFields,
      setFieldsValue: setBusinessFields,
    },
  ] = useForm({
    labelWidth: 180,
    labelAlign: 'left',
    rowProps: { gutter: 16 },
    schemas: businessFormSchemas,
    showActionButtonGroup: false,
  });

  const smartPrefillLoading = ref(false);

  /**
   * 解析启信宝资本字符串（如 "5000万人民币"、"5000.00万"、"5000"）为万元数值
   */
  function parseCapitalToWan(str?: string): number | undefined {
    if (!str) return undefined;
    const num = parseFloat(str.replace(/[^\d.]/g, ''));
    if (isNaN(num)) return undefined;
    if (str.includes('万')) return num;
    return num / 10000;
  }

  /**
   * 解析持股比例字符串（如 "51.00%"、"51"）为数值
   */
  function parseStockPercent(str?: string): number | undefined {
    if (!str) return undefined;
    const num = parseFloat(str.replace(/[^\d.]/g, ''));
    if (isNaN(num)) return undefined;
    return num;
  }

  // 智能预填
  async function handleSmartPrefill() {
    const values = getBusinessFields();
    const creditCode = values.creditCode;
    if (!creditCode) {
      message.info('请先填写统一社会信用代码');
      return;
    }
    smartPrefillLoading.value = true;
    try {
      const res = await getQixinIntegratedInfoApi(creditCode);
      const data = res.data;
      const qixinNoResult =
        res.status === '201' ||
        (typeof res.message === 'string' && res.message.includes('查询无结果'));
      if (!data || qixinNoResult) {
        message.warning('未查询到企业信息');
        return;
      }

      // Tab1 企业工商信息字段映射
      const tab1Fields: Record<string, any> = {};
      if (data.name) tab1Fields.companyName = data.name;

      setBusinessFields(tab1Fields);

      // Tab1 体系内股东信息预填（启信宝 internal_shareholders → 体系内股东）
      // 通过 identify_no 匹配 parentCompanyMap 中的 creditCode 来确定上级公司
      if (data.internal_shareholders?.length) {
        // 构建 creditCode → ParentCompanyOption 的反查 Map
        const creditCodeMap = new Map<string, ParentCompanyOption>();
        parentCompanyMap.value.forEach((company) => {
          if (company.creditCode) creditCodeMap.set(company.creditCode, company);
        });

        internalShareholders.value = data.internal_shareholders.map((partner) => {
          const row: InternalShareholderRow = {
            id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            paidAmount: parseCapitalToWan(partner.total_real_capi),
            paidAmountUnit: '元',
            shareholdingRatio: parseStockPercent(partner.stock_percent),
          };
          // 尝试通过信用代码匹配内部系统的上级公司
          const matched = partner.identify_no ? creditCodeMap.get(partner.identify_no) : undefined;
          if (matched) {
            row.parentCompanyId = matched.id;
            row.parentCompanyName = matched.name;
            row.parentCompanyCode = matched.id;
            row.parentCompanyLevel = matched.level;
          }
          return row;
        });
      }

      // Tab1 体系外股东信息预填（启信宝 external_shareholders → 体系外股东）
      if (data.external_shareholders?.length) {
        externalShareholders.value = data.external_shareholders.map((partner) => ({
          id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          companyName: partner.name,
          registeredCapital: parseCapitalToWan(partner.total_should_capi),
          registeredCapitalUnit: '元',
          paidAmount: parseCapitalToWan(partner.total_real_capi),
          paidAmountUnit: '元',
          shareholdingRatio: parseStockPercent(partner.stock_percent),
        }));
      }

      // Tab1 公司信息变更表预填（启信宝 change_records → 变更表）
      if (data.change_records?.length) {
        companyChanges.value = data.change_records.map((record) => ({
          id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          changeItem: record.change_item,
          changeType: record.change_type,
          changeDate: record.change_date,
          beforeContent: record.before_content,
          afterContent: record.after_content,
          historyLabel: record.tag,
        }));
      }

      // 将原始数据传递给父组件，用于填充 Tab2
      emit('smartPrefillData', data);

      message.success('智能预填完成');
    } catch {
      console.warn('智能预填失败');
    } finally {
      smartPrefillLoading.value = false;
    }
  }

  // ===================== 体系内股东信息 =====================
  const internalShareholderColumns = [
    { title: '上级公司', dataIndex: 'parentCompanyName', width: 220 },
    { title: '上级公司层级', dataIndex: 'parentCompanyLevel', width: 110 },
    { title: '投资方式', dataIndex: 'investmentMethod', width: 120 },
    {
      title: '持股类型（全资公司、控股公司、实际控制含托管公司、参股公司）',
      dataIndex: 'holdingType',
      width: 280,
    },
    { title: '投资决策时间', dataIndex: 'investmentDecisionDate', width: 140 },
    { title: '投资时估值（万元）', dataIndex: 'investmentValuation', width: 150 },
    { title: '投资决策金额（万元）', dataIndex: 'investmentDecisionAmount', width: 160 },
    { title: '实缴金额（万）', dataIndex: 'paidAmount', width: 120 },
    { title: '实缴金额币种', dataIndex: 'paidAmountUnit', width: 140 },
    { title: '持股比例（%）', dataIndex: 'shareholdingRatio', width: 130 },
  ];

  const internalShareholders = ref<InternalShareholderRow[]>([]);

  function createEmptyInternalRow(): InternalShareholderRow {
    return {
      id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      parentCompanyId: undefined,
      parentCompanyName: undefined,
      parentCompanyCode: undefined,
      parentCompanyLevel: undefined,
      investmentMethod: undefined,
      holdingType: undefined,
      investmentDecisionDate: undefined,
      investmentValuation: undefined,
      investmentDecisionAmount: undefined,
      paidAmount: undefined,
      paidAmountUnit: '元',
      shareholdingRatio: undefined,
    };
  }

  function handleInternalParentChange(record: InternalShareholderRow, companyId: string) {
    const company = parentCompanyMap.value.get(companyId);
    if (company) {
      record.parentCompanyName = company.name;
      record.parentCompanyCode = company.id;
      record.parentCompanyLevel = company.level;
    }
  }

  // ===================== 体系外股东信息 =====================
  const externalShareholderColumns = [
    { title: '公司名称', dataIndex: 'companyName', width: 200 },
    { title: '注册资本（万）', dataIndex: 'registeredCapital', width: 130 },
    { title: '注册资本币种', dataIndex: 'registeredCapitalUnit', width: 140 },
    { title: '实缴金额（万）', dataIndex: 'paidAmount', width: 130 },
    { title: '实缴金额币种', dataIndex: 'paidAmountUnit', width: 140 },
    { title: '持股比例（%）', dataIndex: 'shareholdingRatio', width: 130 },
  ];

  const externalShareholders = ref<ExternalShareholderRow[]>([]);

  function createEmptyExternalRow(): ExternalShareholderRow {
    return {
      id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      companyName: undefined,
      registeredCapital: undefined,
      registeredCapitalUnit: '元',
      paidAmount: undefined,
      paidAmountUnit: '元',
      shareholdingRatio: undefined,
    };
  }

  // ===================== 企业管理信息表单 =====================
  const managementFormData = reactive({
    parentManagementCompanyId: undefined as string | undefined,
    parentManagementCompanyName: undefined as string | undefined,
    parentManagementCompanyLevel: '',
    companyManagementLevel: '',
    managementMethod: undefined as string | undefined,
    transferDepartment: undefined as string | undefined,
    transferDepartmentId: undefined as string | undefined,
    remark: '',
  });

  const managementFormSchemas: FormSchema[] = [
    {
      field: 'parentManagementCompanyId',
      label: '上级管理公司',
      slot: 'parentManagementCompanyId',
      required: true,
      colProps: { span: 12 },
    },
    {
      field: 'parentManagementCompanyLevel',
      label: '上级管理公司层级',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        disabled: true,
        placeholder: '自动获取',
      },
    },
    {
      field: 'companyManagementLevel',
      label: '公司管理层级',
      component: 'Select',
      colProps: { span: 12 },
      dynamicRules: ({ model }) => {
        const noParent = model.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE;
        const hasRealParent =
          model.parentManagementCompanyId &&
          model.parentManagementCompanyId !== NO_PARENT_MANAGEMENT_VALUE;
        if (noParent) {
          return [
            {
              required: true,
              message: '请选择公司管理层级',
              trigger: 'change',
            },
          ];
        }
        if (hasRealParent) {
          return [
            {
              required: true,
              message: '公司管理层级不能为空',
              trigger: 'change',
            },
          ];
        }
        return [];
      },
      componentProps: ({ formModel }) => {
        const noParent = formModel.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE;
        return {
          disabled: !noParent,
          placeholder: noParent ? '请选择公司管理层级' : '自动获取',
          options: EI_MANAGEMENT_LEVEL_SELECT_OPTIONS,
          allowClear: noParent,
        };
      },
    },
    {
      field: 'managementMethod',
      label: '管理方式',
      component: 'Select',
      colProps: { span: 12 },
      dynamicRules: ({ model }) => {
        if (model.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE) {
          return [];
        }
        return [
          {
            required: true,
            message: '请选择管理方式',
            trigger: 'change',
          },
        ];
      },
      componentProps: ({ formModel }) => ({
        disabled: formModel.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE,
        placeholder: '请选择',
        options: managementMethodOptions,
      }),
    },
    {
      field: 'transferDepartment',
      label: '移交部门/单位',
      colProps: { span: 12 },
      slot: 'transferDepartment',
    },
    {
      field: 'remark',
      label: '备注',
      component: 'InputTextArea',
      colProps: { span: 24 },
      componentProps: ({ formModel }) => ({
        disabled: formModel.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE,
        placeholder: '请输入备注',
        autoSize: { minRows: 2, maxRows: 4 },
      }),
    },
  ];

  const [
    registerManagementForm,
    {
      validate: validateManagementForm,
      getFieldsValue: getManagementFields,
      setFieldsValue: setManagementFields,
      clearValidate: clearManagementValidate,
    },
  ] = useForm({
    labelWidth: 180,
    labelAlign: 'left',
    rowProps: { gutter: 16 },
    schemas: managementFormSchemas,
    showActionButtonGroup: false,
  });

  function onTransferDepartmentFieldClick(model: Record<string, unknown>) {
    if (model.parentManagementCompanyId === NO_PARENT_MANAGEMENT_VALUE) return;
    emit('openCompanySelector', { source: 'management' });
  }

  async function handleManagementCompanyChange(companyId: string) {
    if (companyId === NO_PARENT_MANAGEMENT_VALUE) {
      managementFormData.parentManagementCompanyName = undefined;
      await setManagementFields({
        parentManagementCompanyLevel: '',
        companyManagementLevel: '',
        managementMethod: undefined,
        transferDepartment: undefined,
        remark: '',
      });
      managementFormData.transferDepartmentId = undefined;
      await clearManagementValidate(['managementMethod']);
      return;
    }
    const company = managementCompanyMap.value.get(companyId);
    if (company) {
      managementFormData.parentManagementCompanyName = company.name;
      setManagementFields({
        parentManagementCompanyLevel: company.level,
        companyManagementLevel: mapParentEiManagementLevelToChildCompanyEi(company.level),
      });
    }
  }

  // ===================== 公司信息变更表 =====================
  const changeTableColumns = [
    { title: '变更项目', dataIndex: 'changeItem', width: 150 },
    { title: '变更类型', dataIndex: 'changeType', width: 120 },
    { title: '变更日期', dataIndex: 'changeDate', width: 140 },
    { title: '变更前内容', dataIndex: 'beforeContent', width: 200 },
    { title: '变更后内容', dataIndex: 'afterContent', width: 200 },
    { title: '历史信息标签', dataIndex: 'historyLabel', width: 150 },
  ];

  const companyChanges = ref<CompanyChangeRow[]>([]);

  function createEmptyChangeRow(): CompanyChangeRow {
    return {
      id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      changeItem: undefined,
      changeType: undefined,
      changeDate: undefined,
      beforeContent: undefined,
      afterContent: undefined,
      historyLabel: undefined,
    };
  }

  /** 开发阶段：一键写入占位数据（依赖上级公司接口时可能需手动补选） */
  async function fillDevMockData() {
    await Promise.all([loadParentCompanyOptions(true), loadManagementCompanyOptions(true)]);

    const today = new Date().toISOString().slice(0, 10);
    setBusinessFields({
      companyName: '开发测试企业（可删改）',
      creditCode: '91110000MA01234ABCD',
      businessLevel: 3,
      businessProcedureDate: today,
      holdingType: '控股',
      plannedInvestment: 10000,
      actualInvestment: 5000,
      investmentYear: '2025',
      annualInvestment: 1000,
      totalDividend: 100,
    });

    const firstMgmt = managementCompanyOptions.value[0];
    if (firstMgmt) {
      setManagementFields({
        parentManagementCompanyId: firstMgmt.value,
        managementMethod: '独立运作',
        remark: '【开发一键填充】',
      });
      handleManagementCompanyChange(String(firstMgmt.value));
    } else {
      setManagementFields({
        managementMethod: '独立运作',
        remark: '【开发一键填充】上级管理公司列表为空，请手动选择',
      });
    }

    const firstParent = parentCompanyOptions.value[0];
    const parentMeta = firstParent ? parentCompanyMap.value.get(firstParent.value) : undefined;
    internalShareholders.value = [
      {
        id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        parentCompanyId: firstParent?.value,
        parentCompanyName: firstParent?.label,
        parentCompanyCode: parentMeta?.id,
        parentCompanyLevel: parentMeta?.level,
        investmentMethod: '新设企业',
        holdingType: '参股公司',
        investmentDecisionDate: today,
        investmentValuation: 1000,
        investmentDecisionAmount: 500,
        paidAmount: 100,
        paidAmountUnit: '元',
        shareholdingRatio: 51,
      },
    ];

    externalShareholders.value = [
      {
        id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        companyName: '外部股东测试公司（可删改）',
        registeredCapital: 100,
        registeredCapitalUnit: '元',
        paidAmount: 50,
        paidAmountUnit: '元',
        shareholdingRatio: 10,
      },
    ];

    companyChanges.value = [
      {
        id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        changeItem: '注册资本',
        changeType: '变更',
        changeDate: today,
        beforeContent: '100万元',
        afterContent: '200万元',
        historyLabel: '开发填充',
      },
    ];
  }

  // ===================== 对外暴露的方法 =====================
  async function validate() {
    await validateBusinessForm();
    await validateManagementForm();
  }

  function getFormData() {
    const businessValues = getBusinessFields();
    const managementValues = getManagementFields();
    const parentMgmtId = managementValues.parentManagementCompanyId;
    const parentManagementCompanyIdNormalized =
      parentMgmtId === NO_PARENT_MANAGEMENT_VALUE ? undefined : parentMgmtId;

    return {
      businessInfo: businessValues,
      internalShareholders: internalShareholders.value,
      externalShareholders: externalShareholders.value,
      managementInfo: {
        ...managementValues,
        parentManagementCompanyId: parentManagementCompanyIdNormalized,
        parentManagementCompanyName: managementFormData.parentManagementCompanyName,
        transferDepartmentId: managementFormData.transferDepartmentId,
      },
      companyChanges: companyChanges.value,
    };
  }

  function setManagementCompany(data: ParentCompanyOption) {
    managementFormData.transferDepartmentId = data.id;
    setManagementFields({
      transferDepartment: data.name,
    });
  }

  function setInternalShareholderParent(rowId: string, data: ParentCompanyOption) {
    const row = internalShareholders.value.find((r) => r.id === rowId);
    if (row) {
      row.parentCompanyId = data.id;
      row.parentCompanyName = data.name;
      row.parentCompanyCode = data.id;
      row.parentCompanyLevel = data.level;
    }
  }

  defineExpose({
    validate,
    getFormData,
    setManagementCompany,
    setInternalShareholderParent,
    handleSmartPrefill,
    fillDevMockData,
  });
</script>

<style lang="less" scoped>
  .tab1-content {
    min-width: 0;

    .section-card {
      margin-bottom: 16px;

      :deep(.ant-card-body) {
        min-width: 0;
      }
    }
  }
</style>
