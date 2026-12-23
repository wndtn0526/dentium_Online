import { useSyncExternalStore } from 'react';
import type { Lang } from '../data';

/**
 * 사이트 관리 — Figma 3465:8227 (배너 3509:48286 · BEST 3562:34348 · 나머지는 와이어프레임)
 * 목업이라 새로고침하면 처음 데이터로 돌아갑니다.
 */
export type SiteTab = 'banner' | 'best' | 'picks' | 'manuals' | 'lines' | 'new' | 'promos' | 'notices';
export const SITE_TABS: readonly { id: SiteTab; label: string }[] = [
  { id: 'banner', label: '배너' },
  { id: 'best', label: 'BEST' },
  { id: 'picks', label: '추천 제품' },
  { id: 'manuals', label: '사용설명서' },
  { id: 'lines', label: '주력 라인' },
  { id: 'new', label: '신제품' },
  { id: 'promos', label: '기획전' },
  { id: 'notices', label: '안내 문구' },
];
export const isSiteTab = (v: string | undefined): v is SiteTab => SITE_TABS.some((t) => t.id === v);

export type Texts = Record<Lang, string>;
export const texts = (ja = '', en = '', ko = ''): Texts => ({ ja, en, ko });

/* ---------- 배너 ---------- */
export type Banner = { id: string; name: string; images: Partial<Record<Lang, string>>; link: string; from: string; to: string; visible: boolean };
export const linkOptions = [
  { value: 'line-bright', label: '주력 라인 · bright Implant' },
  { value: 'promo-cosmetic', label: '기획전 · Bright Cosmetic Festa' },
  { value: 'product-elite', label: '제품 상세 · iOS Elite' },
  { value: 'new', label: '신제품' },
  { value: 'promos', label: '기획전 목록' },
  { value: 'notice', label: '공지사항' },
] as const;
const bannerImg = (n: number) => `assets/bo/banners/banner-${n}.jpg`;

/* ---------- BEST ---------- */
export type BestBasis = 'both' | 'inquiries' | 'views';
export type BestPeriod = '7' | '30' | '90';
export type BestUpdate = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export const basisOptions = [
  { value: 'both', label: '문의 수 + 조회 수' },
  { value: 'inquiries', label: '문의 수' },
  { value: 'views', label: '조회 수' },
] as const;
export const periodOptions = [
  { value: '7', label: '최근 7일' },
  { value: '30', label: '최근 30일' },
  { value: '90', label: '최근 90일' },
] as const;
export const updateOptions = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((v, i) => ({ value: v, label: `매주 ${'월화수목금토일'[i]}요일` }));
export type BestSettings = { basis: BestBasis; period: BestPeriod; update: BestUpdate; lastUpdated: string };
/** 최근 30일 [문의 수, 조회 수] — 7일 · 90일은 비율로 만듭니다 */
export const stats30: Record<string, [number, number]> = {
  'osteon-xeno': [99, 738],
  'bright-implant': [89, 642],
  'osteon-xeno-collagen': [79, 620],
  'osteon-3-collagen': [60, 597],
  'membrane-hard': [52, 512],
  'graft-x1d': [41, 455],
  'membrane-soft': [33, 402],
  'osteon-3': [4, 402],
  'graft-x2d': [1, 214],
  'hydrogel-sheet': [18, 231],
  'oral-pack': [12, 214],
  monalisa: [9, 96],
  'hydrogel-gel': [3, 77],
};
const periodRatio: Record<BestPeriod, number> = { '7': 0.26, '30': 1, '90': 2.7 };
export const statsFor = (id: string, period: BestPeriod): [number, number] => {
  const [q, v] = stats30[id] ?? [0, 0];
  const r = periodRatio[period];
  return [Math.round(q * r), Math.round(v * r)];
};

/* ---------- 주력 라인 ---------- */
export type Spec = { id: string; label: string; value: string };
export type LineType = { id: string; name: string; image: string | null; specs: Spec[] };
export type Line = { id: string; name: Texts; oneLine: Texts; visible: boolean; image: string | null; types: LineType[]; products: string[] };

