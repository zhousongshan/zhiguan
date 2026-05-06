import { EChartsOption } from 'echarts';
import { cloneDeep, merge } from 'lodash-es';

// 基础饼图配置
export const basicPieOption: EChartsOption = {
  tooltip: {
    show: true,
    trigger: 'item',
  },
  legend: {
    show: true,
  },
  series: [
    {
      type: 'pie',
      radius: '50%',
      label: {
        show: true,
      },
      data: [],
    },
  ],
};

export function mergeBasicPieOption(options: EChartsOption) {
  return merge(cloneDeep(basicPieOption), options);
}
// 基础柱状图配置
export const basicBarOption: EChartsOption = {
  tooltip: {
    show: true,
    trigger: 'axis',
  },
  legend: {
    show: true,
  },
  xAxis: {
    type: 'category',
    data: [],
  },
  yAxis: {
    type: 'value',
  },
  series: [
    {
      type: 'bar',
      data: [],
    },
  ],
};

export function mergeBasicBarOption(options: EChartsOption) {
  return merge(cloneDeep(basicBarOption), options);
}
// 基础折线图配置
export const basicLineOption: EChartsOption = {
  tooltip: {
    show: true,
    trigger: 'axis',
  },
  legend: {
    show: true,
  },
  xAxis: {
    type: 'category',
    data: [],
  },
  yAxis: {
    type: 'value',
  },
  series: [
    {
      type: 'line',
      smooth: true,
      data: [],
    },
  ],
};

export function mergeBasicLineOption(options: EChartsOption) {
  return merge(cloneDeep(basicLineOption), options);
}
// 基础雷达图配置
export const basicRadarOption: EChartsOption = {
  tooltip: {
    show: true,
    trigger: 'item',
  },
  legend: {
    show: true,
  },
  radar: {
    indicator: [],
  },
  series: [
    {
      type: 'radar',
      data: [],
    },
  ],
};

export function mergeBasicRadarOption(options: EChartsOption) {
  return merge(cloneDeep(basicRadarOption), options);
}
