import { demoProductHref } from '../router';

/**
 * 상품 상세 — Figma 상품 상세(2946:33704) 기준 데이터
 *
 * [Figma 그대로] 상품명 · 브랜드 토큰 · 이미지 · 판매단위 · 배송비 · 규격(Diameter · Length) · 할인율 10%
 *               · 2026년 월별 구매 수 · 최근 구매일
 *               · 품목코드 NTI382007B · 보험코드 L7502414 (이전 Figma 2800:6687의 Ø 3.6 / 08mm 값)
 *               처음에는 아무 규격도 고르지 않은 상태로 열립니다.
 * [정리]  Figma는 정가와 판매가가 모두 138,000원인 자리표시 값이라, 정가 138,000원에 10%를 적용해
 *         판매가 124,200원으로 계산합니다. 수량을 바꾸면 합계가 함께 바뀝니다.
 * [샘플]  Ø 3.6 / 08mm 외 규격의 품목코드 · 보험코드, 2025년 구매 이력은 화면 확인용 샘플입니다.
 */

export type ProductImage = { src: string; alt: string };

export type SubstituteItem = { brand: string; name: string; price: string; image: string; href: string };

export type ProductDetail = {
  slug: string;
  name: string;
  brand: string;
  /** 카테고리(4Depth) — 브레드크럼은 이 경로로 만듭니다. */
  categoryId: string;
  images: ProductImage[];
  /** 정가(원) */
  listPrice: number;
  /** 할인율(%) */
  discountRate: number;
  /** 가격 옆 프로모션 토큰 */
  promotion: string;
  /** 고정 정보 — 보험코드는 규격을 고른 뒤 ProductInfo가 덧붙입니다. */
  info: { label: string; value: string }[];
  options: {
    diameters: string[];
    lengths: string[];
  };
  purchaseHistory: PurchaseHistory;
  /** 쿠폰받기 Popover의 쿠폰 (Figma 2785:7553) */
  coupons: Coupon[];
  /**
   * 품절일 때 보여 줄 대체상품 — Figma 메모 "대체상품 노출 로직"(3288:65855)
   *  이전에 구매한 비슷한 제품이 있으면 그 제품(purchased), 없으면 같은 카테고리의 관련 제품(related)
   */
  substitute: { purchased: SubstituteItem | null; related: SubstituteItem[] };
};

export type Coupon = {
  id: string;
  /** 할인율(%) — 판매가 합계에 적용 */
  rate: number;
  name: string;
  /** 최소 구매 금액(판매가 합계, 원) */
  minAmount?: number;
  until: string;
};

export type PurchaseHistory = {
  /** 이력을 볼 수 있는 마지막 달 */
  latest: { year: number; month: number };
  /** 연도별 1~12월 구매 수 (null = 구매 없음) */
  counts: Record<number, (number | null)[]>;
  lastPurchase: string;
};

const IMG = 'assets/product/superline2-fixture.jpg';

export const superlineFixture: ProductDetail = {
  slug: 'superline-2-fixture',
  name: 'SuperLine Ⅱ Fixture',
  brand: 'SuperLine Ⅱ',
  categoryId: 'sl-0',
  // Figma의 썸네일 5장은 모두 같은 이미지입니다.
  images: Array.from({ length: 5 }, (_, i) => ({ src: IMG, alt: `SuperLine Ⅱ Fixture 이미지 ${i + 1}` })),
  listPrice: 138000,
  discountRate: 10,
  promotion: '임플란트 PKG',
  info: [
    { label: '판매단위', value: '1ea' },
    { label: '배송비', value: '무료배송' },
  ],
  options: {
    diameters: ['3.6', '4.0', '4.5', '5.0', '6.0', '7.0'],
    lengths: ['07', '07B', '08', '10', '12', '14'],
  },
  purchaseHistory: {
    latest: { year: 2026, month: 12 },
    counts: {
      2026: [null, 3, null, 2, 3, 4, 8, null, 5, null, 8, 3],
      // [샘플]
      2025: [2, null, 4, 1, null, 6, 3, 2, null, 5, 7, 3],
    },
    lastPurchase: '2026. 12. 10',
  },
  coupons: [
    { id: 'cp-new', rate: 10, name: '신제품 출시 기념 쿠폰', until: '2026. 12. 31' },
    { id: 'cp-bulk', rate: 5, name: '대량 구매 감사 쿠폰', minAmount: 300000, until: '2026. 12. 31' },
  ],
  // 목업: 모든 상품은 SuperLine Ⅱ Fixture 상세로. 관련 제품(같은 Fixture 카테고리)은 샘플입니다.
  substitute: {
    purchased: { brand: 'IMPLANTIUM Ⅱ', name: 'Fixture', price: '110,000원~', image: 'assets/products/im-fixture.png', href: demoProductHref },
    related: [
      { brand: 'IMPLANTIUM Ⅱ', name: 'Fixture', price: '110,000원~', image: 'assets/products/im-fixture.png', href: demoProductHref },
      { brand: 'Bright Implant', name: 'Tissue Level Fixture', price: '30,800원', image: 'assets/products/tissue-level-fixture.jpg', href: demoProductHref },
      { brand: 'Bright Implant', name: 'Bone Level Fixture', price: '30,800원', image: 'assets/products/bone-level-fixture.jpg', href: demoProductHref },
    ],
  },
};

