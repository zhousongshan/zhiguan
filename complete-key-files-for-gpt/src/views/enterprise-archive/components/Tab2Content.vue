<!--
  Tab2: 新公司详细信息
  ====================
  包含：企业工商信息表单（详细）、企业管理信息表单（详细）、董监高信息表格
-->
<template>
  <div class="tab2-content">
    <!-- Section: 企业工商信息 -->
    <ACard title="企业工商信息" class="section-card">
      <BasicForm @register="registerDetailBusinessForm">
        <!-- 公司体系 - 使用弹窗选择 -->
        <template #companySystem="{ model, field }">
          <div style="display: flex; gap: 8px; align-items: center">
            <AInput
              :value="model.companySystemName ?? model[field]"
              placeholder="请选择"
              readonly
              style="flex: 1; cursor: pointer"
              @click="handleOpenCompanySystemSelect"
            />
          </div>
        </template>
      </BasicForm>
    </ACard>

    <!-- Section: 企业管理信息 -->
    <ACard title="企业管理信息" class="section-card">
      <BasicForm @register="registerDetailManagementForm">
        <!-- 所属集团主业 - 使用弹窗选择 -->
        <template #groupMainBusiness="{ model, field }">
          <div style="display: flex; gap: 8px; align-items: center">
            <AInput
              :value="model.groupMainBusinessName ?? model[field]"
              placeholder="请选择"
              readonly
              style="flex: 1; cursor: pointer"
              @click="handleOpenGroupMainBusinessSelect"
            />
          </div>
        </template>

        <!-- 公司联系人 - 使用弹窗选择 -->
        <template #companyContact="{ model, field }">
          <AInput
            :value="model[field]"
            placeholder="请点击选择"
            readonly
            style="cursor: pointer"
            :maxlength="64"
            @click="handleOpenUserSelector"
          />
        </template>

        <!-- 经纬度 -->
        <template #coordinates="{ model, field }">
          <div style="display: flex; gap: 8px; align-items: center">
            <AInput v-model:value="model[field]" placeholder="请输入经纬度" style="flex: 1" />
            <a
              href="https://api.map.baidu.com/lbsapi/getpoint/index.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              经纬度查询地址
            </a>
          </div>
        </template>
      </BasicForm>
    </ACard>

    <!-- Section: 董监高信息 -->
    <ACard title="董监高信息" class="section-card">
      <EditableTable
        :columns="directorColumns"
        :data-source="directorSupervisors"
        :create-empty-row="createEmptyDirectorRow"
        @update:data-source="directorSupervisors = $event"
      >
        <!-- 董监高类别 -->
        <template #cell-category="{ record }">
          <ASelect
            v-model:value="record.category"
            placeholder="请选择"
            style="width: 100%"
            :options="directorCategoryOptions"
          />
        </template>

        <!-- 姓名 -->
        <template #cell-name="{ record }">
          <AInput v-model:value="record.name" placeholder="请输入" />
        </template>

        <!-- 职位 -->
        <template #cell-position="{ record }">
          <AInput v-model:value="record.position" placeholder="请输入" />
        </template>

        <!-- 派出公司 -->
        <template #cell-dispatchCompanyName="{ record }">
          <AInput
            :value="record.dispatchCompanyName"
            placeholder="请点击选择"
            readonly
            style="cursor: pointer"
            @click="$emit('openCompanySelectorForDirector', record.id)"
          />
        </template>

        <!-- 任免文件（行数据存 URL 字符串数组；Upload 仅展示用 file-list） -->
        <template #cell-appointmentFile="{ record }">
          <AUpload
            :file-list="directorAppointmentFileList(record as DirectorSupervisorRow)"
            :max-count="1"
            :custom-request="
              (opt) => handleAppointmentFileCustomRequest(opt, record as DirectorSupervisorRow)
            "
            @remove="() => handleDirectorAppointmentFileRemove(record as DirectorSupervisorRow)"
          >
            <AButton size="small">
              <UploadOutlined />
              上传
            </AButton>
          </AUpload>
        </template>
      </EditableTable>
    </ACard>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import {
    Card as ACard,
    Input as AInput,
    Select as ASelect,
    Upload as AUpload,
    Button as AButton,
  } from 'ant-design-vue';
  import { UploadOutlined } from '@ant-design/icons-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import type { FormSchema } from '@/components/Form';
  import type {
    DirectorSupervisorRow,
    ParentCompanyOption,
    PersonOption,
  } from '@/api/enterprise-archive/model';
  import type { QixinEnterpriseIntegratedDTO } from '@/api/qixin/model';
  import {
    qiniuUploadApiForImageUpload,
    uploadQiniuFile,
  } from '@/api/enterprise-archive/qiniuUpload';
  import EditableTable from './EditableTable.vue';
  import type { UploadFile } from 'ant-design-vue';
  import type { UploadRequestOption } from 'ant-design-vue/lib/vc-upload/interface';

  function fileNameFromUrl(url: string): string {
    try {
      const seg = url.split('/').pop() || 'file';
      return decodeURIComponent(seg);
    } catch {
      return 'file';
    }
  }

  /** `appointmentFile` 为 URL 字符串数组；转为 Upload 需要的 file-list */
  function directorAppointmentFileList(record: DirectorSupervisorRow): UploadFile[] {
    const urls = record.appointmentFile ?? [];
    return urls.map((url, i) => ({
      uid: `appt-${record.id}-${i}`,
      name: fileNameFromUrl(url),
      status: 'done',
      url,
    }));
  }

  async function handleAppointmentFileCustomRequest(
    options: UploadRequestOption,
    record: DirectorSupervisorRow,
  ) {
    const { file, onSuccess, onError } = options;
    try {
      const url = await uploadQiniuFile(file as File);
      record.appointmentFile = [url];
      onSuccess?.({ data: { url } });
    } catch (e) {
      onError?.(e as Error);
    }
  }

  function handleDirectorAppointmentFileRemove(record: DirectorSupervisorRow) {
    record.appointmentFile = [];
  }

  const emit = defineEmits<{
    (e: 'openTableSelect', params: { field: string }): void;
    (e: 'openUserSelector'): void;
    (e: 'openCompanySelectorForDirector', rowId: string): void;
  }>();

  // ===================== 常量选项 =====================
  const companyTypeOptions = [
    { label: '股份有限公司', value: '股份有限公司' },
    { label: '合作企业', value: '合作企业' },
    { label: '集体所有制', value: '集体所有制' },
    { label: '其他股份有限公司', value: '其他股份有限公司' },
    { label: '有限合伙公司', value: '有限合伙公司' },
    { label: '其他有限责任公司', value: '其他有限责任公司' },
    { label: '有限责任公司', value: '有限责任公司' },
  ];

  const fixedTermOptions = [
    { label: '无固定期限', value: '无固定期限' },
    { label: '有固定期限', value: '有固定期限' },
  ];

  const industryOptions = [
    { label: '新一代信息技术产业', value: '新一代信息技术产业' },
    { label: '高端装备制造产业', value: '高端装备制造产业' },
    { label: '新材料产业', value: '新材料产业' },
    { label: '生物产业', value: '生物产业' },
    { label: '新能源汽车产业', value: '新能源汽车产业' },
    { label: '新能源产业', value: '新能源产业' },
    { label: '节能环保产业', value: '节能环保产业' },
    { label: '数字创意产业', value: '数字创意产业' },
    { label: '相关服务业', value: '相关服务业' },
    { label: '不属于战略性新兴产业', value: '不属于战略性新兴产业' },
  ];

  const yesNoOptions = [
    { label: '是', value: '是' },
    { label: '否', value: '否' },
  ];

  const directorCategoryOptions = [
    { label: '内部董监高', value: '内部董监高' },
    { label: '外部董监高', value: '外部董监高' },
  ];

  // ===================== Tab2 企业工商信息表单 =====================
  const detailBusinessFormSchemas: FormSchema[] = [
    {
      field: 'companyShortName',
      label: '公司简称',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        maxlength: 128,
      },
    },
    {
      field: 'companySystem',
      label: '公司体系',
      colProps: { span: 12 },
      slot: 'companySystem',
    },
    {
      field: 'formerName',
      label: '曾用名',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      field: 'establishDate',
      label: '成立日期',
      component: 'DatePicker',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择日期',
        style: { width: '100%' },
        valueFormat: 'YYYY-MM-DD',
      },
    },
    {
      field: 'legalRepresentative',
      label: '法定代表人',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        maxlength: 64,
      },
    },
    {
      field: 'registeredCapital',
      label: '注册资本（万元）',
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
      field: 'paidCapital',
      label: '实缴资本（万元）',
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
      field: 'companyType',
      label: '公司类型',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: companyTypeOptions,
      },
    },
    {
      field: 'hasFixedTerm',
      label: '是否有固定期限',
      component: 'Select',
      colProps: { span: 12 },
      defaultValue: '无固定期限',
      componentProps: {
        placeholder: '请选择',
        options: fixedTermOptions,
      },
    },
    {
      field: 'operatingStartDate',
      label: '经营期限开始日期',
      component: 'DatePicker',
      colProps: { span: 12 },
      componentProps: ({ formModel }) => {
        const disabled = formModel.hasFixedTerm === '无固定期限';
        return {
          placeholder: disabled ? '-' : '请选择日期',
          style: { width: '100%' },
          valueFormat: 'YYYY-MM-DD',
          disabled,
        };
      },
    },
    {
      field: 'operatingEndDate',
      label: '经营期限结束日期',
      component: 'DatePicker',
      colProps: { span: 12 },
      componentProps: ({ formModel }) => {
        const disabled = formModel.hasFixedTerm === '无固定期限';
        return {
          placeholder: disabled ? '-' : '请选择日期',
          style: { width: '100%' },
          valueFormat: 'YYYY-MM-DD',
          disabled,
        };
      },
    },
    {
      field: 'industry',
      label: '行业',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        maxlength: 128,
      },
    },
    {
      field: 'registeredAddress',
      label: '注册地址',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        maxlength: 500,
      },
    },
    {
      field: 'region',
      label: '所属地区',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      field: 'industries',
      label: '所属产业',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        mode: 'multiple',
        options: industryOptions,
      },
    },
    {
      field: 'mainBusiness',
      label: '主营业务',
      component: 'InputTextArea',
      colProps: { span: 24 },
      componentProps: {
        placeholder: '请输入主营业务',
        autoSize: { minRows: 3, maxRows: 6 },
      },
    },
    {
      field: 'companyIntroduction',
      label: '公司简介',
      component: 'InputTextArea',
      colProps: { span: 24 },
      componentProps: {
        placeholder: '请输入公司简介',
        autoSize: { minRows: 3, maxRows: 6 },
      },
    },
  ];

  const [
    registerDetailBusinessForm,
    { getFieldsValue: getDetailBusinessFields, setFieldsValue: setDetailBusinessFields },
  ] = useForm({
    labelWidth: 180,
    labelAlign: 'left',
    rowProps: { gutter: 16 },
    schemas: detailBusinessFormSchemas,
    showActionButtonGroup: false,
  });

  // ===================== Tab2 企业管理信息表单 =====================
  const detailManagementFormSchemas: FormSchema[] = [
    {
      field: 'groupMainBusiness',
      label: '所属集团主业',
      colProps: { span: 12 },
      slot: 'groupMainBusiness',
    },
    {
      field: 'statePropertyCertNo',
      label: '国有产权登记证号',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      field: 'isMainBusinessInvestment',
      label: '是否属于主业内投资',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: yesNoOptions,
      },
    },
    {
      field: 'isPolicyInvestment',
      label: '是否属于政策性投资',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: yesNoOptions,
      },
    },
    {
      field: 'companyContactName',
      label: '公司联系人',
      colProps: { span: 12 },
      slot: 'companyContact',
    },
    {
      field: 'companyContactPhone',
      label: '公司联系人电话',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        maxlength: 32,
      },
    },
    {
      field: 'actualOfficeAddress',
      label: '实际办公地址',
      component: 'Input',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请输入',
        maxlength: 500,
      },
    },
    {
      field: 'departmentInfo',
      label: '部门信息',
      component: 'InputTextArea',
      colProps: { span: 24 },
      componentProps: {
        placeholder: '请注意，填写时采用一行一个部门的格式',
        autoSize: { minRows: 3, maxRows: 6 },
      },
    },
    {
      field: 'isListed',
      label: '是否上市',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: yesNoOptions,
      },
    },
    {
      field: 'isOutOfDistrict',
      label: '是否区外企业',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: yesNoOptions,
      },
    },
    {
      field: 'isDomestic',
      label: '是否境内',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: yesNoOptions,
      },
    },
    {
      field: 'isEquityDebt',
      label: '是否明股实债',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: yesNoOptions,
      },
    },
    {
      field: 'isConsolidated',
      label: '是否并表',
      component: 'Select',
      colProps: { span: 12 },
      componentProps: {
        placeholder: '请选择',
        options: yesNoOptions,
      },
    },
    {
      field: 'coordinates',
      label: '经纬度',
      colProps: { span: 12 },
      slot: 'coordinates',
    },
    {
      field: 'introImage1',
      label: '企业介绍图一',
      component: 'ImageUpload',
      colProps: { span: 12 },
      componentProps: {
        maxNumber: 1,
        api: qiniuUploadApiForImageUpload,
      },
    },
    {
      field: 'introImage2',
      label: '企业介绍图二',
      component: 'ImageUpload',
      colProps: { span: 12 },
      componentProps: {
        maxNumber: 1,
        api: qiniuUploadApiForImageUpload,
      },
    },
  ];

  const [
    registerDetailManagementForm,
    { getFieldsValue: getDetailManagementFields, setFieldsValue: setDetailManagementFields },
  ] = useForm({
    labelWidth: 180,
    labelAlign: 'left',
    rowProps: { gutter: 16 },
    schemas: detailManagementFormSchemas,
    showActionButtonGroup: false,
  });

  // ===================== 董监高信息表格 =====================
  const directorColumns = [
    { title: '董监高类别', dataIndex: 'category', width: 140 },
    { title: '姓名', dataIndex: 'name', width: 120 },
    { title: '职位', dataIndex: 'position', width: 120 },
    { title: '派出公司', dataIndex: 'dispatchCompanyName', width: 200 },
    { title: '任免文件', dataIndex: 'appointmentFile', width: 150 },
  ];

  const directorSupervisors = ref<DirectorSupervisorRow[]>([]);

  function createEmptyDirectorRow(): DirectorSupervisorRow {
    return {
      id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      category: undefined,
      name: undefined,
      position: undefined,
      dispatchCompanyId: undefined,
      dispatchCompanyName: undefined,
      appointmentFile: [],
    };
  }

  // ===================== 弹窗选择回调 =====================
  function handleOpenCompanySystemSelect() {
    emit('openTableSelect', { field: 'companySystem' });
  }

  function handleOpenGroupMainBusinessSelect() {
    emit('openTableSelect', { field: 'groupMainBusiness' });
  }

  function handleOpenUserSelector() {
    emit('openUserSelector');
  }

  /** 开发阶段：一键写入 Tab2 占位数据 */
  function fillDevMockData() {
    const today = new Date().toISOString().slice(0, 10);
    setDetailBusinessFields({
      companyShortName: '测试简称',
      companySystem: '0',
      companySystemName: '开发测试公司体系',
      formerName: '曾用名（可删改）',
      establishDate: today,
      legalRepresentative: '张三',
      registeredCapital: 5000,
      paidCapital: 3000,
      companyType: '有限责任公司',
      hasFixedTerm: '无固定期限',
      industry: '信息技术',
      registeredAddress: '北京市朝阳区测试路1号',
      region: '华北',
      industries: ['新一代信息技术产业'],
      mainBusiness: '【开发一键填充】主营业务占位文本。',
      companyIntroduction: '【开发一键填充】企业简介占位文本。',
    });
    setDetailManagementFields({
      groupMainBusiness: '0',
      groupMainBusinessName: '开发测试集团主业',
      statePropertyCertNo: 'CERT-2026-DEV',
      isMainBusinessInvestment: '是',
      isPolicyInvestment: '否',
      companyContactName: '李四',
      companyContactPhone: '13800138000',
      actualOfficeAddress: '上海市浦东新区测试路2号',
      departmentInfo: '研发部\n财务部',
      isListed: '否',
      isOutOfDistrict: '否',
      isDomestic: '是',
      isEquityDebt: '否',
      isConsolidated: '是',
      coordinates: '116.404,39.915',
    });
    directorSupervisors.value = [
      {
        id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        category: '内部董监高',
        name: '王五',
        position: '董事',
        dispatchCompanyId: undefined,
        dispatchCompanyName: undefined,
        appointmentFile: [],
      },
    ];
  }

  // ===================== 对外暴露的方法 =====================
  function getFormData() {
    const detailBusinessValues = getDetailBusinessFields();
    const detailManagementValues = getDetailManagementFields();

    return {
      detailBusinessInfo: detailBusinessValues,
      detailManagementInfo: detailManagementValues,
      directorSupervisors: directorSupervisors.value,
    };
  }

  /** 选项弹窗选中后：编码入 companySystem / groupMainBusiness，名称入 *Name（与 OpenAPI 及 adaptEnterpriseCreateToProfileDto 一致） */
  function setCompanySystem(data: { index: number; name: string; code?: string }) {
    const code =
      data.code !== undefined && data.code !== null && String(data.code).trim() !== ''
        ? String(data.code).trim()
        : String(data.index);
    setDetailBusinessFields({
      companySystem: code,
      companySystemName: data.name,
    });
  }

  function setGroupMainBusiness(data: { index: number; name: string; code?: string }) {
    const code =
      data.code !== undefined && data.code !== null && String(data.code).trim() !== ''
        ? String(data.code).trim()
        : String(data.index);
    setDetailManagementFields({
      groupMainBusiness: code,
      groupMainBusinessName: data.name,
    });
  }

  function setCompanyContact(data: PersonOption) {
    setDetailManagementFields({
      companyContactName: data.name,
    });
  }

  function setDirectorCompany(rowId: string, data: ParentCompanyOption) {
    const row = directorSupervisors.value.find((r) => r.id === rowId);
    if (row) {
      row.dispatchCompanyId = data.id;
      row.dispatchCompanyName = data.name;
    }
  }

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
   * 应用启信宝智能预填数据到 Tab2 表单
   * 集成边界：企业工商信息面板 + 企业管理信息面板（排除"公司简称"字段）
   */
  function applySmartPrefillData(data: QixinEnterpriseIntegratedDTO) {
    // ===== Tab2 企业工商信息 =====
    const businessFields: Record<string, any> = {};
    // 排除 companyShortName（公司简称）
    if (data.history_names?.length) {
      businessFields.formerName = data.history_names.join('；');
    }
    if (data.start_date) businessFields.establishDate = data.start_date;
    if (data.oper_name) businessFields.legalRepresentative = data.oper_name;
    const registeredCapital = parseCapitalToWan(data.regist_capi);
    if (registeredCapital !== undefined) businessFields.registeredCapital = registeredCapital;
    const paidCapital = parseCapitalToWan(data.actual_capi);
    if (paidCapital !== undefined) businessFields.paidCapital = paidCapital;
    if (data.econ_kind) businessFields.companyType = data.econ_kind;
    // 经营期限（term_end 可能返回 '-' 等无效值）
    const validTermEnd = data.term_end && data.term_end !== '-' ? data.term_end : undefined;
    if (validTermEnd) {
      businessFields.hasFixedTerm = '有固定期限';
      businessFields.operatingEndDate = validTermEnd;
    } else {
      businessFields.hasFixedTerm = '无固定期限';
    }
    if (data.term_start) businessFields.operatingStartDate = data.term_start;
    // 行业
    if (data.domains?.length) {
      businessFields.industry = data.domains.join('、');
    }
    if (data.address) businessFields.registeredAddress = data.address;
    if (data.district_name) businessFields.region = data.district_name;
    // 启信宝 `scope` → 表单「主营业务」`mainBusiness`（提交映射 `eiMainBusiness`）
    if (data.scope?.trim()) businessFields.mainBusiness = data.scope.trim();
    if (data.brief) businessFields.companyIntroduction = data.brief;

    setDetailBusinessFields(businessFields);

    // ===== Tab2 企业管理信息 =====
    const managementFields: Record<string, any> = {};
    if (data.contact?.telephone) managementFields.companyContactPhone = data.contact.telephone;
    if (data.contact?.address) managementFields.actualOfficeAddress = data.contact.address;
    // 是否上市：is_quoted "0" → "否", "1" → "是"
    if (data.is_quoted !== undefined && data.is_quoted !== null) {
      managementFields.isListed = data.is_quoted === '1' ? '是' : '否';
    }
    // 经纬度
    if (data.longitude != null && data.latitude != null) {
      managementFields.coordinates = `${data.longitude},${data.latitude}`;
    }

    setDetailManagementFields(managementFields);

    // ===== Tab2 董监高信息 =====
    if (data.employees?.length) {
      directorSupervisors.value = data.employees.map((emp) => ({
        id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        category: undefined, // 启信宝未返回董监高类别，需要用户手动选择
        name: emp.name,
        position: emp.job_title,
        dispatchCompanyId: undefined,
        dispatchCompanyName: undefined,
        appointmentFile: [],
      }));
    }
  }

  defineExpose({
    getFormData,
    setCompanySystem,
    setGroupMainBusiness,
    setCompanyContact,
    setDirectorCompany,
    applySmartPrefillData,
    fillDevMockData,
  });
</script>

<style lang="less" scoped>
  .tab2-content {
    min-width: 0;

    .section-card {
      margin-bottom: 16px;

      :deep(.ant-card-body) {
        min-width: 0;
      }
    }
  }
</style>
