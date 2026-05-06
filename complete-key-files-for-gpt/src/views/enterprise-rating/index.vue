<!--
  评分评级页面
  ================
  该页面用于展示企业评分评级相关数据

  【占位表格说明】
  - 当前使用的是 ant-design-vue 的 Table 组件
  - columns: 定义表格列配置，可根据实际需求修改字段
  - dataSource: 表格数据源，实际开发时替换为接口数据
  - pagination: 分页配置，可根据需求调整

  【如何修改表格】
  1. 修改 columns 数组来调整列定义
  2. 修改 mockData 或接入实际 API 获取数据
  3. 根据需求添加 rowSelection、expandable 等功能
-->
<template>
  <div class="enterprise-rating-container p-4">
    <!-- 页面标题区域 -->
    <div class="page-header mb-4">
      <h2 class="text-xl font-semibold">评分评级</h2>
      <p class="text-gray-500 mt-1">企业信用评分与等级评定</p>
    </div>

    <!-- 表格区域 -->
    <div class="table-wrapper bg-white rounded-lg p-4">
      <Table
        :columns="columns"
        :data-source="dataSource"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
        bordered
      >
        <!--
          【自定义列渲染示例】
          可以通过 #bodyCell 插槽自定义单元格内容
          column.dataIndex 对应列的字段名
        -->
        <template #bodyCell="{ column, record }">
          <!-- 操作列 -->
          <template v-if="column.dataIndex === 'action'">
            <Space>
              <a @click="handleView(record)">查看</a>
              <a @click="handleReassess(record)">重新评估</a>
            </Space>
          </template>
          <!-- 评级列 -->
          <template v-else-if="column.dataIndex === 'rating'">
            <Tag :color="getRatingColor(record.rating)">
              {{ record.rating }}
            </Tag>
          </template>
          <!-- 评分列（进度条样式） -->
          <template v-else-if="column.dataIndex === 'score'">
            <div class="score-display">
              <span class="score-value" :style="{ color: getScoreColor(record.score) }">
                {{ record.score }}
              </span>
              <div class="score-bar">
                <div
                  class="score-bar-inner"
                  :style="{
                    width: `${record.score}%`,
                    backgroundColor: getScoreColor(record.score),
                  }"
                ></div>
              </div>
            </div>
          </template>
        </template>
      </Table>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive } from 'vue';
  import { Table, Space, Tag } from 'ant-design-vue';

  // 页面缓存，name需要和 router 配置一致
  defineOptions({
    name: 'EnterpriseRating',
  });

  // ===========================================
  // 【表格列配置】
  // 修改此数组来调整表格显示的列
  // - title: 列标题
  // - dataIndex: 对应数据字段
  // - width: 列宽度
  // - fixed: 固定列位置 ('left' | 'right')
  // - sorter: 是否可排序
  // - customRender: 自定义渲染函数
  // ===========================================
  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      width: 80,
      align: 'center' as const,
    },
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      width: 200,
    },
    {
      title: '综合评分',
      dataIndex: 'score',
      width: 180,
    },
    {
      title: '信用等级',
      dataIndex: 'rating',
      width: 100,
      align: 'center' as const,
    },
    {
      title: '财务评分',
      dataIndex: 'financialScore',
      width: 100,
      align: 'center' as const,
    },
    {
      title: '经营评分',
      dataIndex: 'operationScore',
      width: 100,
      align: 'center' as const,
    },
    {
      title: '合规评分',
      dataIndex: 'complianceScore',
      width: 100,
      align: 'center' as const,
    },
    {
      title: '评估时间',
      dataIndex: 'assessTime',
      width: 180,
    },
    {
      title: '操作',
      dataIndex: 'action',
      width: 140,
      fixed: 'right' as const,
      align: 'center' as const,
    },
  ];

  // ===========================================
  // 【模拟数据】
  // 实际开发时，请替换为接口调用
  // 示例: const { data } = await getRatingList(params);
  // ===========================================
  const dataSource = ref([
    {
      id: 1,
      index: 1,
      enterpriseName: '示例企业有限公司',
      score: 85,
      rating: 'A',
      financialScore: 88,
      operationScore: 82,
      complianceScore: 85,
      assessTime: '2026-01-30 14:00:00',
    },
    {
      id: 2,
      index: 2,
      enterpriseName: '测试科技股份有限公司',
      score: 72,
      rating: 'B',
      financialScore: 75,
      operationScore: 70,
      complianceScore: 71,
      assessTime: '2026-01-29 16:30:00',
    },
    {
      id: 3,
      index: 3,
      enterpriseName: '演示集团有限公司',
      score: 58,
      rating: 'C',
      financialScore: 55,
      operationScore: 60,
      complianceScore: 59,
      assessTime: '2026-01-28 11:15:00',
    },
  ]);

  // 加载状态
  const loading = ref(false);

  // ===========================================
  // 【分页配置】
  // 可根据需求调整分页参数
  // ===========================================
  const pagination = reactive({
    current: 1,
    pageSize: 10,
    total: 3,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 条记录`,
  });

  // ===========================================
  // 【辅助方法】
  // ===========================================

  // 获取评级颜色
  function getRatingColor(rating: string) {
    const colorMap: Record<string, string> = {
      AAA: '#52c41a',
      AA: '#73d13d',
      A: '#95de64',
      B: '#faad14',
      C: '#ff7a45',
      D: '#ff4d4f',
    };
    return colorMap[rating] || 'default';
  }

  // 获取评分颜色
  function getScoreColor(score: number) {
    if (score >= 80) return '#52c41a';
    if (score >= 60) return '#faad14';
    return '#ff4d4f';
  }

  // ===========================================
  // 【操作方法】
  // 根据实际业务需求实现具体逻辑
  // ===========================================

  // 查看详情
  function handleView(record: any) {
    console.log('查看详情:', record);
    // TODO: 实现查看详情逻辑
  }

  // 重新评估
  function handleReassess(record: any) {
    console.log('重新评估:', record);
    // TODO: 实现重新评估逻辑
  }
</script>

<style lang="less" scoped>
  .enterprise-rating-container {
    min-height: 100%;
    background-color: #f0f2f5;

    .page-header {
      // 页面标题样式，可根据需求调整
    }

    .table-wrapper {
      // 表格容器样式
      box-shadow: 0 1px 2px 0 rgb(0 0 0 / 3%);
    }

    // 评分展示样式
    .score-display {
      display: flex;
      align-items: center;
      gap: 8px;

      .score-value {
        min-width: 30px;
        font-weight: bold;
      }

      .score-bar {
        flex: 1;
        height: 8px;
        overflow: hidden;
        border-radius: 4px;
        background-color: #f0f0f0;

        .score-bar-inner {
          height: 100%;
          transition: width 0.3s ease;
          border-radius: 4px;
        }
      }
    }
  }
</style>
