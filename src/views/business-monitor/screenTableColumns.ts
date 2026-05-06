/**
 * 经营监测首屏 — BasicTable 列配置（与页面展示解耦）
 */
import { h } from 'vue';
import { ArrowDownOutlined, ArrowUpOutlined, StarFilled, StarOutlined } from '@ant-design/icons-vue';
import { Tag as ATag } from 'ant-design-vue';
import {
  RatingLevelTag,
  parseRatingLevelTagKind,
  RATING_LEVEL_TAG_FALLBACK_STYLE,
} from '@/components/RatingLevelTag';
import type { BasicColumn } from '@/components/Table';
import type { BusinessMonitorListItem, MonitorRankingRow } from '@/api/business-monitor/model';

export function formatRankingAmount(n: number) {
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** 内联色值，避免 Uno 未扫描 TS 中任意 bg-[#xxx] 导致第二套表与第一套表现不一致 */
function rankBadgeStyle(rank: number): { backgroundColor: string; color: string } {
  if (rank >= 1 && rank <= 3) {
    return { backgroundColor: '#165dff', color: '#ffffff' };
  }
  return { backgroundColor: '#f3f4f6', color: '#6b7280' };
}

export function createRankingColumns(
  amountColumnTitle: string,
  compareColumnTitle = '较上月',
): BasicColumn[] {
  return [
    {
      title: '排名',
      dataIndex: 'rank',
      width: 56,
      align: 'left',
      customRender: ({ value }) => {
        const r = Number(value);
        return h(
          'div',
          {
            class:
              'inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px]',
            style: rankBadgeStyle(r),
          },
          String(value),
        );
      },
    },
    {
      title: '企业名称',
      dataIndex: 'name',
      customRender: ({ text, record }) =>
        h(
          'span',
          {
            class: record.rank <= 3 ? 'font-medium text-gray-800' : 'text-gray-600',
          },
          text,
        ),
    },
    {
      title: compareColumnTitle,
      dataIndex: 'changeRank',
      width: 72,
      customRender: ({ record }) => {
        const r = record as MonitorRankingRow;
        const up = r.changeDirection === 'up';
        const color = up ? '#f53f3f' : '#00b42a';
        const Icon = up ? ArrowUpOutlined : ArrowDownOutlined;
        return h(
          'span',
          {
            class: 'inline-flex items-center gap-0.5 text-[10px]',
            style: { color },
          },
          [
            h(Icon, {
              class: 'text-[10px] leading-none',
              style: { color, fontSize: '10px' },
            }),
            String(r.changeRank),
          ],
        );
      },
    },
    {
      title: amountColumnTitle,
      dataIndex: 'amount',
      align: 'right',
      customRender: ({ text, record }) =>
        h(
          'span',
          {
            class: record.rank <= 3 ? 'font-medium' : '',
          },
          formatRankingAmount(text as number),
        ),
    },
  ];
}

function monitorLevelTag(level: BusinessMonitorListItem['monitorLevel']) {
  if (level === 'normal') {
    return h(
      ATag,
      {
        color: 'processing',
        class: '!m-0 border border-[#d6e4ff] !px-2 !py-0.5 !text-[10px]',
      },
      () => '正常类',
    );
  }
  return h(
    ATag,
    {
      color: 'success',
      class: '!m-0 border border-[#b7eb8f] !px-2 !py-0.5 !text-[10px]',
    },
    () => '关注类',
  );
}

/** 最新评级：与评分评级体系胶囊一致（优秀级等） */
function systemLevelRatingTag(text: string) {
  const key = String(text).trim();
  const kind = parseRatingLevelTagKind(key);
  if (kind) return h(RatingLevelTag, { level: kind });
  return h('span', { style: RATING_LEVEL_TAG_FALLBACK_STYLE }, key);
}

export function createInvestmentColumns(options: {
  onToggleFavorite: (row: BusinessMonitorListItem) => void;
}): BasicColumn[] {
  const { onToggleFavorite } = options;
  return [
    {
      title: '企业名称',
      dataIndex: 'name',
      width: 220,
      align: 'left',
      fixed: 'left',
      customRender: ({ record }) => {
        const r = record as BusinessMonitorListItem;
        return h('span', { class: 'text-[#1d2129]' }, r.name ?? '');
      },
    },
    {
      title: '最新评级',
      dataIndex: 'systemLevel',
      width: 88,
      align: 'center',
      customRender: ({ record }) => {
        const r = record as BusinessMonitorListItem;
        if (r.systemLevel) {
          return systemLevelRatingTag(r.systemLevel);
        }
        return monitorLevelTag(r.monitorLevel);
      },
    },
    { title: '持股比例', dataIndex: 'shareRatio', width: 88, align: 'center' },
    { title: '行业', dataIndex: 'industry', width: 88 },
    { title: '企业层级', dataIndex: 'paidIn', width: 100 },
    { title: '注册资金', dataIndex: 'regCapital', width: 100 },
    { title: '状态', dataIndex: 'status', width: 88 },
    {
      title: '总资产\n(万元)',
      dataIndex: 'totalAssets',
      width: 88,
      align: 'right',
      className: 'whitespace-pre-line',
    },
    {
      title: '净资产收益率\n(%)',
      dataIndex: 'debtRatio',
      width: 100,
      align: 'center',
      className: 'whitespace-pre-line',
    },
    {
      title: '累计营收\n(万元)',
      dataIndex: 'revenue',
      width: 96,
      align: 'right',
      className: 'whitespace-pre-line',
    },
    {
      title: '净利润\n(万元)',
      dataIndex: 'netProfit',
      width: 88,
      align: 'right',
      className: 'whitespace-pre-line',
    },
    {
      title: '',
      dataIndex: 'favorite',
      width: 48,
      align: 'center',
      fixed: 'right',
      customRender: ({ record }) => {
        const r = record as BusinessMonitorListItem;
        /** 内联 color：父级带色后 .anticon{color:inherit} 才能继承到琥珀/灰，避免 Uno 任意类未生效 */
        const favColor = r.isFavorite ? '#fbbf24' : '#d1d5db';
        return h(
          'span',
          {
            class: 'inline-flex cursor-pointer items-center leading-none',
            style: { color: favColor },
            onClick: (e: Event) => {
              e.stopPropagation();
              onToggleFavorite(r);
            },
          },
          [r.isFavorite ? h(StarFilled) : h(StarOutlined)],
        );
      },
    },
  ];
}
