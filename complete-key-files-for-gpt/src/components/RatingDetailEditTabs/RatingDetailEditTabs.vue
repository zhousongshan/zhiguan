<template>
  <div class="rating-detail-edit-tabs">
    <ATabs v-model:activeKey="activeKey">
      <ATabPane key="project" tab="项目情况">
        <!-- 子模块 1：基础情况 -->
        <div class="sub-section">
          <div class="sub-section-title">1、基础情况</div>
          <div class="form-grid">
            <div class="form-item">
              <label class="form-label">成立时间</label>
              <DateFieldPicker v-model="taskSituation.establishDate" placeholder="请选择成立时间" />
            </div>
            <div class="form-item">
              <label class="form-label">公司简介</label>
              <AInput v-model:value="taskSituation.companyIntro" placeholder="请输入" />
            </div>
            <div class="form-item">
              <label class="form-label">公司类型</label>
              <ASelect
                v-model:value="taskSituation.companyType"
                placeholder="请选择"
                :options="companyTypeOptions"
                allow-clear
              />
            </div>
            <div class="form-item">
              <label class="form-label">所属行业（按国标行业）</label>
              <ASelect
                v-model:value="taskSituation.industry"
                placeholder="请选择"
                :options="industryOptions"
                allow-clear
              />
            </div>
            <div class="form-item full-width">
              <label class="form-label">企业年度事项进展</label>
              <AInput v-model:value="taskSituation.annualProgress" placeholder="请输入" />
            </div>
          </div>
        </div>

        <!-- 子模块 2：经营情况 -->
        <div class="sub-section">
          <div class="sub-section-title">
            2、经营情况（包括：发展阶段、行业水平、研发生产状态、销售情况、盈利或亏损情况、公司人员情况、股权融资情况）
          </div>
          <ATextarea
            v-model:value="taskSituation.operatingCondition"
            placeholder="请输入"
            :rows="5"
          />
        </div>

        <!-- 子模块 3：特别说明 -->
        <div class="sub-section">
          <div class="sub-section-title">
            3、若为上市公司，请对重大交易、关联交易、大额投资、对外借款、对外担保、对外财务资助、股权转让、资产重组信息披露、经营团队变化情况合规管理、经营状况研判情况等进行特别说明；若非上市公司，则填"/"。
          </div>
          <ATextarea v-model:value="taskSituation.specialNote" placeholder="请输入" :rows="5" />
        </div>

        <!-- 子模块 4：涉诉情况 -->
        <div class="sub-section">
          <div class="sub-section-title">4、涉诉情况</div>
          <ATextarea v-model:value="taskSituation.litigationInfo" placeholder="请输入" :rows="5" />
        </div>

        <!-- 填写说明 -->
        <AAlert type="info" show-icon class="fill-guide-alert">
          <template #message>填写说明</template>
          <template #description>
            <p class="fill-guide-item">
              1、集团全资控股企业填报时，应在基础情况栏目对年度事项进展子项进行更新，年度事项指子企业的目标责任书重点工作任务进度（不含财务任务指标）；
            </p>
            <p class="fill-guide-item">
              2、为参股企业填报时，应在基础情况栏目对年度事项子项对参股企业当季度的重大事项（如投融资、里程碑等）进行填报；
            </p>
            <p class="fill-guide-item">3、其他填报项目按实际经营情况更新。</p>
          </template>
        </AAlert>
      </ATabPane>

      <ATabPane key="shareholderEquity" tab="集团股东权益">
        <div class="rating-detail-edit-rating-tabs">
          <EditableTable
            :columns="editableShareholderEquityColumns"
            :data-source="ratingDetail!.shareholderEquity!"
            :create-empty-row="createEmptyShareholderEquityRow"
            @update:data-source="onUpdateShareholderEquity"
          >
            <template #cell-investor="{ record }">
              <AInput v-model:value="record.investor" placeholder="请输入" />
            </template>
            <template #cell-time="{ record }">
              <DateFieldPicker v-model="record.time" placeholder="请选择出资时间" />
            </template>
            <template #cell-paidAmount="{ record }">
              <AInputNumber
                v-model:value="record.paidAmount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-shareholdingRatio="{ record }">
              <AInputNumber
                v-model:value="record.shareholdingRatio"
                :min="0"
                :max="100"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
                addon-after="%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <div class="equity-summary-footer">
            <span>合计</span>
            <span class="equity-summary-gap"></span>
            <span>实缴出资金额（万元）：{{ shareholderEquityTotals.paidDisplay }}</span>
            <span class="equity-summary-gap"></span>
            <span>截止目前持股比例（%）：{{ shareholderEquityTotals.ratioDisplay }}</span>
          </div>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item"> 集团体系内股东对填报企业的出资、增/减资情况。 </p>
            </template>
          </AAlert>
        </div>
      </ATabPane>

      <ATabPane key="specialRights" tab="特殊权利">
        <div class="rating-detail-edit-rating-tabs">
          <div class="block-title">回购条款</div>
          <EditableTable
            :columns="editableRepurchaseColumns"
            :data-source="ratingDetail!.repurchaseClauses!"
            :create-empty-row="createEmptyRepurchaseRow"
            @update:data-source="onUpdateRepurchaseClauses"
          >
            <template #cell-obligor="{ record }">
              <ATextarea
                v-model:value="record.obligor"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
            <template #cell-triggerCondition="{ record }">
              <ATextarea
                v-model:value="record.triggerCondition"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
            <template #cell-repurchaseTime="{ record }">
              <DateFieldPicker v-model="record.repurchaseTime" placeholder="请选择对赌回购时间" />
            </template>
            <template #cell-repurchaseAmount="{ record }">
              <AInputNumber
                v-model:value="record.repurchaseAmount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-repurchaseRate="{ record }">
              <AInputNumber
                v-model:value="record.repurchaseRate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-penaltyAgreement="{ record }">
              <ATextarea
                v-model:value="record.penaltyAgreement"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <div class="block-title block-title-spaced"
            >其他关键条款（业绩对赌条款、付款先决条件、优先出售、领售、随售条款等）</div
          >
          <EditableTable
            :columns="editableOtherKeyClauseColumns"
            :data-source="ratingDetail!.otherKeyClauses!"
            :create-empty-row="createEmptyOtherKeyClauseRow"
            @update:data-source="onUpdateOtherKeyClauses"
          >
            <template #cell-title="{ record }">
              <ATextarea
                v-model:value="record.title"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
            <template #cell-triggerCondition="{ record }">
              <ATextarea
                v-model:value="record.triggerCondition"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
            <template #cell-executionNode="{ record }">
              <ATextarea
                v-model:value="record.executionNode"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
            <template #cell-rightsObligations="{ record }">
              <ATextarea
                v-model:value="record.rightsObligations"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
            <template #cell-executionStatus="{ record }">
              <ATextarea
                v-model:value="record.executionStatus"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
        </div>
      </ATabPane>

      <ATabPane key="topShareholders" tab="前十大股东">
        <div class="rating-detail-edit-rating-tabs">
          <EditableTable
            :columns="editableTopShareholderColumns"
            :data-source="ratingDetail!.topShareholders!"
            :create-empty-row="createEmptyTopShareholderRow"
            @update:data-source="onUpdateTopShareholders"
          >
            <template #cell-shareholder="{ record }">
              <AInput v-model:value="record.shareholder" placeholder="请输入" />
            </template>
            <template #cell-subscribedAmount="{ record }">
              <AInputNumber
                v-model:value="record.subscribedAmount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-paidAmount="{ record }">
              <AInputNumber
                v-model:value="record.paidAmount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-shareholdingRatio="{ record }">
              <AInputNumber
                v-model:value="record.shareholdingRatio"
                :min="0"
                :max="100"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
                addon-after="%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">以工商及国资产权登记为准填报。</p>
            </template>
          </AAlert>
        </div>
      </ATabPane>

      <ATabPane key="internalLoan" tab="对内借款担保">
        <div class="rating-detail-edit-rating-tabs">
          <div class="block-title">借出方（即向本公司提供借款的单位）</div>
          <EditableTable
            :columns="editableInternalLenderLoanColumns"
            :data-source="ratingDetail!.internalLoanGuarantee!.lenders"
            :create-empty-row="createEmptyLoanRow"
            @update:data-source="onUpdateInternalLenders"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">
                借出方仅填写集团体系内的股东借款或兄弟公司往来借款，不含银行、债券及其他金融借款
              </p>
            </template>
          </AAlert>
          <div class="block-title block-title-spaced">借入方（即接受本公司借款的单位）</div>
          <EditableTable
            :columns="editableInternalBorrowerLoanColumns"
            :data-source="ratingDetail!.internalLoanGuarantee!.borrowers"
            :create-empty-row="createEmptyLoanRow"
            @update:data-source="onUpdateInternalBorrowers"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">
                借入方仅填写本公司向集团体系内的资金调配往来及借款，包括向集团提供资金往来归集及兄弟单位借款。
              </p>
            </template>
          </AAlert>
          <div class="block-title block-title-spaced">担保方（即向本公司提供担保的单位）</div>
          <EditableTable
            :columns="editableInternalGuarantorColumns"
            :data-source="ratingDetail!.internalLoanGuarantee!.guarantors"
            :create-empty-row="createEmptyGuaranteeRow"
            @update:data-source="onUpdateInternalGuarantors"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <div class="block-title block-title-spaced">被担保方（即接受本公司担保的单位）</div>
          <EditableTable
            :columns="editableInternalGuaranteedPartyColumns"
            :data-source="ratingDetail!.internalLoanGuarantee!.guaranteedParties"
            :create-empty-row="createEmptyGuaranteeRow"
            @update:data-source="onUpdateInternalGuaranteedParties"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">
                1、担保方及被担保方定义与上述借出、借入方的定义口径一致。
              </p>
            </template>
          </AAlert>
        </div>
      </ATabPane>

      <ATabPane key="externalLoan" tab="对外借款担保">
        <div class="rating-detail-edit-rating-tabs">
          <div class="block-title">借出方（即向本公司提供借款的单位）</div>
          <EditableTable
            :columns="editableExternalLenderLoanColumns"
            :data-source="ratingDetail!.externalLoanGuarantee!.lenders"
            :create-empty-row="createEmptyExternalLoanRow"
            @update:data-source="onUpdateExternalLenders"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-isSameRatio="{ record }">
              <ASelect
                v-model:value="record.isSameRatio"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">
                借出方仅填写集团体系外主体，如银行、债券及其他金融借款与往来借款。
              </p>
            </template>
          </AAlert>
          <div class="block-title block-title-spaced">借入方（即接受本公司借款的单位）</div>
          <EditableTable
            :columns="editableExternalBorrowerLoanColumns"
            :data-source="ratingDetail!.externalLoanGuarantee!.borrowers"
            :create-empty-row="createEmptyExternalLoanRow"
            @update:data-source="onUpdateExternalBorrowers"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-isSameRatio="{ record }">
              <ASelect
                v-model:value="record.isSameRatio"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">
                借入方仅填写本公司向集团体系外主体的资金调配往来及借款，包括向参股企业借款及其他主体提供资金借款。
              </p>
            </template>
          </AAlert>
          <div class="block-title block-title-spaced">担保方（即向本公司提供担保的单位）</div>
          <EditableTable
            :columns="editableExternalGuarantorColumns"
            :data-source="ratingDetail!.externalLoanGuarantee!.guarantors"
            :create-empty-row="createEmptyExternalGuaranteeRow"
            @update:data-source="onUpdateExternalGuarantors"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-isSameRatio="{ record }">
              <ASelect
                v-model:value="record.isSameRatio"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">填报非集团系统内主体为公司提供的担保。</p>
            </template>
          </AAlert>
          <div class="block-title block-title-spaced">被担保方（即接受本公司担保的单位）</div>
          <EditableTable
            :columns="editableExternalGuaranteedPartyColumns"
            :data-source="ratingDetail!.externalLoanGuarantee!.guaranteedParties"
            :create-empty-row="createEmptyExternalGuaranteeRow"
            @update:data-source="onUpdateExternalGuaranteedParties"
          >
            <template #cell-partyName="{ record }">
              <AInput v-model:value="record.partyName" placeholder="请输入" />
            </template>
            <template #cell-amount="{ record }">
              <AInputNumber
                v-model:value="record.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-startDate="{ record }">
              <DateFieldPicker v-model="record.startDate" placeholder="请选择开始时间" />
            </template>
            <template #cell-endDate="{ record }">
              <DateFieldPicker v-model="record.endDate" placeholder="请选择到期时间" />
            </template>
            <template #cell-rate="{ record }">
              <AInputNumber
                v-model:value="record.rate"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入"
              />
            </template>
            <template #cell-isOverdue="{ record }">
              <ASelect
                v-model:value="record.isOverdue"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-isSameRatio="{ record }">
              <ASelect
                v-model:value="record.isSameRatio"
                placeholder="请选择"
                :options="yesNoOptions"
                allow-clear
                style="width: 100%"
              />
            </template>
            <template #cell-remark="{ record }">
              <ATextarea
                v-model:value="record.remark"
                placeholder="请输入"
                :rows="2"
                style="width: 100%"
              />
            </template>
          </EditableTable>
          <AAlert type="info" show-icon class="fill-guide-alert mb-4">
            <template #message>填写说明</template>
            <template #description>
              <p class="fill-guide-item">
                填报企业为非集团系统内主体提供的担保，包括向参股企业及其他主体提供资金或业务担保。
              </p>
            </template>
          </AAlert>
        </div>
      </ATabPane>

      <ATabPane key="risk" tab="风险事项">
        <div class="rating-detail-edit-rating-tabs">
          <ATextarea
            v-model:value="ratingDetail!.riskMatters"
            placeholder="请输入风险事项"
            :rows="8"
            class="risk-matters-textarea"
          />
        </div>
      </ATabPane>

      <ATabPane key="workPlan" tab="工作计划">
        <div class="rating-detail-edit-rating-tabs">
          <EditableTable
            :columns="editableWorkPlanColumns"
            :data-source="ratingDetail!.workPlan!"
            :create-empty-row="createEmptyWorkPlanRow"
            @update:data-source="onUpdateWorkPlan"
          >
            <template #cell-label="{ record }">
              <AInput v-model:value="record.label" placeholder="请输入" />
            </template>
            <template #cell-content="{ record }">
              <ATextarea v-model:value="record.content" placeholder="请输入" :rows="2" />
            </template>
          </EditableTable>
        </div>
      </ATabPane>
    </ATabs>
  </div>
