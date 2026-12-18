/**
 * 이벤트 전체보기 (Figma 2946:40453) — 카드(425×213 · Core/Neutral · radius 8)만 정의되어 있어
 * 메인 히어로 · 배너 그리드의 기획전 이미지를 샘플 이벤트로 씁니다. 기간 · 상태는 샘플 값입니다.
 *  - image 비율이 카드(2:1)와 다르면 contain + 이미지 가장자리 색(bg)으로 남는 영역을 채웁니다.
 */
export type EventItem = {
  id: string;
  title: string;
  image: string;
  /** 카드와 비율이 다를 때 남는 영역 색 — 이미지 가장자리에서 뽑은 색 */
  bg?: string;
  fit?: 'cover' | 'contain';
  start: string; // YYYY-MM-DD
  end: string;
};

export const events: EventItem[] = [
  { id: 'ev-time-sale', title: '타임 세일 — 거즈 (사과) (2 x 2 inch) 특가', image: 'assets/banners/time-sale.jpg', bg: '#040023', fit: 'contain', start: '2026-12-15', end: '2026-12-21' },
  { id: 'ev-cosmetic', title: 'Bright Cosmetic Festa 연말 혜택', image: 'assets/hero/banner-1.png', start: '2026-12-01', end: '2026-12-31' },
  { id: 'ev-card', title: '덴티움몰 고객 특별 혜택 카드 무이자', image: 'assets/banners/card-installment.jpg', bg: '#73d2fe', fit: 'contain', start: '2026-12-01', end: '2026-12-31' },
  { id: 'ev-aoralscan', title: 'Aoralscan Elite Wireless 최대 15% 할인', image: 'assets/hero/banner-3.png', start: '2026-12-01', end: '2027-01-31' },
  { id: 'ev-external', title: '브라이트몰이 더 다양해집니다 — 외부 상품 판매 START', image: 'assets/hero/banner-4.png', start: '2026-11-15', end: '2027-02-28' },
  { id: 'ev-bright', title: '내 임상에 딱 맞는 솔루션, bright Implant', image: 'assets/hero/banner-2.png', start: '2026-12-01', end: '2026-12-31' }, // 기간: Figma 프로모션 상세 3248:14303
  { id: 'ev-car', title: '치과의사 전용 차량 리스', image: 'assets/banners/car-lease.jpg', bg: '#000c3d', fit: 'contain', start: '2026-11-01', end: '2027-03-31' },
  { id: 'ev-seminar', title: 'All in One 세미나 (2026. 12. 12)', image: 'assets/banners/all-in-one-seminar.jpg', bg: '#0b1903', fit: 'contain', start: '2026-10-01', end: '2026-12-12' },
  { id: 'ev-travel', title: '덴티움몰 고객 전용 여행 특가', image: 'assets/banners/travel-deal.jpg', bg: '#f9ffc1', fit: 'contain', start: '2026-09-01', end: '2026-10-31' },
];

export type EventStatus = 'all' | 'ongoing' | 'ended';
export const statusOptions: { id: EventStatus; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'ongoing', label: '진행 중' },
  { id: 'ended', label: '종료' },
];

export type EventSort = 'latest' | 'closing';
export const eventSortOptions: { id: EventSort; label: string }[] = [
  { id: 'latest', label: '최신순' },
  { id: 'closing', label: '마감 임박순' },
];

/** 오늘(YYYY-MM-DD, 현지 시간) */
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const isEnded = (e: EventItem, now = today()) => e.end < now;

/** 기간 표시 — 2026. 12. 01 ~ 2026. 12. 31 */
export const formatDate = (d: string) => d.replaceAll('-', '. ');
export const formatPeriod = (e: EventItem) => `${formatDate(e.start)} ~ ${formatDate(e.end)}`;

/** 상태 · 기간(겹치는 이벤트) · 검색어 · 정렬 */
export function filterEvents({ status, from, to, q, sort }: { status: EventStatus; from: string; to: string; q: string; sort: EventSort }) {
  const now = today();
  const key = q.replace(/\s+/g, '').toLowerCase();
  const list = events.filter((e) => {
    if (status === 'ongoing' && (isEnded(e, now) || e.start > now)) return false;
    if (status === 'ended' && !isEnded(e, now)) return false;
    if (from && e.end < from) return false;
    if (to && e.start > to) return false;
    if (key && !e.title.replace(/\s+/g, '').toLowerCase().includes(key)) return false;
    return true;
  });
  if (sort === 'latest') return [...list].sort((a, b) => b.start.localeCompare(a.start));
  // 마감 임박순: 진행 중인 이벤트를 마감이 가까운 순서로, 종료된 이벤트는 뒤로
  return [...list].sort((a, b) => Number(isEnded(a, now)) - Number(isEnded(b, now)) || (isEnded(a, now) ? b.end.localeCompare(a.end) : a.end.localeCompare(b.end)));
}
