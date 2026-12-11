/** 헤더(검색·알림) 데이터 — Figma 상태 프레임의 문구를 그대로 사용합니다. */

export const searchPromotions = [
  { id: 'timesale', label: '타임세일', tone: 'yellow', text: '오늘만 74% SALE' },
  { id: 'hygiene', label: '위생용품 연말특가', tone: 'teal', text: '글러브, 마스크 최대 17% 할인' },
  { id: 'thanks', label: '연말 감사제', tone: 'yellow', text: '코스메틱 최대 68%할인' },
] as const;

/** 자동완성 샘플 — Figma 입력 상태 프레임("인상재" 입력)의 추천어입니다. 실제로는 검색 API 결과로 교체합니다. */
export const searchKeywords = [
  '인상재',
  '퍼티 인상재',
  '보더몰딩 인상재',
  '덴처 인상재',
  '실리콘 인상재',
  'Tissue Level Fixture',
  'Bone Level Fixture',
  'Digital Abutment',
  'Collagen Graft',
  'Collagen Membrane',
  'Osteon Xeno',
  'Bright Bond Universal',
];

export type Alarm = { id: string; kind: '이벤트' | '공지사항'; title: string; date: string };

export const alarms: Alarm[] = [
  { id: 'a1', kind: '이벤트', title: 'Ios Eilte', date: '2026. 11. 30' },
  { id: 'a2', kind: '이벤트', title: '위생용품 기획전 안내', date: '2026. 11. 30' },
  { id: 'a3', kind: '공지사항', title: '덴티움몰 약관변경 내용 고지 안내사항', date: '2026. 11. 30' },
  { id: 'a4', kind: '이벤트', title: 'Bright Cosmetic 기획전 안내', date: '2026. 11. 30' },
  { id: 'a5', kind: '이벤트', title: '진료 필수품 연말행사 기획전 안내', date: '2026. 11. 30' },
  { id: 'a6', kind: '이벤트', title: 'Bright Motor Driver', date: '2026. 11. 05' },
];
