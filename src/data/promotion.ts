import { popularProducts, type Product } from './products';
import { events, isEnded, today, type EventItem } from './events';

/**
 * 프로모션 상세 — Figma "[FO] 이벤트 전체보기 › 프로모션 상세" (3248:14303)
 * 시안은 "내 임상에 딱 맞는 솔루션, bright Implant" 하나뿐이라 이벤트 카드 · 히어로 배너는 모두 이 상세로 보냅니다(목업).
 * 상품 6개 · 이름 · 가격은 Figma 그대로(메인 인기 제품 1~6위와 같은 상품), 탭은 상품 묶음입니다.
 */
export type PromotionProduct = Product & { group: string };
export type PromotionDetail = {
  event: EventItem;
  summary: string;
  products: PromotionProduct[];
};

const groups = ['Fixture', 'Fixture', 'Digital Abutment', 'Digital Abutment', 'Ti-Base', 'Ti-Base'];

export const promotionDetail: PromotionDetail = {
  event: events.find((e) => e.id === 'ev-bright')!,
  summary: '어느 쪽을 선택해도 원장님의 임상에 맞는 bright Implant를\n이벤트 혜택으로 만나보세요.',
  products: popularProducts.slice(0, 6).map((p, i) => ({ ...p, id: `promo-${p.id}`, group: groups[i] })),
};

/** 탭 — 전체 + 상품 묶음(처음 나온 순서), 각 개수 */
export function promotionTabs(products: PromotionProduct[]) {
  const names = [...new Set(products.map((p) => p.group))];
  return [{ id: 'all', label: '전체', count: products.length }, ...names.map((g) => ({ id: g, label: g, count: products.filter((p) => p.group === g).length }))];
}

/** 진행 상태 · 남은 날(D-n, 종료일 당일은 D-Day) */
export function promotionStatus(e: EventItem, now = today()) {
  if (isEnded(e, now)) return { ended: true, dday: null as string | null };
  const ms = new Date(`${e.end}T00:00:00`).getTime() - new Date(`${now}T00:00:00`).getTime();
  const days = Math.round(ms / 86_400_000);
  return { ended: false, dday: days === 0 ? 'D-Day' : `D-${days}` };
}
