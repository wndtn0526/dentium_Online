import { uid } from '../data';
import { l10n, type L10n } from './linesData';

/**
 * 신제품(3819:28571) · 기획전(40000075:23758) · 안내 문구(40000075:38790)
 * 주력 라인과 같이 글자는 언어마다 따로, 이미지 · 날짜 · 제품은 언어와 상관없이 하나입니다.
 */

/* ---------- 신제품 ---------- */
/** 신제품 페이지 맨 위 띠 배너 — 언어 고르기가 Figma에 없어 문구를 한 벌만 둡니다 */
export type Strip = { visible: boolean; benefit: string; line: string; link: string };
export type NewItem = {
  id: string;
  /** 사진 · 제품명 · 품번은 연결한 제품에서 가져옵니다 */
  productId: string;
  name: L10n;
  oneLine: L10n;
  visual: string | null;
  /** 일본 공급 시작일 — 없으면 '' */
  from: string;
  /** 핵심 특징 3줄 */
  points: L10n[];
  visible: boolean;
};
export const blankNewItem = (productId: string): NewItem => ({
  id: uid('new'), productId, name: l10n(), oneLine: l10n(), visual: null, from: '', points: [l10n(), l10n(), l10n()], visible: false,
});

export const initialStrip: Strip = { visible: true, benefit: '문의하고 신제품을 먼저 써보세요!', line: '첫 문의 고객 대상 소량 구성 샘플 제공', link: '' };
export const initialNews = (): NewItem[] => [
  {
    id: 'nw-bright', productId: 'bright-implant', name: l10n('bright Implant'), oneLine: l10n('Bone Level과 Tissue Level, 증례에 맞춰 선택하세요.'),
    visual: 'assets/products/im-fixture.png', from: '2026-12-18', points: [l10n('하나로 통일한 보철 연결 구조'), l10n('3.7 mm 깊은 체결로 견고한 보철'), l10n('셀프 태핑으로 편한 식립')], visible: true,
  },
  {
    id: 'nw-xeno', productId: 'osteon-xeno-collagen', name: l10n('OSTEON™ Xeno Collagen'), oneLine: l10n('콜라겐을 더해 결손부에 맞춰 다듬기 쉬운 이종골입니다.'),
    visual: null, from: '2026-12-18', points: [l10n('쉽게 다듬는 블록 형태'), l10n(), l10n()], visible: true,
  },
  {
    id: 'nw-gel', productId: 'hydrogel-sheet', name: l10n('Bright Hydrogel Dressing'), oneLine: l10n('시술 부위를 촉촉하게 덮는 드레싱입니다.'),
    visual: null, from: '2027-01-15', points: [l10n(), l10n(), l10n()], visible: false,
  },
];

/* ---------- 기획전 ---------- */
export type PromoItem = { /** 제품 id */ id: string; summary: L10n; benefit: L10n; strip: L10n; from: string; to: string; tag: L10n };
export type Promo = { id: string; title: L10n; from: string; to: string; intro: L10n; calendar: L10n; items: PromoItem[]; visible: boolean };
export const blankPromoItem = (id: string): PromoItem => ({ id, summary: l10n(), benefit: l10n(), strip: l10n(), from: '', to: '', tag: l10n() });
export const blankPromo = (): Promo => ({ id: uid('pr'), title: l10n(), from: '', to: '', intro: l10n(), calendar: l10n(), items: [], visible: false });

export type PromoState = 'live' | 'scheduled' | 'ended';
export const promoStateLabel: Record<PromoState, string> = { live: '진행 중', scheduled: '예정', ended: '종료' };
/** 상태는 기간만 봅니다 — 사이트에 표시하는 스위치와는 따로 */
export const promoState = (p: { from: string; to: string }, today: string): PromoState => (p.from && today < p.from ? 'scheduled' : p.to && today > p.to ? 'ended' : 'live');

