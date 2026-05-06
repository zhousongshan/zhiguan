<!--
  经营监测页面
  ================
  该页面用于展示企业经营监测相关数据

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
  <div class="business-monitor-container p-4">
    <!-- 页面标题区域 -->
    <div class="page-header mb-4">
      <h2 class="text-xl font-semibold">经营监测</h2>
      <p class="text-gray-500 mt-1">实时监测企业经营状况</p>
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
              <a @click="handleView(record)">详情</a>
              <a @click="handleAnalyze(record)">分析</a>
            </Space>
          </template>
          <!-- 风险等级列 -->
          <template v-else-if="column.dataIndex === 'riskLevel'">
            <Tag :color="getRiskColor(record.riskLevel)">
              {{ getRiskText(record.riskLevel) }}
            </Tag>
          </template>
          <!-- 变化趋势列 -->
          <template v-else-if="column.dataIndex === 'trend'">
            <span :class="getTrendClass(record.trend)">
              {{ record.trend > 0 ? '+' : '' }}{{ record.trend }}%
              <span v-if="record.trend > 0">↑</span>
              <span v-else-if="record.trend < 0">↓</span>
              <span v-else>-</span>
            </span>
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
    name: 'BusinessMonitor',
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
      title: '监测指标',
      dataIndex: 'indicator',
      width: 150,
    },
    {
      title: '当前值',
      dataIndex: 'currentValue',
      width: 120,
      align: 'right' as const,
    },
    {
      title: '变化趋势',
      dataIndex: 'trend',
      width: 120,
      align: 'center' as const,
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      width: 100,
      align: 'center' as const,
    },
    {
      title: '最后更新时间',
      dataIndex: 'updateTime',
      width: 180,
    },
    {
      title: '操作',
      dataIndex: 'action',
      width: 120,
      fixed: 'right' as const,
      align: 'center' as const,
    },
  ];

  // ===========================================
  // 【模拟数据】
  // 实际开发时，请替换为接口调用
  // 示例: const { data } = await getMonitorList(params);
  // ===========================================
  const dataSource = ref([
    {
      id: 1,
      index: 1,
      enterpriseName: '示例企业有限公司',
      indicator: '营业收入',
      currentValue: '1,234.56万',
      trend: 12.5,
      riskLevel: 'low',
      updateTime: '2026-01-31 10:00:00',
    },
    {
      id: 2,
      index: 2,
      enterpriseName: '测试科技股份有限公司',
      indicator: '净利润率',
      currentValue: '15.8%',
      trend: -3.2,
      riskLevel: 'medium',
      updateTime: '2026-01-31 09:30:00',
    },
    {
      id: 3,
      index: 3,
      enterpriseName: '演示集团有限公司',
      indicator: '资产负债率',
      currentValue: '68.5%',
      trend: 5.1,
      riskLevel: 'high',
      updateTime: '2026-01-31 08:45:00',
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

  // 获取风险等级颜色
  function getRiskColor(level: string) {
    const colorMap: Record<string, string> = {
      low: 'green',
      medium: 'orange',
      high: 'red',
    };
    return colorMap[level] || 'default';
  }

  // 获取风险等级文本
  function getRiskText(level: string) {
    const textMap: Record<string, string> = {
      low: '低风险',
      medium: '中风险',
      high: '高风险',
    };
    return textMap[level] || '未知';
  }

  // 获取趋势样式类
  function getTrendClass(trend: number) {
    if (trend > 0) return 'text-green-500';
    if (trend < 0) return 'text-red-500';
    return 'text-gray-500';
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

  // 分析
  function handleAnalyze(record: any) {
    console.log('分析:', record);
    // TODO: 实现分析逻辑
  }
</script>

<style lang="less" scoped>
  .business-monitor-container {
    min-height: 100%;
    background-color: #f0f2f5;

    .page-header {
      // 页面标题样式，可根据需求调整
    }

    .table-wrapper {
      // 表格容器样式
      box-shadow: 0 1px 2px 0 rgb(0 0 0 / 3%);
    }
  }
</style>
