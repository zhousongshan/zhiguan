<!--
  评分评级申报页面
  ================
  用于创建新的评分评级项目档案卡
-->
<template>
  <div class="enterprise-rating-new">
    <div class="page-header">
      <div class="header-nav" @click="handleBack">
        <ArrowLeftOutlined class="back-icon" />
        <span class="nav-text">评分评级 / 评分评级申报</span>
      </div>
    </div>

    <div class="page-content">
      <div class="top-card">
        <div class="top-bar">
          <div class="title-input-wrapper" style="width: 400px">
            <ASelect
              v-model:value="selectedProjectId"
              show-search
              :filter-option="false"
              placeholder="请输入项目名称进行搜索"
              class="title-input"
              :options="projectOptions"
              :field-names="{ label: 'label', value: 'value' }"
              @search="handleProjectSearch"
              @change="(val) => handleProjectChange(val)"
              style="width: 100%"
            >
              <template #dropdownRender="{ menuNode: menu }">
                <div>
                  <component :is="menu" />
                  <div v-if="projectHasMore" style="padding: 8px; text-align: center">
                    <AButton
                      type="link"
                      size="small"
                      :loading="projectLoadingMore"
                      @click="loadMoreProjects"
                    >
                      加载更多
                    </AButton>
                  </div>
                </div>
              </template>
            </ASelect>
          </div>
          <div class="action-buttons">
            <AButton :loading="submitting" @click="handleSave">保存</AButton>
            <AButton type="primary" :loading="submitting" @click="handleSubmit">提交</AButton>
          </div>
        </div>
        <div class="meta-row">{{ currentTime }}</div>
      </div>

      <div class="form-card">
        <RatingDetailEditTabs
          v-model:active-key="mainActiveTabKey"
          v-model:task-situation="taskSituationForm"
          v-model:rating-detail="ratingDetail"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';
  import { Select as ASelect, Button as AButton } from 'ant-design-vue';
  import { ArrowLeftOutlined } from '@ant-design/icons-vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import dayjs from 'dayjs';
  import type { EnterpriseRatingDetail } from '@/api/enterprise-rating/model';
  import { createEnterpriseRatingApplicationApi } from '@/api/enterprise-rating';
  import type { RatingTaskSituationFormModel } from '@/types/ratingDetailForm';
  import RatingDetailEditTabs from '@/components/RatingDetailEditTabs';
  import {
    ensureRatingDetailDraft,
    applyTaskSituationToProjectInfo,
  } from '@/views/asset-management-tasks/ratingDetailEditableHelpers';
  import type { Task } from '@/api/asset-management-tasks/model';
  /** 与接口一致的申报提交体（项目情况仅在 ratingDetail.projectInfo，与表单 v-model 的 taskSituationForm 不重复下发） */
  export interface EnterpriseRatingNewSavePayload {
    projectName: string;
    ratingDetail?: Partial<EnterpriseRatingDetail>;
  }
  import { enterpriseRatingAggregateApi } from '@/api/enterprise-rating';
  import { parseRatingLevelTagKind, RatingLevelTagKind } from '@/components/RatingLevelTag';
  import { searchParentCompanyPageApi } from '@/api/enterprise-archive';
  import type { ParentCompanyOption } from '@/api/enterprise-archive/model';

  defineOptions({
    name: 'EnterpriseRatingNew',
  });

  const router = useRouter();
  const { createMessage } = useMessage();

  const mainActiveTabKey = ref('project');
  const projectName = ref('');
  const selectedProjectId = ref<string>('');
  const currentTime = ref('');
  const submitting = ref(false);


  const ratingDetail = ref<Partial<EnterpriseRatingDetail>>({});
    const detailData = ref<Partial<Task>>({});
  ensureRatingDetailDraft(ratingDetail.value);

  const taskSituationForm = ref<RatingTaskSituationFormModel>({
    establishDate: '',
    companyIntro: '',
    companyType: undefined,
    industry: undefined,
    annualProgress: '',
    operatingCondition: '',
    specialNote: '',
    litigationInfo: '',
  });

  // 项目选择（复用企业档案的远程搜索+分页）
  const projectOptions = ref<{ label: string; value: string }[]>([]);
  const projectMap = ref<Map<string, ParentCompanyOption>>(new Map());
  const projectKeyword = ref('');
  const projectCurrent = ref(1);
  const projectSize = ref(20);
  const projectTotal = ref(0);
  const projectHasMore = ref(false);
  const projectLoadingMore = ref(false);

  async function loadProjectOptions(reset = false) {
    if (reset) {
      projectCurrent.value = 1;
      projectTotal.value = 0;
      projectHasMore.value = false;
      projectOptions.value = [];
      projectMap.value.clear();
    } else if (projectLoadingMore.value) {
      return;
    }
    projectLoadingMore.value = true;
    try {
      const page = await searchParentCompanyPageApi({
        keyword: projectKeyword.value,
        current: projectCurrent.value,
        size: projectSize.value,
      });
      const options = page.list.map((item) => {
        projectMap.value.set(item.id, item);
        return {
          label: item.name,
          value: item.id,
        };
      });
      const merged = reset ? options : [...projectOptions.value, ...options];
      const unique = Array.from(new Map(merged.map((item) => [item.value, item])).values());
      projectOptions.value = unique;
      projectTotal.value = page.total;
      projectHasMore.value = projectOptions.value.length < projectTotal.value;
    } catch {
      if (reset) {
        projectOptions.value = [];
      }
    } finally {
      projectLoadingMore.value = false;
    }
  }

  function handleProjectSearch(keyword: string) {
    projectKeyword.value = keyword || '';
    projectCurrent.value = 1;
    loadProjectOptions(true);
  }

  function loadMoreProjects(e?: Event) {
    e?.preventDefault();
    if (!projectHasMore.value || projectLoadingMore.value) return;
    projectCurrent.value += 1;
    loadProjectOptions(false);
  }

  function handleProjectChange(val: any) {
    const selectedValue = String(val ?? '');
    const selected = projectMap.value.get(selectedValue);
    projectName.value = selected?.name || '';
    detailData.value.id = Number(val || 0);
    if (!projectName.value) {
      projectName.value =
        projectOptions.value.find((item) => item.value === selectedValue)?.label || '';
    }
  }

  function buildPayload(): EnterpriseRatingNewSavePayload {
    ensureRatingDetailDraft(ratingDetail.value);
    applyTaskSituationToProjectInfo({ ratingDetail: ratingDetail.value }, taskSituationForm.value);
    return {
      projectName: projectName.value,
      ratingDetail: { ...ratingDetail.value },
    };
  }

  function handleBack() {
    router.push({ name: 'EnterpriseRatingList' });
  }

  async function handleSave() {
    const d = detailData.value;
    const rd = d.ratingDetail ?? {};
    const enterpriseId = Number(d.id) || 0;
    const dis = '0';
    const joinLines = (v) => {
      if (v == null) return '';
      return Array.isArray(v) ? v.filter(Boolean).join('\n') : String(v);
    };
    const joinWorkPlan = (rows) => {
      const list = rows ?? [];
      if (!list.length) return '';
      return list
        .map((w) => {
          const lab = w?.label ?? '';
          const c = w?.content ?? '';
          if (!lab && !c) return '';
          return lab && c ? `${lab}：${c}` : lab || c;
        })
        .filter(Boolean)
        .join('\n');
    };
    const parseRatingQuarterCycle = (q) => {
      const s = (q ?? '').trim();
      const m = /^(\d{4})Q([1-4])$/i.exec(s);
      if (!m) return { year: 0, month: '' };
      const year = Number(m[1]);
      const qn = Number(m[2]);
      return { year, month: String(qn * 3) };
    };
    const rid = (id) => {
      if (id === undefined || id === null || id === '') return undefined;
      if (typeof id === 'number' && Number.isFinite(id)) return id;
      if (typeof id === 'string' && /^\d+$/.test(id.trim())) return Number(id.trim());
      return undefined;
    };
    const toNum = (v) => {
      if (v === null || v === undefined || v === '') return 0;
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    };
    const qc = parseRatingQuarterCycle(rd.ratingQuarter ?? '');
    const ts = taskSituationForm.value;
    const resolveBusinessRating = (display) => {
      const s = String(display ?? '').trim();
      const k = parseRatingLevelTagKind(s);
      if (k === RatingLevelTagKind.SAFE) return 'SAFETY';
      if (k === RatingLevelTagKind.CONCERN) return 'ATTENTION';
      if (k) return String(k);
      if (
        ['EXCELLENT', 'RESPONSE', 'RISK', 'ATTENTION', 'DEVELOPMENT', 'SAFETY'].includes(s)
      ) {
        return s;
      }
      return '';
    };
    const grade = {
      id: rid(rd['currentGradeId']),
      enterpriseId,
      eiName: projectName.value || d.name || '',
      eiCreateTime: ts.establishDate ?? '',
      eiIndustry: ts.industry ?? rd.projectInfo?.industry ?? '',
      eiType: ts.companyType ?? rd.projectInfo?.companyType ?? '',
      eiCompanyProfile: ts.companyIntro ?? rd.projectInfo?.companyIntro ?? '',
      egQuarterCycle: rd.ratingQuarter ?? '',
      egGrade: rd.gradingInfo?.grade ?? '',
      businessRating: resolveBusinessRating(rd.gradingInfo?.businessRating),
      egScore: rd.gradingInfo?.totalScore ?? rd.ratingScore ?? 0,
      egBaseScore: rd.gradingInfo?.baseScore ?? 0,
      egAdditionalScore: rd.gradingInfo?.additionalScore ?? 0,
      egInstitution: '',
      egBusinessDetails: ts.operatingCondition ?? rd.projectInfo?.operatingCondition ?? '',
      egFinancialAnalysis: ts.annualProgress ?? rd.projectInfo?.annualProgress ?? '',
      egReason: ts.specialNote ?? rd.projectInfo?.specialNote ?? '',
      egRevenueGrowthRate: '',
      egNetProfitGrowthRate: '',
      egAssetLiabilityRatio: '',
      egBusinessRiskPrompt: rd.riskMatters ?? '',
      egGradeDetails: '',
      egScoringCriteriaJson: rd.gradingInfo?.scoringCriteria
        ? JSON.stringify(rd.gradingInfo.scoringCriteria)
        : '',
      egCoreBusinessProblems: joinLines(rd.coreIssues),
      egBusinessHighlights: joinLines(rd.highlights),
      egBusinessAnalysisResult: rd.ratingDescription ?? '',
      egFutureBusinessMonitor: joinWorkPlan(rd.workPlan),
      egDate: dayjs().format('YYYY-MM-DD'),
      egAnalysisYear: qc.year,
      egAnalysisMonth: qc.month,
      disabled: dis,
    };
    const mapRep = (row) => ({
      id: rid(row.id),
      enterpriseId,
      eprcRepurchaseObligor: row.obligor ?? '',
      eprcRepurchaseTriggerCondition: row.triggerCondition ?? '',
      eprcRepurchaseTime: row.repurchaseTime ?? '',
      eprcRepurchaseAmount: row.repurchaseAmount ?? 0,
      eprcRepurchaseRate: row.repurchaseRate ?? 0,
      eprcRepurchasePenalty: toNum(row.penaltyAgreement),
      eprcRepurchaseNote: row.remark ?? '',
      disabled: dis,
    });
    const mapKey = (row) => ({
      id: rid(row.id),
      enterpriseId,
      epkcTitle: row.title ?? '',
      epkcTriggerCondition: row.triggerCondition ?? '',
      epkcExecutionNode: row.executionNode ?? '',
      epkcInvolveRightsAndObligations: row.rightsObligations ?? '',
      epkcExecutionSituation: row.executionStatus ?? '',
      epkcNote: row.remark ?? '',
      disabled: dis,
    });
    const mapSh = (row) => ({
      id: rid(row.id),
      enterpriseId,
      shareholderType: '',
      shareholderName: row.shareholder ?? '',
      capital: row.subscribedAmount ?? 0,
      paidCapital: row.paidAmount ?? 0,
      stockRight: row.shareholdingRatio ?? 0,
      investmentTime: '',
      investmentMethod: '',
      holdingType: '',
      investmentValuation: 0,
      registeredCapitalUnit: '',
      paidAmountUnit: '',
      shareholderCompanyCode: '',
      disabled: dis,
    });
    const mapLoanBr = (loanType) => (row) => ({
      id: rid(row.id),
      enterpriseId,
      epgrLender: row.partyName ?? '',
      epgrLoanType: loanType,
      epgrLoanAmount: row.amount ?? 0,
      epgrLoanStartTime: row.startDate ?? '',
      epgrLoanEndTime: row.endDate ?? '',
      epgrLoanRate: row.rate ?? 0,
      epgrLoanOverdue: row.isOverdue ?? '',
      epgrSameEquityRatioLoan: row.isSameRatio ?? '',
      epgrNote: row.remark ?? '',
      disabled: dis,
    });
    const mapLoanLen = (loanType) => (row) => ({
      id: rid(row.id),
      enterpriseId,
      epgrBorrower: row.partyName ?? '',
      epgrLoanType: loanType,
      epgrLoanAmount: row.amount ?? 0,
      epgrLoanStartTime: row.startDate ?? '',
      epgrLoanEndTime: row.endDate ?? '',
      epgrLoanRate: row.rate ?? 0,
      epgrLoanOverdue: row.isOverdue ?? '',
      epgrSameEquityRatioLoan: row.isSameRatio ?? '',
      epgrNote: row.remark ?? '',
      disabled: dis,
    });
    const mapGuarGu = (guaranteeType) => (row) => ({
      id: rid(row.id),
      enterpriseId,
      epgrGuarantor: row.partyName ?? '',
      epgrLoanType: guaranteeType,
      epgrGuaranteeAmount: row.amount ?? 0,
      epgrGuaranteeStartTime: row.startDate ?? '',
      epgrGuaranteeEndTime: row.endDate ?? '',
      epgrGuaranteeRate: row.rate ?? 0,
      epgrMainDebtOverdue: row.isOverdue ?? '',
      epgrSameEquityRatioLoan: row.isSameRatio ?? '',
      epgrNote: row.remark ?? '',
      disabled: dis,
    });
    const mapGuarGa = (guaranteeType) => (row) => ({
      id: rid(row.id),
      enterpriseId,
      epgrGuaranteee: row.partyName ?? '',
      epgrLoanType: guaranteeType,
      epgrGuaranteeAmount: row.amount ?? 0,
      epgrGuaranteeStartTime: row.startDate ?? '',
      epgrGuaranteeEndTime: row.endDate ?? '',
      epgrGuaranteeRate: row.rate ?? 0,
      epgrMainDebtOverdue: row.isOverdue ?? '',
      epgrSameEquityRatioLoan: row.isSameRatio ?? '',
      epgrNote: row.remark ?? '',
      disabled: dis,
    });
    const mapLoanSection = (section, loanType, guaranteeType) => ({
      lenders: (section.lenders ?? []).map(mapLoanBr(loanType)),
      borrowers: (section.borrowers ?? []).map(mapLoanLen(loanType)),
      guarantors: (section.guarantors ?? []).map(mapGuarGu(guaranteeType)),
      guaranteedParties: (section.guaranteedParties ?? []).map(mapGuarGa(guaranteeType)),
    });
    const payload = {
      enterpriseId,
      grade,
      shareholderInfoList: (rd.topShareholders ?? []).map(mapSh),
      repurchaseClauseList: (rd.repurchaseClauses ?? []).map(mapRep),
      keyClauseList: (rd.otherKeyClauses ?? []).map(mapKey),
      internalLoanGuarantee: mapLoanSection(
        rd.internalLoanGuarantee ?? {},
        '对内借款担保',
        '对内担保',
      ),
      externalLoanGuarantee: mapLoanSection(
        rd.externalLoanGuarantee ?? {},
        '对外借款担保',
        '对外担保',
      ),
    };
    try {
      await enterpriseRatingAggregateApi(payload as never);
      createMessage.success('保存成功');
    } catch {
      createMessage.error('保存失败');
    }
  }

  async function handleSubmit() {
    if (!projectName.value.trim()) {
      createMessage.warning('请输入项目名称');
      return;
    }
    try {
      submitting.value = true;
      const payload = buildPayload();
      await createEnterpriseRatingApplicationApi(payload);
      createMessage.success('提交成功');
    } catch {
      createMessage.error('提交失败');
    } finally {
      submitting.value = false;
    }
  }

  onMounted(() => {
    currentTime.value = dayjs().format('YYYY-MM-DD HH:mm');
    loadProjectOptions(true);
  });
</script>

<style lang="less" scoped>
  .enterprise-rating-new {
    display: flex;
    flex-direction: column;
    height: 100%;
    background-color: #f0f2f5;

    .page-header {
      padding: 12px 24px;
      background-color: #f5f5f5;

      .header-nav {
        display: flex;
        align-items: center;
        color: #595959;
        font-size: 14px;
        cursor: pointer;

        &:hover {
          color: #1890ff;
        }

        .back-icon {
          margin-right: 8px;
          font-size: 14px;
        }
      }
    }

    .page-content {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 16px 24px;
      overflow: auto;
    }

    .top-card {
      .top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;

        .title-input-wrapper {
          flex: 1;
          max-width: 400px;

          .title-input {
            font-size: 16px;
          }
        }

        .action-buttons {
          display: flex;
          gap: 8px;
        }
      }

      .meta-row {
        margin-bottom: 16px;
        color: #8c8c8c;
        font-size: 13px;
      }
    }

    .form-card {
      flex: 1;
      padding: 24px;
      overflow: auto;
      border-radius: 6px;
      background: #fff;
    }
  }
</style>
