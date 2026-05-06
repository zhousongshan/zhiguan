/**
 * 三会事项：前端筛选/展示模型 ↔ OpenAPI `EnterpriseMeetingVO` / `EnterpriseMeetingItemVO`
 */
import type {
  EnterpriseMeetingItemVO,
  EnterpriseMeetingVO,
  MeetingDetail,
  MeetingItem,
  ReviewItem,
} from '../model';

const MEETING_TYPE_TO_EM_TYPE: Record<string, string> = {
  board: '董事会',
  supervisory: '监事会',
  shareholders: '股东会',
};

const EM_TYPE_TO_MEETING_TYPE: Record<string, 'board' | 'supervisory' | 'shareholders'> = {
  董事会: 'board',
  监事会: 'supervisory',
  股东会: 'shareholders',
};

/** 与 `getMeetingListApi` 入参一致（页面筛选项；年份可与 OptionItemVO 一致为 string） */
export interface MeetingListFrontendParams {
  enterpriseId: string;
  meetingType?: string;
  year?: number | string;
  keyword?: string;
}

/**
 * 前端列表筛选项 → GET /asset/enterprise-meeting/getList 查询参数
 */
export function adaptMeetingListToEnterpriseMeetingQuery(
  params: MeetingListFrontendParams,
): Record<string, string | number> {
  const q: Record<string, string | number> = {
    enterpriseId: Number(params.enterpriseId),
    current: 1,
    size: 500,
  };
  if (params.meetingType) {
    const emType = MEETING_TYPE_TO_EM_TYPE[params.meetingType];
    if (emType) {
      q.emType = emType;
    }
  }
  if (params.year != null && !Number.isNaN(Number(params.year))) {
    const y = Number(params.year);
    q.emDateStart = `${y}-01-01T00:00:00`;
    q.emDateEnd = `${y}-12-31T23:59:59`;
  }
  const kw = params.keyword?.trim();
  if (kw) {
    q.emSubject = kw;
  }
  return q;
}

function formatEmDateToYmd(iso: string | undefined): string {
  if (!iso) {
    return '';
  }
  return iso.slice(0, 10);
}

function mapEmTypeToMeetingType(emType: string | undefined): 'board' | 'supervisory' | 'shareholders' {
  if (!emType) {
    return 'board';
  }
  return EM_TYPE_TO_MEETING_TYPE[emType] ?? 'board';
}

/**
 * 主表 VO → 左侧列表 `MeetingItem`（列表接口不含子表，topics 用主表材料字段兜底）
 */
export function adaptEnterpriseMeetingVoToMeetingItem(vo: EnterpriseMeetingVO): MeetingItem {
  const topics: string[] = [];
  const material = vo.emMeetMaterial?.trim();
  if (material) {
    topics.push(material);
  }
  return {
    id: String(vo.id ?? ''),
    name: vo.emSubject ?? '',
    meetingDate: formatEmDateToYmd(vo.emDate),
    meetingType: mapEmTypeToMeetingType(vo.emType),
    topics,
  };
}

function splitAttendees(emPerson: string | undefined): string[] {
  if (!emPerson?.trim()) {
    return [];
  }
  return emPerson
    .split(/[,，;；、\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function mapReviewStatus(emResult: string | undefined, emResolution: string | undefined): 'passed' | 'rejected' {
  const t = `${emResult ?? ''}${emResolution ?? ''}`;
  if (/未通过|不通过|否决|未获通过/.test(t)) {
    return 'rejected';
  }
  return 'passed';
}

function parseVoteCounts(emResult: string | undefined): { agreeCount: number; rejectCount: number } {
  if (!emResult?.trim()) {
    return { agreeCount: 0, rejectCount: 0 };
  }
  const agree =
    emResult.match(/(\d+)\s*人?\s*同意/)?.[1] ?? emResult.match(/同意[：:]\s*(\d+)/)?.[1];
  const reject =
    emResult.match(/(\d+)\s*人?\s*反对/)?.[1] ?? emResult.match(/反对[：:]\s*(\d+)/)?.[1];
  return {
    agreeCount: agree ? Number(agree) : 0,
    rejectCount: reject ? Number(reject) : 0,
  };
}

/**
 * 子表 VO → `ReviewItem`
 */
export function adaptEnterpriseMeetingItemVoToReviewItem(
  vo: EnterpriseMeetingItemVO,
  index: number,
): ReviewItem {
  const { agreeCount, rejectCount } = parseVoteCounts(vo.emResult);
  return {
    id: String(vo.id ?? ''),
    index,
    name: vo.emItemName ?? '',
    status: mapReviewStatus(vo.emResult, vo.emResolution),
    submitter: vo.emSubmitter ?? '',
    content: vo.emItemDetail ?? '',
    agreeCount,
    rejectCount,
  };
}

function isVoDisabled(disabled: string | undefined): boolean {
  return disabled === '1' || String(disabled) === '1';
}

/**
 * 主表一条 + 子表列表 → `MeetingDetail`（详情由两次 getList 组合）
 */
export function adaptMeetingDetailFromEnterpriseVos(
  main: EnterpriseMeetingVO | undefined,
  items: EnterpriseMeetingItemVO[],
  meetingIdFallback: string,
): MeetingDetail {
  const id =
    main?.id != null && !Number.isNaN(Number(main.id)) ? String(main.id) : meetingIdFallback;
  const activeItems = items.filter((it) => !isVoDisabled(it.disabled));
  const sorted = [...activeItems].sort((a, b) => Number(a.id ?? 0) - Number(b.id ?? 0));
  return {
    id,
    name: main?.emSubject ?? '',
    meetingDate: formatEmDateToYmd(main?.emDate),
    meetingType: mapEmTypeToMeetingType(main?.emType),
    attendees: splitAttendees(main?.emPerson),
    reviewItems: sorted.map((vo, i) => adaptEnterpriseMeetingItemVoToReviewItem(vo, i + 1)),
  };
}