</template>

<script lang="ts" setup>
  import {
    Tabs as ATabs,
    TabPane as ATabPane,
    Input as AInput,
    InputNumber as AInputNumber,
    Select as ASelect,
    Textarea as ATextarea,
    Alert as AAlert,
  } from 'ant-design-vue';
  import { computed, ref } from 'vue';
  import type { EnterpriseRatingDetail } from '@/api/enterprise-rating/model';
  import type { RatingTaskSituationFormModel } from '@/types/ratingDetailForm';
  import EditableTable from '@/views/enterprise-archive/components/EditableTable.vue';
  import DateFieldPicker from './DateFieldPicker.vue';
  import {
    ensureRatingDetailDraft,
    editableShareholderEquityColumns,
    editableRepurchaseColumns,
    editableOtherKeyClauseColumns,
    editableTopShareholderColumns,
    editableInternalLenderLoanColumns,
    editableInternalBorrowerLoanColumns,
    editableInternalGuarantorColumns,
    editableInternalGuaranteedPartyColumns,
    editableExternalLenderLoanColumns,
    editableExternalBorrowerLoanColumns,
    editableExternalGuarantorColumns,
    editableExternalGuaranteedPartyColumns,
    editableWorkPlanColumns,
    createEmptyShareholderEquityRow,
    createEmptyRepurchaseRow,
    createEmptyOtherKeyClauseRow,
    createEmptyTopShareholderRow,
    createEmptyLoanRow,
    createEmptyExternalLoanRow,
    createEmptyGuaranteeRow,
    createEmptyExternalGuaranteeRow,
    createEmptyWorkPlanRow,
  } from '@/views/asset-management-tasks/ratingDetailEditableHelpers';

  defineOptions({
    name: 'RatingDetailEditTabs',
  });

  const activeKey = defineModel<string>('activeKey', { default: 'project' });
  const taskSituation = defineModel<RatingTaskSituationFormModel>('taskSituation', { required: true });
  const ratingDetail = defineModel<Partial<EnterpriseRatingDetail>>('ratingDetail', { required: true });

  function ensureRatingDetailModel() {
    if (!ratingDetail.value) ratingDetail.value = {};
    ensureRatingDetailDraft(ratingDetail.value);
  }

  const companyTypeOptions = ref([
    { label: '国企', value: 'state-owned' },
    { label: '民企', value: 'private' },
    { label: '外资', value: 'foreign' },
    { label: '合资', value: 'joint-venture' },
    { label: '非公众公司', value: 'non-public' },
  ]);

  const industryOptions = ref([
    { label: '制造业', value: 'manufacturing' },
    { label: '信息技术', value: 'it' },
    { label: '金融业', value: 'finance' },
    { label: '房地产', value: 'real-estate' },
    { label: '能源', value: 'energy' },
    { label: '医疗健康', value: 'healthcare' },
  ]);

  const yesNoOptions = [
    { label: '是', value: '是' },
    { label: '否', value: '否' },
  ];

  const shareholderEquityTotals = computed(() => {
    const rows = ratingDetail.value?.shareholderEquity ?? [];
    let paid = 0;
    let ratio = 0;
    for (const r of rows) {
      paid += Number((r as { paidAmount?: number | string }).paidAmount ?? 0);
      ratio += Number((r as { shareholdingRatio?: number | string }).shareholdingRatio ?? 0);
    }
    return {
      paidDisplay: Number.isFinite(paid) ? paid.toLocaleString() : '—',
      ratioDisplay: Number.isFinite(ratio) ? String(ratio) : '—',
    };
  });

  function onUpdateShareholderEquity(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.shareholderEquity = rows;
  }
  function onUpdateRepurchaseClauses(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.repurchaseClauses = rows;
  }
  function onUpdateOtherKeyClauses(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.otherKeyClauses = rows;
  }
  function onUpdateTopShareholders(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.topShareholders = rows;
  }
  function onUpdateInternalLenders(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.internalLoanGuarantee!.lenders = rows;
  }
  function onUpdateInternalBorrowers(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.internalLoanGuarantee!.borrowers = rows;
  }
  function onUpdateInternalGuarantors(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.internalLoanGuarantee!.guarantors = rows;
  }
  function onUpdateInternalGuaranteedParties(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.internalLoanGuarantee!.guaranteedParties = rows;
  }
  function onUpdateExternalLenders(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.externalLoanGuarantee!.lenders = rows;
  }
  function onUpdateExternalBorrowers(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.externalLoanGuarantee!.borrowers = rows;
  }
  function onUpdateExternalGuarantors(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.externalLoanGuarantee!.guarantors = rows;
  }
  function onUpdateExternalGuaranteedParties(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.externalLoanGuarantee!.guaranteedParties = rows;
  }
  function onUpdateWorkPlan(rows: any[]) {
    ensureRatingDetailModel();
    ratingDetail.value!.workPlan = rows;
  }
