<template>
  <ASpin :spinning="tabLoading" tip="加载中...">
    <div class="operating-tab">
    <!-- 顶部信息展示区：6项数据用竖线分隔，右上角是季度选择框 -->
    <div class="top-metrics-section">
      <div class="metrics-row">
        <div class="metric-item">
          <div class="metric-label">营业收入</div>
          <div class="metric-value">
            {{ formatNumber(operatingInfo.revenue) }}<span class="unit">万元</span>
          </div>
          <div
            class="metric-change"
            :class="(operatingInfo.revenueChange ?? 0) >= 0 ? 'positive' : 'negative'"
          >
            <template v-if="(operatingInfo.revenueChange ?? 0) >= 0">↑</template>
            <template v-else>↓</template>
            {{ Math.abs(operatingInfo.revenueChange ?? 0) }}%
            <span class="change-label">{{ operatingInfo.changeTypeLabels?.revenue }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="metric-item">
          <div class="metric-label">净利润</div>
          <div class="metric-value">
            {{ formatNumber(operatingInfo.netProfit) }}<span class="unit">万元</span>
          </div>
          <div
            class="metric-change"
            :class="(operatingInfo.netProfitChange ?? 0) >= 0 ? 'positive' : 'negative'"
          >
            <template v-if="(operatingInfo.netProfitChange ?? 0) >= 0">↑</template>
            <template v-else>↓</template>
            {{ Math.abs(operatingInfo.netProfitChange ?? 0) }}%
            <span class="change-label">{{ operatingInfo.changeTypeLabels?.netProfit }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="metric-item">
          <div class="metric-label">扣非净利润</div>
          <div class="metric-value">
            {{ formatNumber(operatingInfo.deductedNetProfit) }}<span class="unit">万元</span>
          </div>
          <div
            class="metric-change"
            :class="(operatingInfo.deductedNetProfitChange ?? 0) >= 0 ? 'positive' : 'negative'"
          >
            <template v-if="(operatingInfo.deductedNetProfitChange ?? 0) >= 0">↑</template>
            <template v-else>↓</template>
            {{ Math.abs(operatingInfo.deductedNetProfitChange ?? 0) }}%
            <span class="change-label">{{
              operatingInfo.changeTypeLabels?.deductedNetProfit
            }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="metric-item">
          <div class="metric-label">净资产收益率(ROE)</div>
          <div class="metric-value"> {{ operatingInfo.roe }}<span class="unit">%</span> </div>
          <div
            class="metric-change"
            :class="(operatingInfo.roeChange ?? 0) >= 0 ? 'positive' : 'negative'"
          >
            <template v-if="(operatingInfo.roeChange ?? 0) >= 0">↑</template>
            <template v-else>↓</template>
            {{ Math.abs(operatingInfo.roeChange ?? 0) }}%
            <span class="change-label">{{ operatingInfo.changeTypeLabels?.roe }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="metric-item">
          <div class="metric-label">资产负债率</div>
          <div class="metric-value"> {{ operatingInfo.debtRatio }}<span class="unit">%</span> </div>
          <div
            class="metric-change"
            :class="(operatingInfo.debtRatioChange ?? 0) <= 0 ? 'positive' : 'negative'"
          >
            <template v-if="(operatingInfo.debtRatioChange ?? 0) <= 0">↓</template>
            <template v-else>↑</template>
            {{ Math.abs(operatingInfo.debtRatioChange ?? 0) }}%
            <span class="change-label">{{ operatingInfo.changeTypeLabels?.debtRatio }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="metric-item">
          <div class="metric-label">现金余额</div>
          <div class="metric-value">
            {{ formatNumber(operatingInfo.cashBalance) }}<span class="unit">万元</span>
          </div>
          <div class="metric-note">{{ operatingInfo.changeTypeLabels?.cashBalance }}</div>
        </div>
      </div>
      <div class="quarter-selector">
        <a-select
          v-model:value="selectedQuarter"
          style="width: 140px"
          :options="quarterOptions"
          @change="handleQuarterChange"
        />
      </div>
    </div>

    <!-- 图表区域：并排展示 -->
    <div class="charts-row">
      <!-- 季度经营趋势 Panel -->
      <div class="panel trend-panel">
        <div class="panel-header">
          <div class="panel-title">季度经营趋势</div>
        </div>
        <div class="chart-container" ref="trendChartRef">
          <BasicEchart :options="trendChartOptions" height="280px" />
        </div>
      </div>

      <!-- 常用指标 Panel -->
      <div class="panel indicator-panel">
        <div class="panel-header">
          <div class="panel-title">常用指标</div>
          <a-segmented
            v-model:value="selectedIndicator"
            :options="indicatorOptions"
            @change="handleIndicatorChange"
          />
        </div>
        <div class="chart-container" ref="indicatorChartRef">
          <!-- 归母净利润显示柱状图 -->
          <BasicEchart
            v-if="selectedIndicator === '归母净利润'"
            :options="indicatorChartOptions"
            height="280px"
          />
          <!-- TODO: 其他类别（营业收入、净利润、净资产收益率）后续实现 -->
          <div v-else class="indicator-placeholder">
            <a-empty description="需求确认中" />
          </div>
        </div>
      </div>
    </div>

    <!-- 当期经营详情 Panel -->
    <div class="panel detail-panel">
      <div class="panel-header">
        <div class="panel-title">当期经营详情</div>
        <div class="panel-actions">
          <a-button v-if="!operatingDetailEditing" @click="handleEditOperatingDetail">
            <template #icon><EditOutlined /></template>
            编辑
          </a-button>
          <a-button
            v-if="operatingDetailEditing"
            type="primary"
            :loading="aiGenerating"
            @click="handleAIGenerateDetail"
          >
            <template #icon><RobotOutlined /></template>
            AI生成
          </a-button>
          <a-button v-if="operatingDetailEditing" type="primary" @click="handleSaveOperatingDetail">
            确认
          </a-button>
          <a-button v-if="operatingDetailEditing" @click="handleCancelOperatingDetail">
            取消
          </a-button>
        </div>
      </div>
      <div class="detail-content">
        <a-textarea
          v-if="operatingDetailEditing"
          v-model:value="operatingDetailContent"
          :rows="6"
          placeholder="请输入当期经营详情..."
        />
        <div v-else class="detail-text">{{ operatingDetailContent || '暂无内容' }}</div>
      </div>
    </div>

    <!-- 财务分析与评级理由 Panel -->
    <div class="panel analysis-panel">
      <div class="panel-header">
        <div class="panel-title">财务分析与评级理由</div>
        <div class="panel-actions">
          <a-button
            type="primary"
            :loading="aiAnalysisGenerating"
            @click="handleAIGenerateAnalysis"
          >
            <template #icon><RobotOutlined /></template>
            AI生成
          </a-button>
        </div>
      </div>
      <div class="analysis-content">
        <div class="analysis-column">
          <div class="column-title">财务分析</div>
          <div class="column-text">{{ financialAnalysis || '暂无内容' }}</div>
        </div>
        <div class="analysis-column">
          <div class="column-title">评级理由及建议</div>
          <div class="column-text">{{ ratingReason || '暂无内容' }}</div>
        </div>
      </div>
    </div>

    <!-- 历史评级 Panel -->
    <div class="panel rating-panel">
      <div class="panel-header">
        <div class="panel-title">历史评级</div>
      </div>
      <a-table
        :dataSource="historicalRatings"
        :columns="ratingColumns"
        :pagination="false"
        rowKey="id"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'level'">
            <a-tag :color="getRatingLevelColor(record.levelName)">{{ record.levelName }}</a-tag>
          </template>
          <template v-if="column.dataIndex === 'dateAndOrg'">
            <span>{{ record.ratingDate }} · {{ record.organization }}</span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-button
              type="link"
              size="small"
              @click="handleViewRatingDetail(record as HistoricalRating)"
            >
              详情
            </a-button>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 财务报表 Panel -->
    <div class="panel report-panel">
      <div class="panel-header">
        <div class="panel-title">财务报表</div>
      </div>
      <a-table
        :dataSource="financialReports"
        :columns="reportColumns"
        :pagination="false"
        rowKey="id"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'dateAndUploader'">
            <span>{{ record.uploadDate }} · {{ record.uploader }}</span>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-button
              type="link"
              size="small"
              @click="handleViewReportDetail(record as FinancialReport)"
            >
              详情
            </a-button>
          </template>
        </template>
      </a-table>
    </div>
    </div>
  </ASpin>
</template>

<script lang="ts" setup>
  import { ref, onMounted, computed } from 'vue';
  import { useRouter } from 'vue-router';
  import {
    Select as ASelect,
    Button as AButton,
    Table as ATable,
    Tag as ATag,
    Textarea as ATextarea,
    Segmented as ASegmented,
    Empty as AEmpty,
    Spin as ASpin,
    message,
  } from 'ant-design-vue';
  import { RobotOutlined, EditOutlined } from '@ant-design/icons-vue';
  import { BasicEchart } from '@/components/Basic';
  import {
    getQuarterOptionsApi,
    getOperatingInfoApi,
    getOperatingTrendApi,
    getCommonIndicatorsApi,
    getHistoricalRatingsApi,
    getFinancialReportsApi,
    generateAIContentApi,
  } from '@/api/enterprise-archive';
  import type {
    QuarterOption,
    OperatingInfo,
    OperatingTrend,
    CommonIndicator,
    HistoricalRating,
    FinancialReport,
  } from '@/api/enterprise-archive/model';

  interface Props {
    enterpriseId: string;
  }

  const props = defineProps<Props>();
  const router = useRouter();

  const tabLoading = ref(false);

  // 季度选项和选中值
  const quarterOptions = ref<QuarterOption[]>([]);
  const selectedQuarter = ref<string>('');

  // 经营信息
  const operatingInfo = ref<Partial<OperatingInfo>>({});

  // 经营趋势数据
  const operatingTrend = ref<Partial<OperatingTrend>>({});

  // 常用指标数据
  const indicatorOptions = ['归母净利润', '营业收入', '净利润', '净资产收益率'];
  const indicatorTypeMap: Record<string, string> = {
    归母净利润: 'netProfitToParent',
    营业收入: 'revenue',
    净利润: 'netProfit',
    净资产收益率: 'roe',
  };
  const selectedIndicator = ref<string>('归母净利润');
  const indicatorData = ref<Partial<CommonIndicator>>({});

  // 当期经营详情
  const operatingDetailEditing = ref(false);
  const operatingDetailContent = ref('');
  const operatingDetailBackup = ref('');
  const aiGenerating = ref(false);

  // 财务分析与评级理由
  const financialAnalysis = ref('');
  const ratingReason = ref('');
  const aiAnalysisGenerating = ref(false);

  // 历史评级
  const historicalRatings = ref<HistoricalRating[]>([]);

  // 财务报表
  const financialReports = ref<FinancialReport[]>([]);

  // 评级表格列
  const ratingColumns = [
    { title: '评级名称', dataIndex: 'name' },
    { title: '级别', dataIndex: 'level', width: 100 },
    { title: '分数', dataIndex: 'score', width: 80 },
    { title: '评级日期·机构', dataIndex: 'dateAndOrg', width: 200 },
    { title: '操作', dataIndex: 'action', width: 80 },
  ];

  // 财务报表列
  const reportColumns = [
    { title: '报表名称', dataIndex: 'name' },
    { title: '上传日期·上传人', dataIndex: 'dateAndUploader', width: 180 },
    { title: '操作', dataIndex: 'action', width: 80 },
  ];

  // 格式化数字
  function formatNumber(num: number | undefined): string {
    if (num === undefined) return '-';
    return num.toLocaleString();
  }

  // 获取评级级别颜色
  function getRatingLevelColor(levelName: string): string {
    const colorMap: Record<string, string> = {
      优秀级: 'green',
      安全级: 'blue',
      发展级: 'cyan',
      关注级: 'orange',
      风险级: 'volcano',
      响应级: 'red',
    };
    return colorMap[levelName] || 'default';
  }

  // 经营趋势图表配置
  const trendChartOptions = computed(() => {
    const trend = operatingTrend.value;
    return {
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['营业收入', '净利润', '现金余额', '资产负债率'],
        top: 0,
      },
      grid: { left: 60, right: 60, top: 40, bottom: 30 },
      xAxis: { type: 'category', data: trend.quarters || [] },
      yAxis: [
        { type: 'value', name: '万元', position: 'left' },
        { type: 'value', name: '%', position: 'right', max: 100 },
      ],
      series: [
        {
          name: '营业收入',
          type: 'line',
          data: trend.revenue || [],
          itemStyle: { color: '#1890ff' },
        },
        {
          name: '净利润',
          type: 'line',
          data: trend.netProfit || [],
          itemStyle: { color: '#595959' },
        },
        {
          name: '现金余额',
          type: 'line',
          data: trend.cashBalance || [],
          itemStyle: { color: '#faad14' },
        },
        {
          name: '资产负债率',
          type: 'line',
          yAxisIndex: 1,
          data: trend.debtRatio || [],
          itemStyle: { color: '#fa541c' },
        },
      ],
    };
  });

  // 常用指标图表配置
  const indicatorChartOptions = computed(() => {
    const data = indicatorData.value;
    const indicatorType = indicatorTypeMap[selectedIndicator.value] || 'netProfitToParent';
    const isPercent = indicatorType === 'roe';

    return {
      tooltip: { trigger: 'axis' },
      grid: { left: 60, right: 20, top: 40, bottom: 30 },
      xAxis: { type: 'category', data: data.quarters || [] },
      yAxis: {
        type: 'value',
        name: isPercent ? '%' : '万元',
      },
      series: [
        {
          name: selectedIndicator.value,
          type: 'bar',
          data: data.values || [],
          itemStyle: { color: '#1890ff' },
          label: {
            show: true,
            position: 'top',
            formatter: (params: any) => {
              return isPercent ? `${params.value}%` : formatNumber(params.value);
            },
          },
        },
      ],
    };
  });

  onMounted(async () => {
    await loadQuarterOptions();
    await loadAllData();
  });

  // 加载季度选项
  async function loadQuarterOptions() {
    const res = await getQuarterOptionsApi();
    quarterOptions.value = res;
    if (res.length > 0) {
      selectedQuarter.value = res[0].value;
    }
  }

  // 加载所有数据
  async function loadAllData() {
    tabLoading.value = true;
    try {
      await Promise.all([
        loadOperatingInfo(),
        loadOperatingTrend(),
        loadIndicatorData(),
        loadHistoricalRatings(),
        loadFinancialReports(),
      ]);
    } finally {
      tabLoading.value = false;
    }
  }

  // 加载经营信息
  async function loadOperatingInfo() {
    const res = await getOperatingInfoApi({
      enterpriseId: props.enterpriseId,
      quarter: selectedQuarter.value,
    });
    operatingInfo.value = res;
  }

  // 加载经营趋势
  async function loadOperatingTrend() {
    const res = await getOperatingTrendApi({ enterpriseId: props.enterpriseId });
    operatingTrend.value = res;
  }

  // 加载常用指标
  async function loadIndicatorData() {
    const indicatorType = indicatorTypeMap[selectedIndicator.value] || 'netProfitToParent';
    const res = await getCommonIndicatorsApi({
      enterpriseId: props.enterpriseId,
      type: indicatorType,
    });
    indicatorData.value = res;
  }

  // 加载历史评级
  async function loadHistoricalRatings() {
    const res = await getHistoricalRatingsApi({ enterpriseId: props.enterpriseId });
    historicalRatings.value = res;
  }

  // 加载财务报表
  async function loadFinancialReports() {
    const res = await getFinancialReportsApi({ enterpriseId: props.enterpriseId });
    financialReports.value = res;
  }

  // 季度切换
  async function handleQuarterChange() {
    tabLoading.value = true;
    try {
      await loadOperatingInfo();
    } finally {
      tabLoading.value = false;
    }
  }

  // 常用指标切换
  async function handleIndicatorChange() {
    tabLoading.value = true;
    try {
      await loadIndicatorData();
    } finally {
      tabLoading.value = false;
    }
  }

  // 编辑当期经营详情
  function handleEditOperatingDetail() {
    operatingDetailBackup.value = operatingDetailContent.value;
    operatingDetailEditing.value = true;
  }

  // AI生成当期经营详情
  async function handleAIGenerateDetail() {
    aiGenerating.value = true;
    try {
      const res = await generateAIContentApi({
        enterpriseId: props.enterpriseId,
        type: 'operating',
      });
      operatingDetailContent.value = res.content;
    } finally {
      aiGenerating.value = false;
    }
  }

  // 保存当期经营详情
  function handleSaveOperatingDetail() {
    operatingDetailEditing.value = false;
    message.success('保存成功');
  }

  // 取消编辑当期经营详情
  function handleCancelOperatingDetail() {
    operatingDetailContent.value = operatingDetailBackup.value;
    operatingDetailEditing.value = false;
  }

  // AI生成财务分析与评级理由
  async function handleAIGenerateAnalysis() {
    aiAnalysisGenerating.value = true;
    try {
      const [analysisRes, reasonRes] = await Promise.all([
        generateAIContentApi({
          enterpriseId: props.enterpriseId,
          type: 'financial_analysis',
        }),
        generateAIContentApi({
          enterpriseId: props.enterpriseId,
          type: 'rating_reason',
        }),
      ]);
      financialAnalysis.value = analysisRes.content;
      ratingReason.value = reasonRes.content;
    } finally {
      aiAnalysisGenerating.value = false;
    }
  }

  // 查看评级详情
  function handleViewRatingDetail(_record: HistoricalRating) {
    message.info('功能开发中');
  }

  // 查看财务报表详情
  function handleViewReportDetail(record: FinancialReport) {
    router.push(
      `/enterprise-archive/detail/${props.enterpriseId}/financial-report?reportId=${record.id}`,
    );
  }
</script>

<style lang="less" scoped>
  .operating-tab {
    .top-metrics-section {
      position: relative;
      margin-bottom: 24px;
      padding: 20px 160px 20px 20px;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      background: #fafafa;

      .metrics-row {
        display: flex;
        align-items: stretch;
        gap: 0;

        .metric-item {
          flex: 1;
          padding: 0 20px;
          text-align: center;

          .metric-label {
            margin-bottom: 8px;
            color: #8c8c8c;
            font-size: 13px;
          }

          .metric-value {
            color: #262626;
            font-size: 24px;
            font-weight: 600;

            .unit {
              margin-left: 4px;
              color: #8c8c8c;
              font-size: 12px;
              font-weight: 400;
            }
          }

          .metric-change {
            margin-top: 4px;
            font-size: 12px;

            &.positive {
              color: #52c41a;
            }

            &.negative {
              color: #ff4d4f;
            }

            .change-label {
              margin-left: 4px;
              color: #8c8c8c;
            }
          }

          .metric-note {
            margin-top: 4px;
            color: #8c8c8c;
            font-size: 12px;
          }
        }

        .divider {
          align-self: stretch;
          width: 1px;
          background: #e8e8e8;
        }
      }

      .quarter-selector {
        position: absolute;
        top: 20px;
        right: 20px;
      }
    }

    .charts-row {
      display: flex;
      flex-wrap: wrap;
      margin-bottom: 24px;
      gap: 24px;

      @media (max-width: 900px) {
        flex-direction: column;

        .panel {
          min-width: 100%;
        }
      }

      .panel {
        flex: 1;
        min-width: 400px;
        margin-bottom: 0;
      }
    }

    .panel {
      margin-bottom: 24px;
      padding: 16px;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      background: #fff;

      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;

        .panel-title {
          color: #262626;
          font-size: 15px;
          font-weight: 600;
        }

        .panel-actions {
          display: flex;
          gap: 8px;
        }
      }

      .chart-container {
        height: 280px;
      }
    }

    .rating-level-display {
      color: #1890ff;
      font-weight: 500;
    }

    .detail-panel {
      .detail-content {
        .detail-text {
          min-height: 120px;
          padding: 12px;
          border-radius: 4px;
          background: #fafafa;
          color: #595959;
          line-height: 1.8;
          white-space: pre-wrap;
        }
      }
    }

    .analysis-panel {
      .analysis-content {
        display: flex;
        gap: 24px;

        .analysis-column {
          flex: 1;
          padding: 16px;
          border-radius: 4px;
          background: #fafafa;

          .column-title {
            margin-bottom: 12px;
            color: #262626;
            font-weight: 500;
          }

          .column-text {
            color: #595959;
            line-height: 1.8;
            white-space: pre-wrap;
          }
        }
      }
    }

    .indicator-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 280px;
    }
  }
</style>