const item = (id: string, summary: string, benefit: string, strip: string, tag: string, from: string, to: string): PromoItem => ({
  id, summary: l10n(summary), benefit: l10n(benefit), strip: l10n(strip), from, to, tag: l10n(tag),
});
export const initialPromos = (): Promo[] => [
  {
    id: 'pr-newyear', title: l10n('신년맞이 감사 이벤트'), from: '2026-12-18', to: '2027-01-31', visible: true,
    intro: l10n('올해 첫 문의 고객님께 자주 쓰는 품목추천 및 추가 구성 혜택을 제공합니다.'), calendar: l10n('올해 첫 문의 고객'),
    items: [
      item('bright-implant', 'Ø4.0 · 5개 구성', '5+1 추가 제공', '5+1', '첫 문의 한정', '2026-12-18', '2027-01-17'),
      item('osteon-xeno', '0.5g · 3개 구성', '샘플 1개 제공', '샘플 제공', '첫 문의 한정', '2026-12-18', '2027-01-17'),
      item('membrane-hard', '15 × 20 · 5매', '1매 추가 제공', '1매 추가', '수량 한정', '2026-12-18', '2027-01-31'),
      item('graft-x1d', '10 × 10 · 2개', '배송비 지원', '배송비 지원', '첫 문의 한정', '2026-12-18', '2027-01-31'),
    ],
  },
  {
    id: 'pr-cosmetic', title: l10n('Bright Cosmetic Festa'), from: '2027-02-01', to: '2027-02-28', visible: true, intro: l10n('필러와 드레싱을 함께 문의하면 혜택을 드립니다.'), calendar: l10n('필러 · 드레싱 묶음 혜택'),
    items: [
      item('monalisa', '1.0 ml · 2개', '1개 추가 제공', '2+1', '수량 한정', '2027-02-01', '2027-02-28'),
      item('hydrogel-sheet', '10매 구성', '2매 추가 제공', '2매 추가', '', '2027-02-01', '2027-02-28'),
    ],
  },
  { id: 'pr-gbr', title: l10n('GBR 세트 기획전'), from: '2027-03-01', to: '2027-03-31', visible: false, intro: l10n('뼈이식재와 멤브레인을 한 번에 준비하세요.'), calendar: l10n('뼈이식재 + 멤브레인'), items: [item('osteon-3', '0.25g · 5개', '1개 추가 제공', '5+1', '', '2027-03-01', '2027-03-31')] },
  { id: 'pr-autumn', title: l10n('가을 학회 기념전'), from: '2026-10-01', to: '2026-10-31', visible: true, intro: l10n('학회에서 소개한 제품을 모았습니다.'), calendar: l10n('학회 소개 제품'), items: [item('osteon-xeno-collagen', '100 mg', '샘플 제공', '샘플', '', '2026-10-01', '2026-10-31')] },
];

/* ---------- 안내 문구 ---------- */
export type Notices = { /** 모든 페이지 맨 위 띠 */ strip: L10n; title: L10n; desc: L10n; /** 주문 안내 4단계 */ steps: { title: L10n; desc: L10n }[] };
export const initialNotices: Notices = {
  strip: l10n('치과의사 전용 사이트입니다. 가격과 주문은 메일로 안내드립니다.'),
  title: l10n('주문은 이렇게 진행됩니다.'),
  desc: l10n('사이트에는 가격이 표시되지 않습니다. 메일로 문의하시면 견적을 보내드립니다.'),
  steps: [
    { title: l10n('메일 문의'), desc: l10n('제품명 품번 수량을 적어 보내주세요') },
    { title: l10n('견적 회신'), desc: l10n('담당자가 가격과 배송 일정을 안내합니다') },
    { title: l10n('주문 확정'), desc: l10n('견적 확인 후 결제 방법을 안내드립니다') },
    { title: l10n('일본 배송'), desc: l10n('통관 서류와 함께 발송합니다') },
  ],
};
