import type { Crumb } from '../components/ui/Breadcrumbs';

/**
 * 상품 상세 — Figma 상품 상세(2800:6687) 기준 데이터
 *
 * [Figma 그대로] 상품명 · 브랜드 토큰 · 이미지 · 판매단위 · 배송비 · 규격(Diameter · Length) · 할인율 10%
 *               · 기본 선택(Ø 3.6 / 08mm) · 품목코드 NTI382007B · 보험코드 L7502414 · 2026년 월별 구매 수 · 최근 구매일
 * [정리]  Figma는 정가와 판매가가 모두 138,000원인 자리표시 값이라, 정가 138,000원에 10%를 적용해
 *         판매가 124,200원으로 계산합니다. 수량을 바꾸면 합계가 함께 바뀝니다.
 * [샘플]  Ø 3.6 / 08mm 외 규격의 품목코드 · 보험코드, 2025년 구매 이력은 화면 확인용 샘플입니다.
 */

export type ProductImage = { src: string; alt: string };

export type ProductDetail = {
  slug: string;
  name: string;
  brand: string;
  breadcrumbs: Crumb[];
  images: ProductImage[];
  /** 정가(원) */
  listPrice: number;
  /** 할인율(%) */
  discountRate: number;
  /** 가격 옆 프로모션 토큰 */
  promotion: string;
  info: { label: string; value: string }[];
  options: {
    diameters: string[];
    lengths: string[];
    defaultDiameter: string;
    defaultLength: string;
  };
  purchaseHistory: PurchaseHistory;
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
  breadcrumbs: [
    { label: '덴티움몰', href: './' },
    { label: '임플란트', menu: true },
    { label: 'SuperLine Ⅱ', menu: true },
    { label: 'Fixture' },
  ],
  // Figma의 썸네일 5장은 모두 같은 이미지입니다.
  images: Array.from({ length: 5 }, (_, i) => ({ src: IMG, alt: `SuperLine Ⅱ Fixture 이미지 ${i + 1}` })),
  listPrice: 138000,
  discountRate: 10,
  promotion: '임플란트 PKG',
  info: [
    { label: '판매단위', value: '1ea' },
    { label: '배송비', value: '무료배송' },
    { label: '보험코드', value: 'L7502414' }, // 기본 규격(Ø 3.6/08mm)의 보험코드 — Figma 값
  ],
  options: {
    diameters: ['3.6', '4.0', '4.5', '5.0', '6.0', '7.0'],
    lengths: ['07', '07B', '08', '10', '12', '14'],
    defaultDiameter: '3.6',
    defaultLength: '08',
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