export const productDetails: Record<string, ProductDetail> = {
  [superlineFixture.slug]: superlineFixture,
};

/** 판매가 = 정가 × (1 − 할인율), 원 단위 */
export const salePrice = (p: ProductDetail) => Math.round((p.listPrice * (100 - p.discountRate)) / 100);

/** 품목코드 — Ø 3.6 / 08mm 는 Figma 값, 나머지는 같은 형식의 샘플 */
export function itemCode(diameter: string, length: string) {
  if (diameter === '3.6' && length === '08') return 'NTI382007B';
  return `NTI${diameter.replace('.', '')}20${length}`;
}

/** 보험코드 — Ø 3.6 / 08mm 는 Figma 값, 나머지는 같은 형식의 샘플 */
export function insuranceCode(diameter: string, length: string) {
  if (diameter === '3.6' && length === '08') return 'L7502414';
  const d = Math.round(parseFloat(diameter) * 10);
  const l = parseInt(length, 10);
  return `L75${String(d).padStart(2, '0')}${String(l).padStart(2, '0')}${length.endsWith('B') ? '1' : '0'}`;
}

/** 규격 표기 — "Ø 3.6/08mm" */
export const specLabel = (diameter: string, length: string) => `Ø ${diameter}/${length}mm`;

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

/** 쿠폰 할인 금액 — 판매가 합계 × 할인율 (원 단위 반올림) */
export const couponDiscount = (c: Coupon, saleTotal: number) => Math.round((saleTotal * c.rate) / 100);
export const couponEligible = (c: Coupon, saleTotal: number) => saleTotal > 0 && saleTotal >= (c.minAmount ?? 0);

export type Order = { date: string; orderNo: string; insurance: string; item: string; spec: string; qty: number; amount: number };

/**
 * 이전 구매이력 모달의 주문 행 — [샘플] 그 달의 구매 수만큼 규격 · 날짜를 나눠 만듭니다.
 * 구매금액 = 정가 × 수량 (Figma 합계 "총 8개 1,104,000원" = 8 × 138,000원과 같은 기준)
 */
export function monthOrders(p: ProductDetail, year: number, month: number): Order[] {
  const count = p.purchaseHistory.counts[year]?.[month - 1];
  if (!count) return [];
  const { diameters, lengths } = p.options;
  const orders: Order[] = [];
  let left = count;
  let i = 0;
  while (left > 0) {
    const qty = i === 0 ? Math.min(left, Math.max(1, Math.ceil(count / 2))) : Math.min(left, 2);
    // Figma 첫 행은 Ø 3.6/08mm
    const d = i === 0 ? '3.6' : diameters[(month + i) % diameters.length];
    const l = i === 0 ? '08' : lengths[(month * 2 + i) % lengths.length];
    // 마지막 달은 최근 구매일보다 늦지 않게, 아래로 갈수록 이전 주문
    const latest = p.purchaseHistory.latest;
    const base = year === latest.year && month === latest.month ? parseInt(p.purchaseHistory.lastPurchase.split('.')[2], 10) : 27 - (month % 4);
    const day = Math.max(1, base - i * 4);
    const date = `${year}. ${String(month).padStart(2, '0')}. ${String(day).padStart(2, '0')}`;
    orders.push({
      date,
      orderNo: `${String(year).slice(2)}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}${String(1024 + month * 37 + i * 211).slice(-4)}`,
      insurance: insuranceCode(d, l),
      item: itemCode(d, l),
      spec: specLabel(d, l),
      qty,
      amount: p.listPrice * qty,
    });
    left -= qty;
    i += 1;
  }
  return orders;
}
