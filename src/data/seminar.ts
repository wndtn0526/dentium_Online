/**
 * 세미나 상세 · 신청 · 완료 — Figma "[FO] 세미나 상세 · 신청" (3254:14474)
 * 시안은 Sinus X GBR 하나뿐이라, 세미나 링크는 모두 이 세미나로 보냅니다(목업).
 */
export type SeminarDetail = {
  id: string;
  title: string;
  category: string;
  summary: string;
  poster: string;
  speakers: string;
  date: string;
  venue: string;
  room: string;
  address: string;
  capacity: number;
  remaining: number;
  fee: number;
  refund: string;
  refundShort: string;
  curriculum: { time: string; content: string; speaker: string }[];
  speakerList: { name: string; org: string }[];
};

export const seminarDetail: SeminarDetail = {
  id: 'sinus-gbr',
  title: 'Sinus X GBR',
  category: '덴티움 세미나(본사)',
  summary: 'Collagen Graft를 활용한 Sinus 처치부터 predictable GBR까지, 임상 적용 중심의 Hands-on 세미나',
  poster: 'assets/seminar/sinus-gbr.png',
  speakers: '임현창 교수, 한호철 원장',
  date: '2026. 12. 19 (토) 16:00 ~ 20:00',
  venue: '광교 덴티움지식산업센터 16층',
  room: '광교 덴티움지식산업센터 16층 세미나실',
  address: '경기 수원시 영통구 창룡대로256번길 76',
  capacity: 50,
  remaining: 12,
  fee: 150000,
  refund: '세미나일 기준 영업일 7일 전까지 마이페이지에서 취소할 수 있으며, 결제한 수단으로 전액 환불됩니다. 이후 취소는 덴티움몰 고객센터로 문의해 주세요.',
  refundShort: '세미나일 기준 영업일 7일 전까지 마이페이지에서 취소할 수 있어요.',
  curriculum: [
    { time: '16:00 ~ 17:30', content: 'Collagen을 활용한 Sinus 처치', speaker: '임현창 교수' },
    { time: '17:30 ~ 17:45', content: '휴식', speaker: '-' },
    { time: '17:45 ~ 20:00', content: 'Predictable GBR Hands-on', speaker: '한호철 원장' },
  ],
  speakerList: [
    { name: '임현창 교수', org: '경희대학교 치과병원' },
    { name: '한호철 원장', org: '올바로치과' },
  ],
};

/** 취소·환불 규정 박스(신청 · 완료) 문구 — Figma 그대로 "고객센터" */
export const refundBox = '세미나일 기준 영업일 7일 전까지 마이페이지에서 취소할 수 있으며, 결제한 수단으로 전액 환불됩니다. 이후 취소는 고객센터로 문의해 주세요.';

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

/**
 * 상세 페이지 신청 버튼 상태 — Figma 세미나 신청 버튼 5종
 *  open: "세미나 신청"(Primary LG) / closed: "모집 마감" · full: "정원 마감" · applied: "신청 완료"(Disabled)
 */
export type ApplyState = 'open' | 'closed' | 'full' | 'applied';
export const applyStateLabel: Record<ApplyState, string> = {
  open: '세미나 신청',
  closed: '모집 마감',
  full: '정원 마감',
  applied: '신청 완료',
};

/** 신청서 선택 항목 — Figma는 자리표시("옵션을 선택하세요", "라벨")만 있어 항목은 샘플입니다. */
export const ageOptions = ['20대', '30대', '40대', '50대', '60대 이상'];
export const jobOptions = ['개원의', '봉직의', '수련의 · 전공의', '기타'];
export const usageOptions = [
  { id: 'use', label: '사용' },
  { id: 'none', label: '미사용' },
] as const;
export const interestOptions = ['임플란트', '골이식재', 'CT', '체어', 'IOS'];
export const channelOptions = ['덴티움몰', '이메일 · 문자 안내', '영업 담당자', '지인 추천', 'SNS', '기타'];

/** 신청자 정보 — "회원 정보로 미리 채웠어요" (샘플 회원) */
export const memberProfile = {
  name: '김덴티',
  nameEn: 'Kim Denti',
  phone: '010-1234-5678',
  email: 'bright@bright-dental.kr',
  clinic: '브라이트치과',
  zip: '06236',
  address: '서울 강남구 테헤란로 123',
  addressDetail: '4층',
};

/** 우편번호 찾기(목업) — 실제 주소 검색 대신 샘플 주소를 채웁니다. */
export const sampleAddress = { zip: '16229', address: '경기 수원시 영통구 창룡대로256번길 76' };

/** 신청 완료 기록 — 새로고침하면 처음 상태(미신청)로 돌아갑니다. */
export type SeminarReceipt = { no: string; appliedAt: string; payment: string; amount: number };
const receipts = new Map<string, SeminarReceipt>();
export const getReceipt = (id: string) => receipts.get(id) ?? null;

const pad = (n: number) => String(n).padStart(2, '0');
export function createReceipt(id: string, now = new Date()): SeminarReceipt {
  const ymd = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const receipt = {
    no: `DENSM-${ymd}-00001`,
    appliedAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
    payment: '카드 결제',
    amount: seminarDetail.fee,
  };
  receipts.set(id, receipt);
  return receipt;
}

/** 완료 페이지를 바로 열었을 때(신청 기록 없음) 보여 줄 Figma 샘플 */
export const sampleReceipt: SeminarReceipt = { no: 'DENSM-20261217-00001', appliedAt: '2026-12-17 14:32', payment: '카드 결제', amount: 150000 };
