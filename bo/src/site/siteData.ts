import { useSyncExternalStore } from 'react';
import type { Lang } from '../data';
import { initialLines, type Line } from './linesData';
import { initialNews, initialNotices, initialPromos, initialStrip, type NewItem, type Notices, type Promo, type Strip } from './tabsData';

/**
 * 사이트 관리 — Figma 3465:8227 (배너 3509:48286 · BEST 3562:34348 · 추천 제품 3601:51111 · 사용설명서 3636:68705 · 주력 라인 3639:96498
 *  · 신제품 3819:28571 · 기획전 40000075:23758 · 안내 문구 40000075:38790)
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
/** 화면 제목 줄의 '사이트에 표시'로 구역 전체를 켜고 끄는 탭 */
export type SiteSection = Exclude<SiteTab, 'banner' | 'best'>;
export const isSiteTab = (v: string | undefined): v is SiteTab => SITE_TABS.some((t) => t.id === v);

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

export type SiteState = {
  banners: Banner[];
  best: BestSettings;
  excluded: string[];
  /** 순위 고정 — 제품 id → 고정한 순위 */
  pinned: Record<string, number>;
  /** 구역 전체를 사이트에 표시 */
  shown: Record<SiteSection, boolean>;
  picks: string[];
  /** 메인 "제품 사용설명서를 바로 확인하세요" — `${제품 id}/${파일 id}` */
  manuals: string[];
  lines: Line[];
  /** 신제품 페이지 — 띠 배너 · 이번 달 신제품 · 최근 공급 시작 제품(페이지에 하나뿐인 구역이라 신제품들이 함께 씁니다) */
  strip: Strip;
  news: NewItem[];
  recent: string[];
  promos: Promo[];
  notices: Notices;
};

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
  shown: { picks: true, manuals: true, lines: true, new: true, promos: true, notices: true },
  picks: ['bright-implant', 'membrane-soft', 'osteon-xeno', 'monalisa', 'oral-pack', 'membrane-hard', 'graft-x1d', 'osteon-xeno-collagen', 'hydrogel-sheet', 'osteon-3-collagen'],
  manuals: ['bright-implant/f2', 'bright-implant/f1', 'osteon-xeno/f1', 'membrane-hard/f1', 'graft-x2d/f1'],
  lines: initialLines(),
  strip: initialStrip,
  news: initialNews(),
  recent: ['bright-implant', 'osteon-xeno', 'membrane-hard', 'graft-x1d'],
  promos: initialPromos(),
  notices: initialNotices,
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