/* ---------- 신제품 ---------- */
export type NewItem = { id: string; name: Texts; date: string; visible: boolean; image: string | null; features: [Texts, Texts, Texts]; products: string[] };
export type Strip = { visible: boolean; text: Texts; desc: Texts; link: string };

/* ---------- 기획전 ---------- */
export type PromoItem = { productId: string; summary: string; benefit: string; ribbon: string; limitedTime: boolean; limitedQty: boolean };
export type Promo = { id: string; title: Texts; from: string; to: string; desc: Texts; visible: boolean; items: PromoItem[] };

/* ---------- 안내 문구 ---------- */
export type Pair = { title: string; desc: string };
export type Notices = { top: Texts; trust: Record<Lang, Pair[]>; orderTitle: Texts; orderDesc: Texts; steps: Record<Lang, Pair[]> };

export type SiteState = {
  banners: Banner[];
  best: BestSettings;
  excluded: string[];
  /** 순위 고정 — 제품 id → 고정한 순위 */
  pinned: Record<string, number>;
  picks: string[];
  picksVisible: boolean;
  /** 메인 "제품 사용설명서를 바로 확인하세요" — `${제품 id}/${파일 id}` */
  manuals: string[];
  manualsVisible: boolean;
  lines: Line[];
  strip: Strip;
  news: NewItem[];
  recent: string[];
  promos: Promo[];
  notices: Notices;
};

const P = (f: string) => `assets/products/${f}`;
const spec = (id: string, label: string, value: string): Spec => ({ id, label, value });

