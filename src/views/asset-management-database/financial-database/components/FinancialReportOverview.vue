<template>
  <div class="flex gap-3 mb-2 p-3 rounded-lg bg-white border border-[#f0f0f0]">
    <!-- 左侧：年份滚轮选择器 -->
    <div
      class="year-wheel-picker relative w-16 flex-shrink-0 h-[132px] overflow-hidden select-none"
      @wheel.prevent="handleYearWheel"
    >
      <!-- 滚动层：仅数据动 -->
      <div
        ref="yearScrollContentRef"
        class="absolute inset-0 flex flex-col justify-center transition-transform duration-200 ease-out"
        :style="{ transform: `translateY(${scrollOffset}px)` }"
      >
        <div
          v-for="(y, idx) in visibleYearTriple"
          :key="`${y ?? 'empty'}-${idx}`"
          class="h-11 flex items-center justify-center text-center shrink-0"
          :class="[
            y != null && selectedYear === y
              ? 'text-lg font-bold text-[#52c41a]'
              : 'text-sm text-[#8c8c8c]',
          ]"
        >
          {{ y ?? '' }}
        </div>
      </div>
      <!-- 固定层：中间区域盒子定住，仅中间有边框 -->
      <div class="absolute inset-0 flex flex-col pointer-events-none">
        <div class="h-11 shrink-0" />
        <div class="h-11 shrink-0 rounded border-2 border-[#b7eb8f] bg-[#f6ffed]/50" />
        <div class="h-11 shrink-0" />
      </div>
    </div>

    <!-- 中间：报表卡片 -->
    <div class="flex-1 min-w-0">
      <template v-if="currentYearData">
        <div class="grid grid-cols-5 gap-2 items-stretch">
          <!-- 固定前两个卡片：审计报告、未提供报表 -->
          <div
            class="rounded-md px-2.5 py-3 border border-[#91d5ff] bg-[#e6f7ff] hover:border-[#1890ff] transition-colors min-h-[88px] flex flex-col"
          >
            <div class="text-base font-bold text-[#262626] truncate">审计报告/年报</div>
            <div class="text-sm text-[#262626] mt-1">
              <span class="text-base font-bold">{{ currentYearData.auditReport.count }}</span
              >家企业
            </div>
            <div class="mt-2 flex flex-wrap gap-1">
              <span
                v-if="currentYearData.auditReport.count > 0"
                class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-normal cursor-pointer bg-gray-100 border border-gray-200 text-[#262626] hover:bg-gray-200"
                @click="handleViewDetail(currentYearData.auditReport.submittedCompanies)"
              >
                查看明细
              </span>
            </div>
          </div>
          <div
            class="rounded-md px-2.5 py-3 border border-[#ffa39e] bg-[#fff2f0] hover:border-[#ff4d4f] transition-colors min-h-[88px] flex flex-col"
          >
            <div class="text-base font-bold text-[#262626] truncate">未提供报表</div>
            <div class="text-sm text-[#262626] mt-1">
              <span class="text-base font-bold">{{ currentYearData.unsubmittedReport.count }}</span
              >家企业
            </div>
            <div class="mt-2 flex flex-wrap gap-1">
              <span
                class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-normal cursor-pointer bg-[#fff2f0] border border-[#ffccc7] text-[#ff4d4f] hover:bg-[#ffccc7]"
                @click="
                  handleUrgeSubmit(
                    '未提供报表',
                    currentYearData.unsubmittedReport.unsubmittedCompanies,
                  )
                "
              >
                发起催交
              </span>
            </div>
          </div>
          <!-- 月度报表卡片：全部淡黄色 -->
          <template v-for="(item, idx) in visibleReportList" :key="`${item.month}-${idx}`">
            <div
              class="rounded-md px-2.5 py-3 border border-[#ffe58f] bg-[#fffbe6] hover:border-[#faad14] min-w-0 transition-colors min-h-[88px] flex flex-col"
            >
              <div class="text-base font-bold text-[#262626] truncate"
                >{{ item.monthDisplay }}财务报表</div
              >
              <div class="text-sm text-[#262626] mt-1">
                <span class="text-base font-bold"
                  >{{ item.submittedCount }}/{{ item.totalCount }}</span
                >家企业
              </div>
              <div class="mt-2 flex flex-wrap gap-1">
                <span
                  v-if="item.submittedCount > 0"
                  class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-normal cursor-pointer bg-gray-100 border border-gray-200 text-[#262626] hover:bg-gray-200"
                  @click="handleViewDetail(item.submittedCompanies)"
                >
                  查看明细
                </span>
                <span
                  v-if="item.unsubmittedCompanies.length > 0"
                  class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-normal cursor-pointer bg-[#fff2f0] border border-[#ffccc7] text-[#ff4d4f] hover:bg-[#ffccc7]"
                  @click="
                    handleUrgeSubmit(`${item.monthDisplay}财务报表`, item.unsubmittedCompanies)
                  "
                >
                  发起催交
                </span>
              </div>
            </div>
          </template>
        </div>
      </template>
      <div v-else class="py-8 text-center text-[#8c8c8c]"> 请滚动左侧年份选择器查看数据 </div>
    </div>

    <!-- 右侧：展开箭头-->
    <div
      v-if="totalCardCount > 5"
      class="w-10 h-12 flex-shrink-0 self-start mt-5 flex items-center justify-center rounded-md bg-[#fafafa] border border-[#e8e8e8] cursor-pointer hover:bg-[#f0f0f0] transition-colors"
      @click="expanded = !expanded"
    >
      <DownOutlined v-if="expanded" class="text-lg text-[#8c8c8c]" />
      <RightOutlined v-else class="text-lg text-[#8c8c8c]" />
    </div>
    <CompanyListUrgeModal @register="registerCompanyModal" />
  </div>
</template>

<script lang="ts" setup>
  import { computed, nextTick, ref, watch } from 'vue';
  import { DownOutlined, RightOutlined } from '@ant-design/icons-vue';

  import type { FinancialReportOverviewByYear } from '@/api/asset-management-database/financial-database/model';

  import CompanyListUrgeModal from './CompanyListUrgeModal.vue';
  import { useModal } from '@/components/Modal';

  defineOptions({
    name: 'FinancialReportOverview',
  });

  /** 按年份分组的财务报表概览数据 */
  const props = defineProps<{
    overviewList: FinancialReportOverviewByYear[];
  }>();

  const emit = defineEmits<{
    expandedChange: [value: boolean];
  }>();

  /** 可选年份列表 */
  const yearList = [2024, 2025, 2026];
  /** 当前选中的年份 */
  const selectedYear = ref<number>(yearList[0]);
  /** 月度报表卡片是否展开（>5 张时显示展开按钮） */
  const expanded = ref(false);
  /** 年份滚轮内容层 DOM 引用，用于监听 transitionend */
  const yearScrollContentRef = ref<HTMLElement | null>(null);
  /** 年份滚轮 Y 轴位移，用于滚动动画 */
  const scrollOffset = ref(0);
  /** 年份切换动画进行中，防止重复触发 */
  const isAnimating = ref(false);
  /** 年份选择器每项高度（px），与 h-11 一致 */
  const ITEM_HEIGHT = 44;

  /** 企业列表弹窗（查看明细 / 发起催交） */
  const [registerCompanyModal, { openModal: openCompanyModal }] = useModal();

  /** 获取上一项年份（不循环，首项返回 null） */
  function getPrevYear(y: number): number | null {
    const i = yearList.indexOf(y);
    return i > 0 ? yearList[i - 1] : null;
  }

  /** 获取下一项年份（不循环，末项返回 null） */
  function getNextYear(y: number): number | null {
    const i = yearList.indexOf(y);
    return i < yearList.length - 1 ? yearList[i + 1] : null;
  }

  /** 年份选择器显示的三格：[上一项, 当前, 下一项]，首尾为空 */
  const visibleYearTriple = computed(() => {
    const cur = selectedYear.value;
    return [getPrevYear(cur), cur, getNextYear(cur)];
  });

  /** 当前选中年份对应的概览数据（审计报告、未提供报表、月度报表列表） */
  const currentYearData = computed(() => {
    return props.overviewList.find((o) => o.year === selectedYear.value) ?? null;
  });

  /** 切换年份时自动收起月度报表，展开箭头恢复朝右 */
  watch(selectedYear, () => {
    expanded.value = false;
  });

  /** 展开状态变化时通知父级，用于控制页面滚动条 */
  watch(expanded, (val) => emit('expandedChange', val), { immediate: true });

  /** 年份滚轮事件：上滑选下一年、下滑选上一年，带过渡动画，首尾不循环 */
  function handleYearWheel(e: WheelEvent) {
    if (isAnimating.value) return;
    const isNext = e.deltaY < 0;
    const nextYear = isNext ? getNextYear(selectedYear.value) : getPrevYear(selectedYear.value);
    if (nextYear == null) return;

    isAnimating.value = true;
    const direction = isNext ? -1 : 1;
    const targetOffset = direction * ITEM_HEIGHT;

    scrollOffset.value = 0;
    nextTick().then(() => {
      requestAnimationFrame(() => {
        scrollOffset.value = targetOffset;
      });
    });

    const onTransitionEnd = () => {
      selectedYear.value = nextYear;
      scrollOffset.value = 0;
      isAnimating.value = false;
      yearScrollContentRef.value?.removeEventListener('transitionend', onTransitionEnd);
    };
    yearScrollContentRef.value?.addEventListener('transitionend', onTransitionEnd);
  }

  /** 当前年份报表卡片总数（审计+未提供+月度报表），>5 时显示展开按钮 */
  const totalCardCount = computed(() => {
    return currentYearData.value ? 2 + (currentYearData.value.reportList?.length ?? 0) : 0;
  });

  /** 可见的月度报表列表：折叠时最多 3 个，展开时全部 */
  const visibleReportList = computed(() => {
    const list = currentYearData.value?.reportList ?? [];
    if (expanded.value) return list;
    return list.slice(0, 3);
  });

  /** 打开「查看明细」弹窗，展示已提供报表的企业列表 */
  function handleViewDetail(list: { id: string; enterpriseName: string }[]) {
    openCompanyModal(true, { mode: 'detail', title: '已提供报表企业', list });
  }

  /** 打开「发起催交」弹窗，对未提供报表的企业发起催交 */
  function handleUrgeSubmit(title: string, list: { id: string; enterpriseName: string }[]) {
    openCompanyModal(true, { mode: 'urgeSubmit', title, list });
  }
</script>
