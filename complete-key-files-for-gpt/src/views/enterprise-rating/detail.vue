<!--
  评分评级详情页面
  ================
  展示企业评分评级的详细信息，包含：
  - 上半部分：企业基本信息（PageHeader；评级与说明在左，核心问题/经营亮点在右）
  - 下半部分：左侧锚点导航 + 右侧9个内容小节
-->
<template>
  <div class="enterprise-rating-detail">
    <!-- 顶部 PageHeader -->
    <div class="page-header">
      <PageBackBreadcrumb
        root-label="项目管理评价"
        :root-to="{ name: 'EnterpriseRatingList' }"
        :segments="detailBreadcrumbSegments"
      />
    </div>

    <div class="scroll-container">
      <!-- 企业名称行 + 操作按钮 -->
      <div class="info-header">
        <div class="company-name-row">
          <span class="company-name">{{ detailData.name }}</span>
          <div class="header-actions">
            <AButton type="primary" @click="handleExportReport">
              <template #icon><ExportOutlined /></template>
              导出报告
            </AButton>
            <ASelect
              v-model:value="selectedQuarter"
              :options="quarterOptions"
              style="width: 180px; margin-left: 12px"
              @change="handleQuarterChange"
            />
          </div>
        </div>

        <!-- 评级 + 问题/亮点：左右布局 -->
        <div class="rating-summary-row">
          <div class="rating-column">
            <div class="rating-row">
              <span class="rating-label">当前经营评级</span>
              <span class="rating-score">{{ detailData.ratingScore }}分</span>
              <ATag :color="getRatingColor(detailData.ratingLevel)">{{
                RATING_LEVEL_TAG_LABEL[detailData.ratingLevel]
              }}</ATag>
              <!-- <RatingLevelTag :level="detailData.ratingLevel" /> -->
            </div>
            <div class="rating-desc">{{ detailData.ratingDescription }}</div>
          </div>
          <div class="issues-highlights-column">
            <div class="section-title">核心经营问题</div>
            <div class="issue-list">
              <span
                v-for="(issue, index) in detailData.coreIssues || []"
                :key="index"
                class="issue-item"
              >
                <InfoCircleFilled class="issue-icon" />
                {{ issue }}
              </span>
            </div>
            <div class="section-title">经营亮点</div>
            <div class="highlight-list">
              <span
                v-for="(highlight, index) in detailData.highlights || []"
                :key="index"
                class="highlight-item"
              >
                {{ highlight }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 下半部分：左右分栏 -->
      <div class="detail-body">
        <!-- 左侧侧边导航栏 -->
        <div class="side-nav">
          <div
            v-for="(nav, index) in navItems"
            :key="nav.key"
            class="nav-item"
            :class="{ active: activeNav === nav.key }"
            @click="scrollToSection(nav.key, index)"
          >
            {{ nav.label }}
          </div>
        </div>

        <!-- 右侧主内容区 -->
        <div ref="contentRef" class="main-content" @scroll="handleScroll">
          <!-- 项目情况 -->
          <div ref="sectionProjectRef" class="content-section">
            <div class="content-section-title">项目情况</div>
            <div class="content-section-body">
              <!-- 基础信息 -->
              <div class="block-title">基础情况</div>
              <div class="kv-list">
                <div class="kv-item">
                  <span class="kv-label">成立时间：</span>
                  <span class="kv-value">{{ detailData.projectInfo?.establishDate }}</span>
                </div>
                <div class="kv-item">
                  <span class="kv-label">公司简介：</span>
                  <span class="kv-value">{{ detailData.projectInfo?.companyIntro }}</span>
                </div>
                <div class="kv-item">
                  <span class="kv-label">所属行业：</span>
                  <span class="kv-value">{{ detailData.projectInfo?.industry }}</span>
                </div>
                <div class="kv-item">
                  <span class="kv-label">公司类型：</span>
                  <span class="kv-value">{{ detailData.projectInfo?.companyType }}</span>
                </div>
              </div>

              <!-- 长文本区块 -->
              <div class="text-block">
                <div class="block-title">年度事项进展</div>
                <div class="block-content">{{ detailData.projectInfo?.annualProgress }}</div>
              </div>
              <div class="text-block">
                <div class="block-title">经营情况</div>
                <div class="block-content">{{ detailData.projectInfo?.operatingCondition }}</div>
              </div>
              <div class="text-block">
                <div class="block-title">特别说明</div>
                <div class="block-content">{{ detailData.projectInfo?.specialNote }}</div>
              </div>
              <div class="text-block">
                <div class="block-title">涉诉情况</div>
                <div class="block-content">{{ detailData.projectInfo?.litigationInfo }}</div>
              </div>
            </div>
          </div>

          <!-- 集团股东权益 -->
          <div ref="sectionShareholderRef" class="content-section">
            <div class="content-section-title">集团股东权益</div>
            <div class="content-section-body">
              <ATable
                :columns="shareholderEquityColumns"
                :data-source="detailData.shareholderEquity || []"
                :pagination="false"
                size="small"
                bordered
                row-key="investor"
              >
                <template #summary>
                  <ATableSummary>
                    <ATableSummaryRow>
                      <ATableSummaryCell :index="0">合计</ATableSummaryCell>
                      <ATableSummaryCell :index="1" />
                      <ATableSummaryCell :index="2" align="right">
                        {{ detailData.shareholderEquityTotal?.paidAmountTotal?.toLocaleString() }}
                      </ATableSummaryCell>
                      <ATableSummaryCell :index="3" align="right">
                        {{ detailData.shareholderEquityTotal?.shareholdingRatioTotal }}
                      </ATableSummaryCell>
                      <ATableSummaryCell :index="4" />
                    </ATableSummaryRow>
                  </ATableSummary>
                </template>
              </ATable>
            </div>
          </div>

          <!-- 特殊权利 -->
          <div ref="sectionSpecialRightsRef" class="content-section">
            <div class="content-section-title">特殊权利</div>
            <div class="content-section-body">
              <!-- 回购条款 -->
              <div class="block-title">回购条款</div>
              <ATable
                :columns="repurchaseColumns"
                :data-source="detailData.repurchaseClauses || []"
                :pagination="false"
                size="small"
                bordered
                row-key="obligor"
              />

              <!-- 其他关键条款 -->
              <div class="block-title" style="margin-top: 24px">其他关键条款</div>
              <div
                v-for="(clause, index) in detailData.otherKeyClauses || []"
                :key="index"
                class="key-clause-item"
                :class="{
                  'has-border': Number(index) < (detailData.otherKeyClauses || []).length - 1,
                }"
              >
                <div class="clause-title">{{ clause.title }}</div>
                <div class="kv-list compact">
                  <div class="kv-item">
                    <span class="kv-label">触发条件：</span>
                    <span class="kv-value pre-wrap">{{ clause.triggerCondition }}</span>
                  </div>
                  <div class="kv-item">
                    <span class="kv-label">执行节点：</span>
                    <span class="kv-value pre-wrap">{{ clause.executionNode }}</span>
                  </div>
                  <div class="kv-item">
                    <span class="kv-label">涉及权力义务：</span>
                    <span class="kv-value pre-wrap">{{ clause.rightsObligations }}</span>
                  </div>
                  <div class="kv-item">
                    <span class="kv-label">执行情况：</span>
                    <span class="kv-value">{{ clause.executionStatus }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 前十大股东 -->
          <div ref="sectionTopShareholdersRef" class="content-section">
            <div class="content-section-title">前十大股东</div>
            <div class="content-section-body">
              <ATable
                :columns="topShareholderColumns"
                :data-source="detailData.topShareholders || []"
                :pagination="false"
                size="small"
                bordered
                row-key="shareholder"
              />
            </div>
          </div>

          <!-- 对内借款担保 -->
          <div ref="sectionInternalLoanRef" class="content-section">
            <div class="content-section-title">对内借款担保</div>
            <div class="content-section-body">
              <!-- 借出方 -->
              <div class="block-title">借出方</div>
              <ATable
                :columns="internalLenderColumns"
                :data-source="detailData.internalLoanGuarantee?.lenders || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />
              <div class="table-note">
                借出方为集团体系内的股东借款或兄弟公司往来借款，不含银行、债券及其他金融借款。
              </div>

              <!-- 借入方 -->
              <div class="block-title" style="margin-top: 20px">借入方</div>
              <ATable
                :columns="internalBorrowerColumns"
                :data-source="detailData.internalLoanGuarantee?.borrowers || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />
              <div class="table-note">
                借入方为本公司向集团体系内的资金调配往来及借款，包括向集团提供资金往来归集及兄弟单位借款。
              </div>

              <!-- 担保方 -->
              <div class="block-title" style="margin-top: 20px">担保方</div>
              <ATable
                :columns="internalGuarantorColumns"
                :data-source="detailData.internalLoanGuarantee?.guarantors || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />

              <!-- 被担保方 -->
              <div class="block-title" style="margin-top: 20px">被担保方</div>
              <ATable
                :columns="internalGuaranteedColumns"
                :data-source="detailData.internalLoanGuarantee?.guaranteedParties || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />
            </div>
          </div>

          <!-- 对外借款担保 -->
          <div ref="sectionExternalLoanRef" class="content-section">
            <div class="content-section-title">对外借款担保</div>
            <div class="content-section-body">
              <!-- 借出方 -->
              <div class="block-title">借出方</div>
              <ATable
                :columns="externalLenderColumns"
                :data-source="detailData.externalLoanGuarantee?.lenders || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />

              <!-- 借入方 -->
              <div class="block-title" style="margin-top: 20px">借入方</div>
              <ATable
                :columns="externalBorrowerColumns"
                :data-source="detailData.externalLoanGuarantee?.borrowers || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />

              <!-- 担保方 -->
              <div class="block-title" style="margin-top: 20px">担保方</div>
              <ATable
                :columns="externalGuarantorColumns"
                :data-source="detailData.externalLoanGuarantee?.guarantors || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />

              <!-- 被担保方 -->
              <div class="block-title" style="margin-top: 20px">被担保方</div>
              <ATable
                :columns="externalGuaranteedColumns"
                :data-source="detailData.externalLoanGuarantee?.guaranteedParties || []"
                :pagination="false"
                size="small"
                bordered
                row-key="partyName"
              />
            </div>
          </div>

          <!-- 风险事项 -->
          <div ref="sectionRiskRef" class="content-section">
            <div class="content-section-title">风险事项</div>
            <div class="content-section-body">
              <div class="block-content">{{ detailData.riskMatters }}</div>
            </div>
          </div>

          <!-- 工作计划 -->
          <div ref="sectionWorkPlanRef" class="content-section">
            <div class="content-section-title">工作计划</div>
            <div class="content-section-body">
              <div class="work-plan-list">
                <div
                  v-for="(plan, index) in detailData.workPlan || []"
                  :key="index"
                  class="work-plan-item"
                >
                  <span class="plan-index">{{ Number(index) + 1 }}、</span>
                  <!-- <span class="plan-label">{{ plan.label }}：</span> -->
                  <span class="plan-content">{{ formatWorkPlanEntry(plan as string | WorkPlanItem) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 分级情况（原 static/grading-info.html 内嵌展示） -->
          <div ref="sectionGradingRef" class="content-section">
            <div class="content-section-title">分级情况</div>
            <div class="content-section-body">
              <div class="grading-info-embedded">
                <div class="grading-page-container">
                  <!-- 一、企业基础情况 -->
                  <div class="grading-card grading-card--tight-top">
                    <div class="grading-title-level2">一、企业基础情况</div>
                    <div class="grading-key-value-grid">
                      <div class="grading-key-label">企业性质</div>
                      <div class="grading-value-text">{{
                        detailData?.gradingInfo?.enterpriseNature
                      }}</div>
                      <div class="grading-key-label">评分</div>
                      <div class="grading-value-text">{{
                        detailData?.gradingInfo?.totalScore
                      }}</div>
                      <div class="grading-key-label">等级</div>
                      <div class="grading-value-text">{{
                        detailData?.gradingInfo?.businessRating
                      }}</div>
                    </div>
                  </div>

                  <!-- 二、本期评价详情 -->
                  <div class="grading-card">
                    <div class="grading-title-level2">二、本期评价详情</div>

                    <!-- 基础指标分 -->
                    <div class="grading-collapse-panel">
                      <div class="grading-collapse-header" @click="toggleGradingPanel('panel1')">
                        基础指标分（{{ detailData?.score_details?.basicScore }}/{{detailData?.score_details?.basicTotalScore}}分）
                        <span class="grading-collapse-icon">{{
                          gradingPanelOpen.panel1 ? '▼' : '▶'
                        }}</span>
                      </div>
                      <div v-show="gradingPanelOpen.panel1" class="grading-collapse-content">
                        <table class="grading-detail-table">
                          <thead>
                            <tr>
                              <th>指标名称</th>
                              <th>计算公式</th>
                              <th>本期指标值</th>
                              <th>判定标准</th>
                              <th>单项满分</th>
                              <th>单项得分</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="item in detailData?.score_details?.basic_indicators || []">
                              <td>{{ item.name }}</td>
                              <td>{{ item.formula }}</td>
                              <td>{{ item.value_display }}</td>
                              <td>{{ getJudgementStandard(item.name) }}</td>
                              <td>10</td>
                              <td>{{ item.score }}</td>
                
                            </tr>

                            <tr>
                              <td colspan="4" class="grading-subtotal-cell">分项合计</td>
                              <td>{{ detailData?.score_details?.basicTotalScore }}</td>
                              <td>{{ detailData?.score_details?.basicScore }}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- 经营阶段指标分 -->
                    <div class="grading-collapse-panel">
                      <div class="grading-collapse-header" @click="toggleGradingPanel('panel2')">
                        经营阶段指标分（{{ detailData?.score_details?.stageScore }}/{{ detailData?.score_details?.stageTotalScore }}分）
                        <span class="grading-collapse-icon">{{
                          gradingPanelOpen.panel2 ? '▼' : '▶'
                        }}</span>
                      </div>
                      <div v-show="gradingPanelOpen.panel2" class="grading-collapse-content">
                        <table class="grading-detail-table">
                          <thead>
                            <tr>
                              <th>指标名称</th>
                              <th>计算公式</th>
                              <th>本期指标值</th>
                              <th>判定标准</th>
                              <th>单项满分</th>
                              <th>单项得分</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="item in detailData?.score_details?.stage_indicators || []">
                              <td>{{ item.name }}</td>
                              <td>{{ item.formula }}</td>
                              <td>{{ item.value_display }}</td>
                              <td>{{ getJudgementStandard(item.name) }}</td>
                              <td>10</td>
                              <td>{{ item.score }}</td>
                            </tr>

                            <tr>
                              <td colspan="4" class="grading-subtotal-cell">分项合计</td>
                              <td>{{ detailData?.score_details?.stageTotalScore }}</td>
                              <td>{{detailData?.score_details?.stageScore}}</td>           
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- 现金流指标分 -->
                    <div class="grading-collapse-panel">
                      <div class="grading-collapse-header" @click="toggleGradingPanel('panel3')">
                        现金流指标分（{{ detailData?.score_details?.cashflowScore }}/{{detailData?.score_details?.cashflowTotalScore}}分）
                        <span class="grading-collapse-icon">{{
                          gradingPanelOpen.panel3 ? '▼' : '▶'
                        }}</span>
                      </div>
                      <div v-show="gradingPanelOpen.panel3" class="grading-collapse-content">
                        <table class="grading-detail-table">
                          <thead>
                            <tr>
                              <th>指标名称</th>
                              <th>计算公式</th>
                              <th>本期指标值</th>
                              <th>判定标准</th>
                              <th>单项满分</th>
                              <th>单项得分</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="item in detailData?.score_details?.cashflow_indicators || []"
                            >
                              <td>{{ item.name }}</td>
                              <td>{{ item.formula }}</td>
                              <td>{{ item.value_display }}</td>
                              <td>{{ getJudgementStandard(item.name) }}</td>
                              <td>10</td>
                              <td>{{ item.score }}</td>
                            </tr>

                            <tr>
                              <td colspan="4" class="grading-subtotal-cell">分项合计</td>
                              <td>{{ detailData?.score_details?.cashflowTotalScore }}</td>
                              <td>{{detailData?.score_details?.cashflowScore}}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- 预算指标分 -->
                    <div class="grading-collapse-panel">
                      <div class="grading-collapse-header" @click="toggleGradingPanel('panel4')">
                        预算指标分（不参与参股企业评价）
                        <span class="grading-collapse-icon">{{
                          gradingPanelOpen.panel4 ? '▼' : '▶'
                        }}</span>
                      </div>
                      <div v-show="gradingPanelOpen.panel4" class="grading-collapse-content">
                        <table class="grading-detail-table">
                          <thead>
                            <tr>
                              <th>指标名称</th>
                              <th>计算公式</th>
                              <th>本期指标值</th>
                              <th>判定标准</th>
                              <th>单项满分</th>
                              <th>单项得分</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="item in detailData?.score_details?.budget_indicators || []">
                              <td>{{ item.name }}</td>
                              <td>{{ item.formula }}</td>
                              <td>{{ item.value_display }}</td>
                              <td>{{ getJudgementStandard(item.name) }}</td>
                              <td>10</td>
                              <td>{{ item.score }}</td>
               
                            </tr>
                      
                            <tr>
                              <td colspan="4" class="grading-subtotal-cell">分项合计</td>
                              <td>{{ detailData?.score_details?.budgetTotalScore }}</td>
                              <td>{{detailData?.score_details?.budgetScore}}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div class="grading-title-level3">财务指标得分</div>

                    <div class="grading-total-score-card">
                      <div class="grading-total-score-info">
                        <div class="grading-total-score-name">财务指标合计分</div>
                        <div class="grading-total-score-value">{{detailData?.score_details?.realScore}}/{{detailData?.score_details?.realTotalScore}}分</div>
                      </div>
                      <div class="grading-total-progress-bar-container">
                        <div
                          class="grading-total-progress-bar-fill"
                          :style="{ width: `${gradingFinancialProgressPercent}%` }"
                        ></div>
                      </div>
                    </div>
                    <div class="grading-title-level3">附加分说明</div>
                    <div class="grading-tag-positive">+{{detailData?.gamma}}分（满分10分）</div>
                    <p class="grading-paragraph grading-paragraph--spaced">
                      企业业务长期保持稳定增长，营收和利润波动较小，市场占有率稳定，具备自体造血能力；经营合规性良好，无重大诉讼、仲裁事项，无涉稳重大风险及负面舆情，公司治理结构完善，符合正向附加分加分标准。
                    </p>

                    <div class="grading-title-level3">评价总分计算</div>
                    <div class="grading-calc-card">
                      <p class="grading-calc-text">评分公式：<strong>T=10/α × β ± γ</strong></p>
                      <p class="grading-param-text">
                        α：项目评价表中的指标总数（本次参与评分的财务指标共{{ detailData?.score_details?.realTotalScore/10 }}项，参股企业不参与预算指标评价）
                      </p>
                      <p class="grading-param-text">
                        β：项目评分（所有财务指标实际得分总和，本次合计{{ gradingFormulaBetaDisplay }}分）
                      </p>
                      <p class="grading-param-text">γ：附加分（本次正向加分{{ detailData?.gamma }}分）</p>
                      <p class="grading-param-text">T：项目评价总分</p>
                      <p class="grading-calc-text">
                        计算过程：<strong>T = (10/{{ gradingFormulaAlphaDisplay }}) × {{ gradingFormulaBetaDisplay }} + {{ gradingFormulaGammaDisplay }} ≈ {{ gradingFormulaApproxDisplay }} + {{ gradingFormulaGammaDisplay }} = {{ gradingFormulaResultDisplay.toFixed(2) }}分</strong>
                      </p>
                      <div class="grading-total-score-card grading-total-score-card--final">
                        <div class="grading-total-score-info">
                          <div class="grading-total-score-name">最终本期评价总分</div>
                          <div class="grading-total-score-subtitle">综合得分（含附加分）</div>
                          <div class="grading-total-score-value">
                            {{ gradingFormulaResultDisplay.toFixed(2) }}/100分
                          </div>
                        </div>
                        <div class="grading-total-progress-bar-container">
                          <div
                            class="grading-total-progress-bar-fill"
                            :style="{ width: `${gradingResultProgressPercent}%` }"
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 三、评价分级全周期跟踪 -->
                  <div class="grading-card grading-card--tight-bottom">
                    <div class="grading-title-level2">三、评价分级全周期跟踪</div>

                    <div class="grading-title-level3">3.1 上期评价跟踪</div>
                    <div class="grading-tag-grade-prev">发展级</div>
                    <p class="grading-paragraph">上期评价总分：48分</p>

                    <p class="grading-bold-lead">上期评价管理建议：</p>
                    <ul class="grading-advice-list">
                      <li
                        >持续优化资产负债结构，严控资产负债率波动，压降负债规模，提升资产周转效率</li
                      >
                      <li
                        >加快核心业务拓展，细化营收与利润目标拆解，提升同比增长幅度，强化市场竞争力</li
                      >
                      <li>建立预算全流程跟踪机制，强化季度目标管控，提升预算达成率</li>
                      <li
                        >加强现金流精细化管理，优化资金配置，保障经营性现金流稳定，筑牢风险防线</li
                      >
                    </ul>

                    <p class="grading-bold-lead">上期建议落实情况：</p>
                    <ul class="grading-advice-list">
                      <li>
                        已完成资产负债结构优化，资产负债率维持在行业合理区间，负债规模较上年同期大幅下降，总资产周转率稳步提升，完成既定优化目标
                      </li>
                      <li>
                        已完成核心业务布局拓展，主营业务实现持续稳定增长，营收、净利润同比增速均达标，市场竞争力稳步提升
                      </li>
                      <li>
                        已搭建预算动态跟踪与复盘机制，但本季度受市场环境变化、项目交付周期延后影响，营收及利润目标未达成，预算管理目标未完成
                      </li>
                      <li>
                        已完成现金流全流程监控体系搭建，货币资金储备充裕，现金流自给率处于安全区间，经营现金流风险整体可控，完成现金流管理目标
                      </li>
                    </ul>

                    <div class="grading-title-level3">3.2 本期评价结果</div>
                    <div class="grading-tag-grade-curr">发展级</div>
                    <p class="grading-paragraph">本期评价总分：{{detailData?.full_total_score}}分</p>

                    <p class="grading-bold-lead">本期评价管理建议：</p>
                    <ul class="grading-advice-list">
                      <li>
                        针对本季度预算目标未完成情况，细化下季度业务目标拆解，明确责任主体与落地时间节点，制定专项追赶方案，全力推进年度预算进度达成
                      </li>
                      <li>
                        持续深化主营业务协同，推动与集团核心业务线的供应链联动，本月内完成2场业务对接，输出协同落地清单，拓展业务增量
                      </li>
                      <li>
                        加强资产总额动态管理，优化资产配置效率，扭转资产总额较年初下降的趋势，进一步提升总资产周转效率
                      </li>
                      <li>
                        持续强化现金流精细化管理，在保障资金安全的前提下优化货币资金配置效率，提升资金收益，持续巩固企业自体造血能力
                      </li>
                      <li>
                        完善内部治理与风险管控机制，常态化开展经营风险排查，严控经营合规风险，确保企业持续稳健运营
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch, nextTick, h } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import {
    Button as AButton,
    Select as ASelect,
    Tag as ATag,
    Table as ATable,
    TableSummary as ATableSummary,
    Tooltip as ATooltip,
  } from 'ant-design-vue';
  import { ExportOutlined, InfoCircleFilled, InfoCircleOutlined } from '@ant-design/icons-vue';
  import { useMessage } from '@/hooks/web/useMessage';
  import { useLoading } from '@/components/Loading';
  import { PageBackBreadcrumb, type PageBackBreadcrumbSegment } from '@/components/Page';
  import { getEnterpriseRatingDetailApi, getScoreingDetailApi } from '@/api/enterprise-rating';
  import type {
    EnterpriseRatingDetail,
    QuarterOption,
    EnterpriseRatingAggregateApiResult,
    EnterpriseRatingLoanGuaranteeBlockApi,
    WorkPlanItem,
  } from '@/api/enterprise-rating/model';
  import { RATING_LEVEL_TAG_LABEL } from '@/components/RatingLevelTag';
  // 使用 Table.Summary 子组件
  const ATableSummaryRow = ATableSummary.Row;
  const ATableSummaryCell = ATableSummary.Cell;

  defineOptions({
    name: 'EnterpriseRatingDetail',
  });

  const route = useRoute();
  const router = useRouter();
  const { createMessage } = useMessage();
  const [openFullLoading, closeFullLoading] = useLoading({ tip: '加载中...' });

  const enterpriseId = computed(() => String(route.params.id || ''));
  const reportId = computed(() => String(route.params.period || ''));

  const detailBreadcrumbSegments = computed<PageBackBreadcrumbSegment[]>(() => {
    const id = enterpriseId.value;
    return [
      {
        label: '历史评分评级',
        ...(id ? { to: { name: 'EnterpriseRatingHistory', params: { id } } } : {}),
      },
      { label: '当期季度评分评级' },
    ];
  });

  const selectedQuarter = ref('');
  const quarterOptions = ref<QuarterOption[]>([]);
  const detailData = reactive<Partial<EnterpriseRatingDetail>>({});

  const gradingFormulaAlphaDisplay = computed(() => {
    const realTotalScore = Number(detailData?.score_details?.realTotalScore ?? 0);
    return realTotalScore / 10;
  });
  const gradingFormulaBetaDisplay = computed(() => Number(detailData?.score_details?.realScore ?? 0));
  const gradingFormulaGammaDisplay = computed(() => Number(detailData?.gamma ?? 0));
  const gradingFormulaApproxDisplay = computed(() => {
    const realTotalScore = Number(detailData?.score_details?.realTotalScore ?? 0);
    const realScore = Number(detailData?.score_details?.realScore ?? 0);
    if (!realTotalScore) return 0;
    return Number((((100 / realTotalScore) * realScore + gradingFormulaGammaDisplay.value).toFixed(2)));
  });
  const gradingFormulaResultDisplay = computed(() => {
    const realTotalScore = Number(detailData?.score_details?.realTotalScore ?? 0);
    const realScore = Number(detailData?.score_details?.realScore ?? 0);
    if (!realTotalScore) return gradingFormulaGammaDisplay.value;
    return (100 / realTotalScore) * realScore  + gradingFormulaGammaDisplay.value;
  });
  const gradingResultProgressPercent = computed(() => {
    const score = gradingFormulaResultDisplay.value;
    return Math.max(0, Math.min(100, score));
  });

  // 内容区域 refs
  const contentRef = ref<HTMLElement>();
  const sectionProjectRef = ref<HTMLElement>();
  const sectionShareholderRef = ref<HTMLElement>();
  const sectionSpecialRightsRef = ref<HTMLElement>();
  const sectionTopShareholdersRef = ref<HTMLElement>();
  const sectionInternalLoanRef = ref<HTMLElement>();
  const sectionExternalLoanRef = ref<HTMLElement>();
  const sectionRiskRef = ref<HTMLElement>();
  const sectionGradingRef = ref<HTMLElement>();
  const sectionWorkPlanRef = ref<HTMLElement>();

  // 导航项
  const navItems = [
    { key: 'project', label: '项目情况' },
    { key: 'shareholder', label: '集团股东权益' },
    { key: 'specialRights', label: '特殊权利' },
    { key: 'topShareholders', label: '前十大股东' },
    { key: 'internalLoan', label: '对内借款担保' },
    { key: 'externalLoan', label: '对外借款担保' },
    { key: 'risk', label: '风险事项' },
    { key: 'workPlan', label: '工作计划' },
    { key: 'grading', label: '分级情况' },
  ];

  const activeNav = ref('project');

  const indicatorStandardRules: Array<{ match: string; text: string }> = [
    {
      match: '资产负债率',
      text: '10分：资产负债率≤60%；5分：60%＜资产负债率≤75%；0分：资产负债率＞75%',
    },
    {
      match: '毛利率',
      text: '10分：毛利率≥30%；5分：5%＜毛利率＜30%；0分：毛利率≤5%',
    },
    {
      match: '净利率',
      text: '10分：净利率≥10%；5分：1%＜净利率＜10%；0分：净利率≤1%',
    },
    {
      match: '现金比率',
      text: '10分：现金比率≥20%；5分：5%＜现金比率＜20%；0分：现金比率≤5%',
    },
    {
      match: '流动比率',
      text: '10分：流动比率≥150%；5分：80%＜流动比率＜150%；0分：流动比率≤80%',
    },
    {
      match: '总资产周转率',
      text: '10分：总资产周转率≥80%；5分：40%＜总资产周转率＜80%；0分：总资产周转率≤40%',
    },
    {
      match:'现金流量净额同比变动',
      text:''
    },
    {
      match: '管理费用占收入比重同比变动比例',
      text: '10分：管理费用比重减少≥10%；5分：管理费用比重减少≥0%；0分：管理费用比重减少＜0%',
    },
    {
      match: '管理费用占收入比重环比变动比例',
      text: '10分：管理费用比重减少≥10%；5分：管理费用比重减少≥0%；0分：管理费用比重减少＜0%',
    },
    {
      match: '管理费用占收入比重',
      text: '10分：管理费用占收入比重≤9%；7分：管理费用占收入比重≥10%-15%；3分：管理费用占收入比重≥16%-20%；0分：管理费用占收入比重＞20%',
    },
    {
      match: '营收达成率',
      text: '10分：本期营收完成度≥100%；8分：80%≤本期完成度＜100%；6分：60%≤本期完成度＜80%；4分：40%≤本期完成度＜60%；2分：20%≤本期完成度＜40%；0分：本期完成度＜20%',
    },
    {
      match: '净利润达成率',
      text: '10分：本期净利润完成度≥100%；8分：80%≤本期完成度＜100%；6分：60%≤本期完成度＜80%；4分：40%≤本期完成度＜60%；2分：20%≤本期完成度＜40%；0分：本期完成度＜20%',
    },
    {
      match: '营收环比增长率',
      text: '10分：连续2期环比增长≥10%；8分：本期环比增长≥5%；6分：本期环比持平或小幅增长（0-5%）；4分：本期环比下降≤5%；2分：本期环比下降5%-10%；0分：本期环比下降＞10%，或连续2期负增长',
    },
    {
      match: '净利润环比增长率',
      text: '10分：连续2期环比增长≥10%；8分：本期环比增长≥5%；6分：本期环比持平或小幅增长（0-5%）；4分：本期环比下降≤5%；2分：本期环比下降5%-10%；0分：本期环比下降＞10%，或连续2期负增长',
    },
    {
      match: '累计营收环比增长率',
      text: '10分：连续2期环比增长≥10%；8分：本期环比增长≥5%；6分：本期环比持平或小幅增长（0-5%）；4分：本期环比下降≤5%；2分：本期环比下降5%-10%；0分：本期环比下降＞10%，或连续2期负增长',
    },
    {
      match: '累计净利润环比增长率',
      text: '10分：连续2期环比增长≥10%；8分：本期环比增长≥5%；6分：本期环比持平或小幅增长（0-5%）；4分：本期环比下降≤5%；2分：本期环比下降5%-10%；0分：本期环比下降＞10%，或连续2期负增长',
    },
    {
      match: '营收同比增长率',
      text: '10分：本季度增长率≥20%；8分：本季度增长率≥10%；6分：本季度增长率≥5%；4分：本季度增长率≥2%；2分：本季度增长率＞0%；0分：本季度增长率≤0%',
    },
    {
      match: '净利润同比增长率',
      text: '10分：本季度增长率≥10%；8分：本季度增长率≥8%；6分：本季度增长率≥6%；4分：本季度增长率≥4%；2分：本季度增长率＞0%；0分：本季度增长率≤0%',
    },
    {
      match: '债务偿付率',
      text: '10分：≥2.0；8分：1.5-1.99；6分：1.0-1.49；4分：0.8-0.99；2分：0.5-0.79；0分：＜0.5或出现债务违约',
    },
    {
      match: '尾盘销售回款率',
      text: '10分：连续2期≥100%；8分：≥100%；6分：80%-99%；4分：60%-79%；2分：＜60%；0分：连续2期＜60%，或核心资产无法变现',
    },
    {
      match: '经营活动现金流量净额同比变动比例',
      text: '10分：整体经营现金流量净额同比增加10%以上；8分：整体经营现金流量净额同比增加8%以上；6分：整体经营现金流量净额同比增加6%以上；4分：整体经营现金流量净额同比增加4%以上；2分：整体经营现金流量净额同比增加0%以上；0分：整体经营现金流量净额同比增加0%以下',
    },
    {
      match: '现金流量净额同比变动比例',
      text: '10分：整体现金流量净额同比增加10%以上；8分：整体现金流量净额同比增加8%以上；6分：整体现金流量净额同比增加6%以上；4分：整体现金流量净额同比增加4%以上；2分：整体现金流量净额同比增加0%以上；0分：整体现金流量净额同比增加0%以下',
    },
    {
      match: '现金流覆盖率',
      text: '10分：连续2期≥1.5；8分：本期≥1.2；6分：本期1.0-1.19；4分：本期0.8-0.99；2分：本期＜0.8；0分：连续2期＜0.8，或出现资金断裂风险',
    },
    {
      match: '货币资金保障月数',
      text: '10分：可覆盖≥12个月；8分：可覆盖9-11个月；6分：可覆盖6-8个月；4分：可覆盖3-5个月；2分：可覆盖1-2个月；0分：不足1个月',
    },
    {
      match: '运营现金月消耗速率',
      text: '10分：运营现金消耗速率为正数，暂时没有经营现金流风险；8分：运营现金消耗速率为负数，且|期初现金额/运营现金消耗速率|≥12；6分：运营现金消耗速率为负数，且9≤|期初现金额/运营现金消耗速率|＜12；4分：运营现金消耗速率为负数，且6≤|期初现金额/运营现金消耗速率|＜9；2分：运营现金消耗速率为负数，且3≤|期初现金额/运营现金消耗速率|＜6；0分：运营现金消耗速率为负数，且|期初现金额/运营现金消耗速率|＜3',
    },
    {
      match: '现金流自给率',
      text: '10分：≥3.0--安全范围，可保障当期稳定；8分：2.0-2.99--基本安全，有一定抗风险能力；6分：1.5-1.99--尚可，但一旦收入下滑可能吃紧；4分：1.0-1.49---勉强覆盖，存在资金风险；2分：0.5-0.99--高风险，资金随时可能吃紧；0分：＜0.5--极高风险，当期大概率出现资金不足',
    },
  ];

  function normalizeIndicatorName(name: string) {
    return (name || '').replace(/\s+/g, '').replace(/（/g, '(').replace(/）/g, ')');
  }

  function getJudgementStandard(name?: string) {
    const normalized = normalizeIndicatorName(name || '');
    const matched = indicatorStandardRules.find((rule) => {
      const key = normalizeIndicatorName(rule.match);
      return normalized === key || normalized.includes(key);
    });
    return matched?.text || '-';
  }

  /** 分级情况静态 Demo：财务合计分进度条（与 70/90 一致） */
  const gradingFinancialProgressPercent = (70 / 90) * 100;

  const gradingPanelOpen = reactive({
    panel1: false,
    panel2: false,
    panel3: false,
    panel4: false,
  });

  function toggleGradingPanel(key: keyof typeof gradingPanelOpen) {
    gradingPanelOpen[key] = !gradingPanelOpen[key];
  }

  // section ref 映射
  function getSectionRef(key: string): HTMLElement | undefined {
    const refMap: Record<string, any> = {
      project: sectionProjectRef,
      shareholder: sectionShareholderRef,
      specialRights: sectionSpecialRightsRef,
      topShareholders: sectionTopShareholdersRef,
      internalLoan: sectionInternalLoanRef,
      externalLoan: sectionExternalLoanRef,
      risk: sectionRiskRef,
      grading: sectionGradingRef,
      workPlan: sectionWorkPlanRef,
    };
    return refMap[key]?.value;
  }

  // 滚动到指定区块
  function scrollToSection(key: string, _index: number) {
    const el = getSectionRef(key);
    if (el && contentRef.value) {
      activeNav.value = key;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // 滚动监听 - 自动切换导航选中态
  function handleScroll() {
    if (!contentRef.value) return;
    const scrollTop = contentRef.value.scrollTop;
    const offset = 80;

    for (let i = navItems.length - 1; i >= 0; i--) {
      const el = getSectionRef(navItems[i].key);
      if (el) {
        const elTop = el.offsetTop - contentRef.value.offsetTop;
        if (scrollTop + offset >= elTop) {
          activeNav.value = navItems[i].key;
          break;
        }
      }
    }
  }

  // ---- 表格列定义 ----

  // 集团股东权益
  const shareholderEquityColumns = [
    { title: '集团体系内的投资主体', dataIndex: 'investor', width: 240 },
    { title: '出资时间', dataIndex: 'time', width: 120, align: 'center' as const },
    {
      title: '实缴出资金额（万元）',
      dataIndex: 'paidAmount',
      width: 160,
      align: 'right' as const,
    },
    {
      title: '截止目前持股比例（%）',
      dataIndex: 'shareholdingRatio',
      width: 160,
      align: 'right' as const,
    },
    { title: '董监高', dataIndex: 'delegateDirectors', width: 200 },
  ];

  // 回购条款
  const repurchaseColumns = [
    { title: '回购义务人', dataIndex: 'obligor', width: 180 },
    { title: '回购触发条件', dataIndex: 'triggerCondition', width: 200 },
    { title: '对赌回购时间', dataIndex: 'repurchaseTime', width: 120, align: 'center' as const },
    { title: '回购金额', dataIndex: 'repurchaseAmount', width: 100, align: 'right' as const },
    { title: '回购利率', dataIndex: 'repurchaseRate', width: 80, align: 'right' as const },
    { title: '违约金约定', dataIndex: 'penaltyAgreement', width: 240 },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 前十大股东
  const topShareholderColumns = [
    { title: '股东', dataIndex: 'shareholder', width: 240 },
    {
      title: '认缴金额（万元）',
      dataIndex: 'subscribedAmount',
      width: 140,
      align: 'right' as const,
    },
    {
      title: '实缴金额（万元）',
      dataIndex: 'paidAmount',
      width: 140,
      align: 'right' as const,
    },
    { title: '持股比例', dataIndex: 'shareholdingRatio', width: 100, align: 'right' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 对内借款担保 - 借出方
  const internalLenderColumns = [
    { title: '借出方（即向本公司提供借款的单位）', dataIndex: 'partyName', width: 260 },
    { title: '借款金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '借款开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '借款到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '借款利率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '是否逾期', dataIndex: 'isOverdue', width: 80, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 对内借款担保 - 借入方
  const internalBorrowerColumns = [
    { title: '借入方（即接受本公司借款的单位）', dataIndex: 'partyName', width: 260 },
    { title: '借款金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '借款开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '借款到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '借款利率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '是否逾期', dataIndex: 'isOverdue', width: 80, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 对内借款担保 - 担保方
  const internalGuarantorColumns = [
    { title: '担保方（即向本公司提供担保的单位）', dataIndex: 'partyName', width: 260 },
    { title: '担保金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '担保开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '担保到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '担保费率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '主债权是否逾期', dataIndex: 'isOverdue', width: 120, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 对内借款担保 - 被担保方
  const internalGuaranteedColumns = [
    { title: '被担保方（即接受本公司担保的单位）', dataIndex: 'partyName', width: 260 },
    { title: '担保金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '担保开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '担保到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '担保费率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '主债权是否逾期', dataIndex: 'isOverdue', width: 120, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 辅助：创建带 info tooltip 的表头 VNode
  function headerWithTip(text: string, tip: string) {
    return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '4px' } }, [
      text,
      h(
        ATooltip,
        { title: tip },
        {
          default: () =>
            h(InfoCircleOutlined, {
              style: { color: '#8c8c8c', fontSize: '14px', cursor: 'help' },
            }),
        },
      ),
    ]);
  }

  // 对外借款担保 - 借出方
  const externalLenderColumns = [
    {
      title: headerWithTip(
        '借出方（即向本公司提供借款的单位）',
        '借出方为集团体系外主体，如银行、债券及其他金融借款与往来借款。',
      ),
      dataIndex: 'partyName',
      width: 280,
    },
    { title: '借款金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '借款开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '借款到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '借款利率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '是否逾期', dataIndex: 'isOverdue', width: 80, align: 'center' as const },
    { title: '是否同股比借款', dataIndex: 'isSameRatio', width: 120, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 对外借款担保 - 借入方
  const externalBorrowerColumns = [
    {
      title: headerWithTip(
        '借入方（即接受本公司借款的单位）',
        '借入方为本公司向集团体系外的资金调配往来及借款，包括向参股企业借款及其他主体提供资金借款。',
      ),
      dataIndex: 'partyName',
      width: 280,
    },
    { title: '借款金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '借款开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '借款到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '借款利率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '是否逾期', dataIndex: 'isOverdue', width: 80, align: 'center' as const },
    { title: '是否同股比借款', dataIndex: 'isSameRatio', width: 120, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 对外借款担保 - 担保方
  const externalGuarantorColumns = [
    {
      title: headerWithTip(
        '担保方（即向本公司提供担保的单位）',
        '非集团系统内主体为公司提供的担保。',
      ),
      dataIndex: 'partyName',
      width: 280,
    },
    { title: '担保金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '担保开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '担保到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '担保费率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '主债权是否逾期', dataIndex: 'isOverdue', width: 120, align: 'center' as const },
    { title: '是否同股比担保', dataIndex: 'isSameRatio', width: 120, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // 对外借款担保 - 被担保方
  const externalGuaranteedColumns = [
    {
      title: headerWithTip(
        '被担保方（即接受本公司担保的单位）',
        '借入方为本公司向集团体系外主体的资金调配往来及借款，包括向参股企业借款及其他主体提供资金借款。',
      ),
      dataIndex: 'partyName',
      width: 280,
    },
    { title: '担保金额', dataIndex: 'amount', width: 100, align: 'right' as const },
    { title: '担保开始时间', dataIndex: 'startDate', width: 120, align: 'center' as const },
    { title: '担保到期时间', dataIndex: 'endDate', width: 120, align: 'center' as const },
    { title: '担保费率', dataIndex: 'rate', width: 80, align: 'right' as const },
    { title: '主债权是否逾期', dataIndex: 'isOverdue', width: 120, align: 'center' as const },
    { title: '是否同股比担保', dataIndex: 'isSameRatio', width: 120, align: 'center' as const },
    { title: '备注', dataIndex: 'remark', width: 80 },
  ];

  // ---- 辅助方法 ----

  function getRatingColor(level?: string): string {
    const colorMap: Record<string, string> = {
      优秀级: 'green',
      安全级: 'blue',
      发展级: 'cyan',
      关注级: 'orange',
      风险级: 'volcano',
      响应级: 'red',
    };
    const labelKey =
      level != null && level !== ''
        ? (RATING_LEVEL_TAG_LABEL as Record<string, string | undefined>)[level]
        : '';
    return colorMap[labelKey || ''] || 'default';
  }

  function handleExportReport() {
    /* TODO: 导出报告功能待实现 */
    createMessage.info('导出报告功能开发中');
  }

  function formatWorkPlanEntry(plan: string | WorkPlanItem): string {
    return typeof plan === 'string' ? plan : plan.content;
  }

  async function handleQuarterChange() {
    const opt = quarterOptions.value.find((o) => o.value === selectedQuarter.value);
    if (opt?.reportId && opt.reportId !== reportId.value) {
      await router.replace({
        name: 'EnterpriseRatingDetail',
        params: {
          id: enterpriseId.value,
          period: opt.reportId,
        },
      });
      return;
    }
    await fetchDetailData({ withFullScreenLoading: true });
  }

  async function fetchDetailData(options?: { withFullScreenLoading?: boolean }) {
    const withFullScreenLoading = options?.withFullScreenLoading === true;
    if (withFullScreenLoading) {
      openFullLoading();
    }
    try {
    const res: EnterpriseRatingAggregateApiResult = await getEnterpriseRatingDetailApi({
      id: enterpriseId.value,
      quarterCycle: selectedQuarter.value || undefined,
    });

    const gradeDetail = res.gradeDetail ?? {};
    const enterpriseProfile = res.enterpriseProfile ?? {};
    const groupShareholderEquityList = res.groupShareholderEquityList ?? [];
    const repurchaseClauseList = res.repurchaseClauseList ?? [];
    const keyClauseList = res.keyClauseList ?? [];
    const top10ShareholderList = res.top10ShareholderList ?? [];
    const currentGrade = res.currentGrade ?? {};
    const gradeHistory = res.gradeHistory ?? [];
    const internalLoanGuarantee: EnterpriseRatingLoanGuaranteeBlockApi = {
      lenders: res.internalLoanGuarantee?.lenders ?? [],
      borrowers: res.internalLoanGuarantee?.borrowers ?? [],
      guarantors: res.internalLoanGuarantee?.guarantors ?? [],
      guaranteedParties: res.internalLoanGuarantee?.guaranteedParties ?? [],
    };
    const externalLoanGuarantee: EnterpriseRatingLoanGuaranteeBlockApi = {
      lenders: res.externalLoanGuarantee?.lenders ?? [],
      borrowers: res.externalLoanGuarantee?.borrowers ?? [],
      guarantors: res.externalLoanGuarantee?.guarantors ?? [],
      guaranteedParties: res.externalLoanGuarantee?.guaranteedParties ?? [],
    };
    const gradingInfo = res.gradingInfo ?? {};
    const groupShareholderEquityTotal = res.groupShareholderEquityTotal ?? {};
    quarterOptions.value = (res.quarterCycleOptions ?? []).map((item) => {
      return {
        label: item,
        value: item,
      };
    });
    Object.assign(detailData, {
      ratingScore: (currentGrade.egBaseScore ?? 0) + (currentGrade.egAdditionalScore ?? 0),
      ratingLevel: gradeDetail.businessRating,
      coreIssues: gradeDetail.egCoreBusinessProblems,
      highlights: gradeDetail.egBusinessHighlights,
      ratingDescription: gradeDetail.egBusinessAnalysisResult,
      name: gradeDetail.eiName,
      gradingInfo: {
        businessRating:
          currentGrade.businessRating != null
            ? (RATING_LEVEL_TAG_LABEL as Record<string, string | undefined>)[
                String(currentGrade.businessRating)
              ]
            : undefined,
        enterpriseNature: gradingInfo.enterpriseNature,
        totalScore: (currentGrade.egBaseScore ?? 0) + (currentGrade.egAdditionalScore ?? 0),
      },
      shareholderEquityTotal: {
        paidAmountTotal: groupShareholderEquityTotal.paidCapitalInTenThousandTotal,
        shareholdingRatioTotal: groupShareholderEquityTotal.currentStockRatioTotal,
      },
      shareholderEquity: groupShareholderEquityList.map((item) => {
        return {
          investor: item.groupInvestment,
          time: item.time,
          paidAmount: item.paidCapitalInTenThousand,
          shareholdingRatio: item.currentStockRatio,
          delegateDirectors: item.delegateDirectors,
        };
      }),
      repurchaseClauses: repurchaseClauseList.map((item) => {
        return {
          obligor: item.eprcRepurchaseObligor,
          triggerCondition: item.eprcRepurchaseTriggerCondition,
          repurchaseTime: item.eprcRepurchaseTime,
          repurchaseAmount: item.eprcRepurchaseAmount,
          repurchaseRate: item.eprcRepurchaseRate,
          penaltyAgreement: item.eprcRepurchasePenalty,
          remark: item.eprcRepurchaseNote,
        };
      }),
      otherKeyClauses: keyClauseList.map((item) => {
        return {
          title: item.epkcTitle,
          triggerCondition: item.epkcTriggerCondition,
          executionNode: item.epkcExecutionNode,
          rightsObligations: item.epkcInvolveRightsAndObligations,
          executionStatus: item.epkcExecutionSituation,
        };
      }),
      topShareholders: top10ShareholderList.map((item) => {
        return {
          shareholder: item.shareholderName,
          subscribedAmount: item.capital,
          paidAmount: item.paidCapital,
          shareholdingRatio: item.stockRight,
          remark: item.remark,
        };
      }),
      internalLoanGuarantee: {
        lenders: internalLoanGuarantee?.lenders?.map((item) => {
          return {
            partyName: item.epgrLender,
            amount: item.epgrLoanAmount,
            startDate: item.epgrLoanStartTime,
            endDate: item.epgrLoanEndTime,
            rate: item.epgrLoanRate,
            isOverdue: item.epgrLoanOverdue,
            remark: item.epgrNote,
          };
        }),
        borrowers: internalLoanGuarantee.borrowers.map((item) => {
          return {
            partyName: item.epgrBorrower,
            amount: item.epgrLoanAmount,
            startDate: item.epgrLoanStartTime,
            endDate: item.epgrLoanEndTime,
            rate: item.epgrLoanRate,
            isOverdue: item.epgrLoanOverdue,
            remark: item.epgrNote,
          };
        }),
        guarantors: internalLoanGuarantee.guarantors.map((item) => {
          return {
            partyName: item.epgrGuarantor,
            amount: item.epgrGuaranteeAmount,
            startDate: item.epgrGuaranteeStartTime,
            endDate: item.epgrGuaranteeEndTime,
            rate: item.epgrGuaranteeRate,
            isOverdue: item.epgrMainDebtOverdue,
            remark: item.epgrNote,
          };
        }),
        guaranteedParties: internalLoanGuarantee.guaranteedParties.map((item) => {
          return {
            partyName: item.epgrGuaranteee,
            amount: item.epgrGuaranteeAmount,
            startDate: item.epgrGuaranteeStartTime,
            endDate: item.epgrGuaranteeEndTime,
            rate: item.epgrGuaranteeRate,
            isOverdue: item.epgrMainDebtOverdue,
            remark: item.epgrNote,
          };
        }),
      },
      externalLoanGuarantee: {
        lenders: externalLoanGuarantee?.lenders?.map((item) => {
          return {
            partyName: item.epgrLender,
            amount: item.epgrLoanAmount,
            startDate: item.epgrLoanStartTime,
            endDate: item.epgrLoanEndTime,
            rate: item.epgrLoanRate,
            isOverdue: item.epgrLoanOverdue,
            isSameRatio: item.epgrLoanSameRatio ?? '否',
            remark: item.epgrNote,
          };
        }),
        borrowers: externalLoanGuarantee?.borrowers?.map((item) => {
          return {
            partyName: item.epgrBorrower,
            amount: item.epgrLoanAmount,
            startDate: item.epgrLoanStartTime,
            endDate: item.epgrLoanEndTime,
            rate: item.epgrLoanRate,
            isOverdue: item.epgrLoanOverdue,
            isSameRatio: item.epgrLoanSameRatio ?? '否',
            remark: item.epgrNote,
          };
        }),
        guarantors: externalLoanGuarantee?.guarantors?.map((item) => {
          return {
            partyName: item.epgrGuarantor,
            amount: item.epgrGuaranteeAmount,
            startDate: item.epgrGuaranteeStartTime,
            endDate: item.epgrGuaranteeEndTime,
            rate: item.epgrGuaranteeRate,
            isOverdue: item.epgrMainDebtOverdue,
            isSameRatio: item.epgrGuaranteeSameRatio ?? '否',
            remark: item.epgrNote,
          };
        }),
        guaranteedParties: externalLoanGuarantee?.guaranteedParties?.map((item) => {
          return {
            partyName: item.epgrGuaranteee,
            amount: item.epgrGuaranteeAmount,
            startDate: item.epgrGuaranteeStartTime,
            endDate: item.epgrGuaranteeEndTime,
            rate: item.epgrGuaranteeRate,
            isOverdue: item.epgrMainDebtOverdue,
            isSameRatio: item.epgrGuaranteeSameRatio ?? '否',
            remark: item.epgrNote,
          };
        }),
      },
      projectInfo: {
        establishDate: enterpriseProfile.eiApprovalDate,
        companyIntro: enterpriseProfile.eiCompanyProfile,
        industry: enterpriseProfile.eiIndustry,
        companyType: enterpriseProfile.eiType,
        annualProgress: enterpriseProfile.eiAnnualProgress,
        operatingCondition: enterpriseProfile.eiBusinessSituation,
        specialNote: enterpriseProfile.eiSpecialInstructions,
        litigationInfo: enterpriseProfile.eiLitigationSituation,
      },
      riskMatters: enterpriseProfile.eiRiskMatters,
      workPlan: enterpriseProfile.eiWorkPlanList,
    });
    const currentGradeInfo = gradeHistory.find(
      (item) => item.egQuarterCycle === selectedQuarter.value,
    );
    if (currentGradeInfo?.id) {
      try {
        const scoreingDetail = await getScoreingDetailApi({
          enterprise_grade_id: currentGradeInfo.id as string,
        });
        const { score_details } = scoreingDetail;
        const {
          basic_indicators,
          stage_indicators,
          cashflow_indicators,
          budget_indicators,
          additional_scores,
        } = score_details;
        const basicTotalScore = basic_indicators.length * 10;
        const stageTotalScore = stage_indicators.length * 10;
        const cashflowTotalScore = cashflow_indicators.length * 10;
        const budgetTotalScore = budget_indicators.length * 10;
        const basicScore = basic_indicators.reduce((acc, item) => acc + (item.score ?? 0), 0);
        const stageScore = stage_indicators.reduce((acc, item) => acc + (item.score ?? 0), 0);
        const cashflowScore = cashflow_indicators.reduce((acc, item) => acc + (item.score ?? 0), 0);
        const budgetScore = budget_indicators.reduce((acc, item) => acc + (item.score ?? 0), 0);
        Object.assign(detailData, {
          gamma: scoreingDetail.gamma,
          full_total_score: scoreingDetail.full_total_score,
          score_details: {
            ...score_details,
            basicTotalScore,
            stageTotalScore,
            cashflowTotalScore,
            budgetTotalScore,
            basicScore,
            stageScore,
            cashflowScore,
            budgetScore,
            realScore: basicScore + stageScore + cashflowScore + budgetScore,
            realTotalScore:
              basicTotalScore + stageTotalScore + cashflowTotalScore + budgetTotalScore,
            basic_indicators,
            stage_indicators,
            cashflow_indicators,
            budget_indicators,
            additional_scores,
          },
        });
        console.log('scoreingDetail', scoreingDetail);
      } catch {

      }
    }

    console.log('详情', res, detailData);
    if (res.ratingQuarter) {
      selectedQuarter.value = res.ratingQuarter;
    }
    } catch {
      createMessage.error('加载详情失败');
    } finally {
      if (withFullScreenLoading) {
        closeFullLoading();
      }
    }
  }

  async function bootstrapDetail() {
    if (!enterpriseId.value || !reportId.value) {
      await nextTick();
      return;
    }
    try {
      await fetchDetailData({ withFullScreenLoading: true });
    } catch {
      /* 错误提示由 fetchDetailData 内处理 */
    } finally {
    }
    await nextTick();
  }

  watch(
    () => [enterpriseId.value, reportId.value] as const,
    () => {
      selectedQuarter.value = reportId.value;
      void bootstrapDetail();
    },
    { immediate: true },
  );
</script>

<style lang="less" scoped>
  .enterprise-rating-detail {
    display: flex;
    flex-direction: column;
    height: 100%;
    background-color: #f0f2f5;

    .page-header {
      padding: 12px 24px;
      background-color: #f5f5f5;
    }

    .scroll-container {
      display: flex;
      flex: 1;
      flex-direction: column;
      overflow: auto;
      gap: 16px;

      .info-header {
        padding: 20px 24px;
        background: #fff;

        .company-name-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;

          .company-name {
            color: #1f2937;
            font-size: 20px;
            font-weight: 600;
          }

          .header-actions {
            display: flex;
            flex-shrink: 0;
            align-items: center;
          }
        }

        .rating-summary-row {
          display: flex;
          align-items: flex-start;
          gap: 32px 40px;
        }

        .rating-column {
          flex: 1 1 0;
          min-width: 0;

          .rating-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;

            .rating-label {
              color: #595959;
              font-size: 14px;
            }

            .rating-score {
              color: #1f2937;
              font-size: 18px;
              font-weight: 600;
            }
          }

          .rating-desc {
            color: #8c8c8c;
            font-size: 13px;
            line-height: 1.6;
          }
        }

        .issues-highlights-column {
          flex: 1 1 0;
          min-width: 0;

          .section-title:first-of-type {
            margin-top: 0;
          }
        }

        .section-title {
          margin-top: 12px;
          margin-bottom: 8px;
          color: #1f2937;
          font-size: 14px;
          font-weight: 500;
        }

        @media (max-width: 992px) {
          .rating-summary-row {
            flex-direction: column;
            gap: 20px;
          }
        }

        .issue-list,
        .highlight-list {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 8px;
        }

        .issue-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #595959;
          font-size: 13px;

          .issue-icon {
            color: #1890ff;
            font-size: 14px;
          }
        }

        .highlight-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #595959;
          font-size: 13px;

          .highlight-icon {
            color: #52c41a;
            font-size: 14px;
          }
        }
      }

      .detail-body {
        display: flex;
        flex: 1;
        padding: 0 16px 16px;
        overflow: auto;
        gap: 16px;

        .side-nav {
          align-self: flex-start;
          width: 160px;
          height: 100%;
          padding: 8px 0;
          overflow: auto;
          border-radius: 6px;
          background-color: #fff;

          .nav-item {
            margin: 0 8px;
            padding: 8px 12px;
            transition:
              color 0.2s,
              background-color 0.2s;
            border-radius: 6px;
            color: #595959;
            font-size: 14px;
            cursor: pointer;

            &:hover {
              color: #1890ff;
            }

            &.active {
              background-color: #e6f7ff;
              color: #1890ff;
              font-weight: 500;
            }
          }
        }

        .main-content {
          display: flex;
          flex: 1;
          flex-direction: column;
          overflow-y: auto;
          gap: 16px;

          .content-section {
            border-radius: 6px;
            background: #fff;

            .content-section-title {
              padding: 14px 20px;
              overflow: hidden;
              border-bottom: 1px solid #f0f0f0;
              border-top-left-radius: 6px;
              border-top-right-radius: 6px;
              background-color: #d8ecff;
              color: #1f2937;
              font-size: 15px;
              font-weight: 600;
            }

            .content-section-body {
              padding: 16px 20px;

              .grading-info-embedded {
                color: #1d2129;
                font-size: 14px;
                font-family: 'Microsoft Yahei', 'Source Han Sans', Arial, sans-serif;
                line-height: 1.5;

                *,
                *::before,
                *::after {
                  box-sizing: border-box;
                }

                .grading-page-container {
                  width: 1920px;
                  max-width: 100%;
                  margin: 0 auto;
                }

                .grading-card {
                  width: 1600px;
                  max-width: 100%;
                  margin: 0 auto 20px;
                  padding: 16px 0;
                  background-color: #fff;

                  &--tight-top {
                    padding-top: 0;
                  }

                  &--tight-bottom {
                    padding-bottom: 0;
                    margin-bottom: 0;
                  }
                }

                .grading-title-level2,
                .grading-title-level3 {
                  margin-bottom: 12px;
                  color: #1d2129;
                  font-size: 14px;
                  font-weight: bold;
                }

                .grading-key-value-grid {
                  display: grid;
                  grid-template-columns: 120px 1fr;
                  gap: 8px;
                }

                .grading-key-label {
                  color: #4e5969;
                  line-height: 32px;
                }

                .grading-value-text {
                  color: #1d2129;
                  line-height: 32px;
                }

                .grading-total-score-card {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  width: 1600px;
                  max-width: 100%;
                  margin: 0 auto 16px;
                  padding: 12px;
                  border-radius: 4px;
                  background-color: #f7f8fa;
                }

                .grading-total-score-info {
                  display: flex;
                  flex-direction: column;
                }

                .grading-total-score-name {
                  margin-bottom: 4px;
                  color: #4e5969;
                  line-height: 20px;
                }

                .grading-total-score-subtitle {
                  margin-bottom: 6px;
                  color: #86909c;
                  font-size: 12px;
                  line-height: 18px;
                }

                .grading-total-score-value {
                  color: #1d2129;
                  font-weight: bold;
                  line-height: 24px;
                }

                .grading-total-progress-bar-container {
                  flex: 1;
                  max-width: calc(100% - 200px);
                  height: 8px;
                  margin-left: 16px;
                  overflow: hidden;
                  border-radius: 4px;
                  background-color: #f2f3f5;
                }

                .grading-total-progress-bar-fill {
                  height: 100%;
                  border-radius: 4px;
                  background-color: #165dff;
                }

                .grading-total-score-card--final {
                  padding: 14px 16px;
                  border: 1px solid #dbe7ff;
                  background: linear-gradient(90deg, #f4f8ff 0%, #f7f8fa 100%);

                  .grading-total-score-name {
                    color: #1d2129;
                    font-size: 14px;
                    font-weight: 600;
                  }

                  .grading-total-score-value {
                    color: #165dff;
                    font-size: 20px;
                    font-weight: 700;
                    line-height: 28px;
                  }
                }

                .grading-collapse-panel {
                  width: 1600px;
                  max-width: 100%;
                  margin: 0 auto 16px;
                  border: 1px solid #e5e6eb;
                  border-radius: 4px;
                }

                .grading-collapse-header {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  height: 40px;
                  padding: 0 16px;
                  color: #1d2129;
                  font-weight: bold;
                  line-height: 40px;
                  cursor: pointer;

                  &:hover {
                    background-color: #f7f8fa;
                  }
                }

                .grading-collapse-icon {
                  color: #4e5969;
                  font-size: 12px;
                }

                .grading-collapse-content {
                  padding: 0 16px 16px;
                }

                .grading-detail-table {
                  width: 100%;
                  border-collapse: collapse;

                  th,
                  td {
                    padding: 8px;
                    border: 1px solid #e5e6eb;
                    color: #1d2129;
                    line-height: 32px;
                    text-align: left;
                  }

                  th {
                    background-color: #f7f8fa;
                    color: #4e5969;
                    font-weight: bold;
                  }
                }

                .grading-subtotal-cell {
                  font-weight: bold;
                  text-align: center !important;
                }

                .grading-tag-positive {
                  display: inline-block;
                  margin-bottom: 8px;
                  padding: 8px 12px;
                  border-radius: 4px;
                  background-color: #e8ffea;
                  color: #00b42a;
                  font-weight: bold;
                }

                .grading-calc-card {
                  width: 1600px;
                  max-width: 100%;
                  margin: 0 auto 16px;
                  padding: 12px;
                  border-radius: 4px;
                  background-color: #f7f8fa;
                }

                .grading-calc-text {
                  margin-bottom: 8px;
                  color: #1d2129;
                  line-height: 24px;
                }

                .grading-param-text {
                  margin-bottom: 8px;
                  color: #4e5969;
                  line-height: 24px;
                }

                .grading-result-text {
                  color: #165dff;
                  font-weight: bold;
                  line-height: 24px;
                }

                .grading-tag-grade-prev {
                  display: inline-block;
                  margin-bottom: 8px;
                  padding: 4px 8px;
                  border-radius: 2px;
                  background-color: #fff7e8;
                  color: #ff7d00;
                  font-size: 12px;
                  font-weight: bold;
                }

                .grading-tag-grade-curr {
                  display: inline-block;
                  margin-bottom: 8px;
                  padding: 4px 8px;
                  border-radius: 2px;
                  background-color: #e8ffea;
                  color: #00b42a;
                  font-size: 12px;
                  font-weight: bold;
                }

                .grading-advice-list {
                  margin-bottom: 8px;
                  margin-left: 20px;
                  color: #1d2129;
                  line-height: 24px;
                }

                .grading-paragraph {
                  margin: 0 0 8px;
                  color: #1d2129;

                  &--spaced {
                    margin-bottom: 16px;
                    line-height: 24px;
                  }
                }

                .grading-bold-lead {
                  margin: 0 0 4px;
                  color: #1d2129;
                  font-weight: bold;
                }

                @media (max-width: 1920px) {
                  .grading-total-progress-bar-container {
                    max-width: calc(100% - 150px);
                  }
                }
              }
            }
          }
        }
      }
    }

    // 通用样式
    .block-title {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 12px;
      color: #1f2937;
      font-size: 14px;
      font-weight: 600;

      &::before {
        content: '';
        width: 4px;
        height: 16px;
        margin-right: 4px;
        border-radius: 1.5px;
        background-color: #1890ff;
      }

      .info-tip-icon {
        color: #8c8c8c;
        font-size: 14px;
        cursor: help;
      }
    }

    .kv-list {
      margin-bottom: 16px;

      &.compact {
        margin-bottom: 0;
      }

      .kv-item {
        margin-bottom: 8px;
        line-height: 1.6;

        .kv-label {
          color: #1f2937;
          font-weight: 500;
        }

        .kv-value {
          color: #595959;

          &.pre-wrap {
            white-space: pre-wrap;
          }
        }
      }
    }

    .text-block {
      margin-bottom: 16px;

      .block-content {
        color: #595959;
        font-size: 13px;
        line-height: 1.8;
        white-space: pre-wrap;
      }
    }

    .block-content {
      color: #595959;
      font-size: 13px;
      line-height: 1.8;
      white-space: pre-wrap;
    }

    .table-note {
      margin-top: 8px;
      color: #8c8c8c;
      font-size: 12px;
    }

    .key-clause-item {
      margin-bottom: 16px;
      padding-bottom: 16px;

      &.has-border {
        border-bottom: 1px solid #f0f0f0;
      }

      .clause-title {
        margin-bottom: 12px;
        color: #1f2937;
        font-size: 14px;
      }
    }

    .work-plan-list {
      .work-plan-item {
        margin-bottom: 12px;
        color: #595959;
        font-size: 13px;
        line-height: 1.8;

        .plan-index {
          color: #1f2937;
          font-weight: 500;
        }

        .plan-label {
          color: #1f2937;
          font-weight: 500;
        }
      }
    }
  }
</style>