const initial: SiteState = {
  banners: [
    { id: 'bn-implant', name: 'bright Implant', images: { ja: bannerImg(2) }, link: 'line-bright', from: '', to: '', visible: true },
    { id: 'bn-cosmetic', name: 'bright Cosmetic', images: { ja: bannerImg(1), ko: bannerImg(1) }, link: 'promo-cosmetic', from: '2026-12-01', to: '2026-12-31', visible: true },
    { id: 'bn-elite', name: 'iOS Elite', images: { ja: bannerImg(3) }, link: 'product-elite', from: '2026-12-01', to: '2026-12-31', visible: true },
    { id: 'bn-newyear', name: '신년맞이 감사 이벤트', images: {}, link: 'promos', from: '2027-01-01', to: '2027-02-28', visible: true },
  ],
  best: { basis: 'both', period: '30', update: 'mon', lastUpdated: '2026-12-21' },
  excluded: ['osteon-3', 'graft-x2d'],
  pinned: { 'osteon-xeno': 1 },
  picks: ['bright-implant', 'membrane-soft', 'osteon-xeno', 'monalisa', 'oral-pack', 'membrane-hard', 'graft-x1d', 'osteon-xeno-collagen', 'hydrogel-sheet', 'osteon-3-collagen'],
  picksVisible: true,
  manuals: ['bright-implant/f2', 'bright-implant/f1', 'osteon-xeno/f1', 'membrane-hard/f1', 'graft-x2d/f1'],
  manualsVisible: true,
  lines: [
    {
      id: 'ln-bright',
      name: texts('bright Implant', 'bright Implant', 'bright Implant'),
      oneLine: texts('一本でBone LevelもTissue Levelも', 'One system for Bone Level and Tissue Level', '하나의 시스템으로 Bone Level과 Tissue Level까지'),
      visible: true,
      image: P('im-fixture.png'),
      types: [
        { id: 'tp-bl', name: 'Bone Level', image: P('im-fixture.png'), specs: [spec('s1', '연결 방식', '10° Taper · 3.7 mm Deep'), spec('s2', '직경', 'Ø3.0 – 6.0 (6종)'), spec('s3', '길이', '5 – 15 mm (6종)')] },
        { id: 'tp-tl', name: 'Tissue Level', image: null, specs: [spec('s1', '연결 방식', '8° Taper'), spec('s2', '직경', 'Ø4.0 – 5.0 (3종)'), spec('s3', '길이', '7 – 13 mm (5종)')] },
      ],
      products: ['bright-implant', 'osteon-xeno', 'membrane-hard', 'graft-x1d'],
    },
    {
      id: 'ln-regen',
      name: texts('リジェネレーション', 'Regeneration', '리제너레이션'),
      oneLine: texts('インプラントを支える確かな土台', 'A solid base under every implant', '임플란트를 받쳐 주는 단단한 기반'),
      visible: true,
      image: P('osteon-xeno.png'),
      types: [{ id: 'tp-xeno', name: 'Xenograft', image: P('osteon-xeno.png'), specs: [spec('s1', '입자', 'S (0.2–1.0mm) · L (1.0–2.0mm)'), spec('s2', '용량', '0.25 – 2.0 g (4종)')] }],
      products: ['osteon-xeno', 'osteon-xeno-collagen', 'osteon-3', 'membrane-soft'],
    },
    {
      id: 'ln-hydrogel',
      name: texts('ハイドロゲルドレッシング', 'Hydrogel Dressing', '하이드로겔 드레싱'),
      oneLine: texts('', '', '시술 후 상처를 촉촉하게 지켜 줍니다'),
      visible: false,
      image: null,
      types: [],
      products: ['hydrogel-sheet', 'hydrogel-gel'],
    },
  ],
  strip: {
    visible: true,
    text: texts('新製品のお問い合わせでサンプルを差し上げます', '', '신제품 문의 시 샘플을 드려요'),
    desc: texts('12月31日までのお問い合わせが対象です', '', '12월 31일까지 문의하신 분께 드립니다'),
    link: 'new',
  },
  news: [
    {
      id: 'nw-xeno',
      name: texts('OSTEON™ Xeno Collagen', 'OSTEON™ Xeno Collagen', 'OSTEON™ Xeno Collagen'),
      date: '2026-12-18',
      visible: true,
      image: P('osteon-xeno-collagen.png'),
      features: [texts('コラーゲン配合で塡入しやすい', '', '콜라겐을 더해 채우기 쉬워요'), texts('ブロック形状で形を保つ', '', '블록 모양이 형태를 지켜요'), texts('', '', '100mg · 250mg 두 가지 용량')],
      products: ['osteon-xeno-collagen', 'osteon-xeno', 'membrane-hard', 'membrane-soft'],
    },
    {
      id: 'nw-graft',
      name: texts('Collagen Graft x2D', 'Collagen Graft x2D', 'Collagen Graft x2D'),
      date: '2026-11-20',
      visible: false,
      image: P('collagen-graft-x2d.png'),
      features: [texts(), texts(), texts()],
      products: ['graft-x2d', 'graft-x1d'],
    },
  ],
  recent: ['osteon-xeno-collagen', 'graft-x2d', 'hydrogel-sheet', 'monalisa'],
  promos: [
    {
      id: 'pm-a',
      title: texts('年末感謝フェア', 'Year-end Fair', '연말 감사 기획전'),
      from: '2026-12-19',
      to: '2026-12-31',
      desc: texts('人気の再生材料をまとめてご案内します', '', '인기 재생 재료를 한 번에 안내해 드려요'),
      visible: true,
      items: [
        { productId: 'osteon-xeno', summary: '0.25g – 2.0g · 2 입자', benefit: '5개 문의 시 1개 더', ribbon: '1+1', limitedTime: true, limitedQty: false },
        { productId: 'membrane-hard', summary: '15×20 – 30×40mm', benefit: '샘플 증정', ribbon: '샘플', limitedTime: true, limitedQty: true },
        { productId: 'graft-x1d', summary: '6×6×12mm 외', benefit: '배송비 무료', ribbon: '', limitedTime: false, limitedQty: false },
      ],
    },
    { id: 'pm-b', title: texts('新年スタートダッシュ', '', '신년 스타트 기획전'), from: '2027-01-02', to: '2027-01-31', desc: texts(), visible: true, items: [] },
    { id: 'pm-c', title: texts('インプラント相談会', '', '임플란트 상담 기획전'), from: '2027-02-01', to: '2027-02-28', desc: texts(), visible: false, items: [] },
    { id: 'pm-d', title: texts('秋のメンブレンフェア', '', '가을 멤브레인 기획전'), from: '2026-10-01', to: '2026-10-31', desc: texts(), visible: false, items: [] },
  ],
  notices: {
    top: texts('歯科医師専用サイトです · 価格とご注文はメールでご案内します', 'For dentists only · Prices and orders are handled by email', '치과의사 전용 사이트입니다 · 가격과 주문은 메일로 안내드립니다'),
    trust: {
      ja: [
        { title: 'デンティウム正規品', desc: 'デンティウムが製造した正規品のみ取り扱います' },
        { title: '個人輸入手続き代行', desc: 'Office Kunfooが輸入手続きを代行します' },
        { title: '日本配送', desc: 'ご注文確定後[N]日以内に発送' },
        { title: 'メール相談', desc: '24時間受付 · 営業日[N]時間以内に返信' },
      ],
      en: [
        { title: '', desc: '' },
        { title: '', desc: '' },
        { title: '', desc: '' },
        { title: '', desc: '' },
      ],
      ko: [
        { title: '덴티움 정품', desc: '덴티움에서 제조한 정품만 취급합니다' },
        { title: '개인 수입 절차 대행', desc: 'Office Kunfoo가 수입 절차를 대행합니다' },
        { title: '일본 배송', desc: '주문 확정 후 [N]일 내 발송' },
        { title: '메일 상담', desc: '24시간 접수 · 영업일 [N]시간 내 메일 회신' },
      ],
    },
    orderTitle: texts('ご注文の流れ', '', '주문은 이렇게 진행됩니다'),
    orderDesc: texts('サイトには価格を表示していません。メールでお問い合わせいただくとお見積もりをお送りします。', '', '사이트에는 가격이 표시되지 않습니다. 메일로 문의하시면 견적을 보내드립니다.'),
    steps: {
      ja: [
        { title: 'メールでお問い合わせ', desc: '製品名・品番・数量をお送りください' },
        { title: 'お見積もり', desc: '担当者が価格と配送日程をご案内します' },
        { title: 'ご注文確定', desc: 'お見積もり確認後、お支払い方法をご案内します' },
        { title: '日本へ配送', desc: '通関書類と一緒に発送します' },
      ],
      en: [
        { title: '', desc: '' },
        { title: '', desc: '' },
        { title: '', desc: '' },
        { title: '', desc: '' },
      ],
      ko: [
        { title: '메일 문의', desc: '제품명·품번·수량을 적어 보내주세요' },
        { title: '견적 회신', desc: '담당자가 가격과 배송 일정을 안내합니다' },
        { title: '주문 확정', desc: '견적 확인 후 결제 방법을 안내드립니다' },
        { title: '일본 배송', desc: '통관 서류와 함께 발송합니다' },
      ],
    },
  },
};

let state = initial;
const listeners = new Set<() => void>();
export function setSite(next: Partial<SiteState> | ((s: SiteState) => Partial<SiteState>)) {
  state = { ...state, ...(typeof next === 'function' ? next(state) : next) };
  listeners.forEach((l) => l());
}
export function useSite<T>(pick: (s: SiteState) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pick(state),
  );
}

/** 'YYYY-MM-DD' → 'YYYY. MM. DD' */
export const dot = (d: string) => d.replace(/-/g, '. ');
export const periodText = (from: string, to: string) => (from || to ? `${from ? dot(from) : '처음'} ~ ${to ? dot(to) : '계속'}` : '기간 제한 없음');
/** 노출 상태 — 꺼짐 · 예약(시작 전) · 종료 · 노출 중 */
export function liveState(visible: boolean, from: string, to: string, today: string): 'off' | 'scheduled' | 'ended' | 'live' {
  if (!visible) return 'off';
  if (from && today < from) return 'scheduled';
  if (to && today > to) return 'ended';
  return 'live';
}