</script>

<style lang="less" scoped>
  .rating-detail-edit-tabs {
    .sub-section {
      margin-bottom: 24px;

      .sub-section-title {
        margin-bottom: 12px;
        color: #374151;
        font-size: 14px;
        font-weight: 500;
        line-height: 1.6;
      }
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;

      .form-item {
        display: flex;
        flex-direction: column;
        gap: 6px;

        &.full-width {
          grid-column: 1 / -1;
        }

        .form-label {
          color: #595959;
          font-size: 13px;
        }
      }
    }

    .fill-guide-alert {
      margin-top: 8px;

      .fill-guide-item {
        margin: 0 0 6px;
        line-height: 1.6;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }

    .rating-detail-edit-rating-tabs {
      :deep(.editable-table textarea.ant-input) {
        min-width: 2em;
        box-sizing: border-box;
      }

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

        &.block-title-spaced {
          margin-top: 20px;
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

      .equity-summary-footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 12px;
        padding: 10px 12px;
        border: 1px solid #f0f0f0;
        border-radius: 4px;
        background: #fafafa;
        color: #1f2937;
        font-size: 13px;
        font-weight: 500;

        .equity-summary-gap {
          display: inline-block;
          width: 24px;
        }
      }

      .risk-matters-textarea {
        width: 100%;
      }
    }
  }
</style>
