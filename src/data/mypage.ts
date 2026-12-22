/**
 * 마이페이지 첫 화면 · 주문내역 — Figma MY-01 (1012:12624) 샘플 데이터
 * 회원 · 선수금 · 주문 · 상품은 Figma 시안의 값이고, 결제방식은 필터를 보여 주려고 임의로 붙였습니다.
 */
import type { TokenTone } from '../components/ui/Token';

export const member = {
  name: '브라이트치과',
  packages: ['FX-50', 'FX-30', 'SL-20'],
  prepaid: '48,970,000원',
};

/** 사이드 메뉴 — 현재 화면은 주문내역 */
export const myNav = [
  { title: '마이페이지', items: ['주문내역', '선수금', '찜한 제품', '세미나 신청 현황'] },
  { title: '회원 정보', items: ['회원정보 수정', '배송지 관리'] },
  { title: '고객센터', items: ['문의하기', '자료실', '사용설명서(IFU)'] },
] as const;

export type OrderStatus = 'paid' | 'preparing' | 'shipping' | 'delivered' | 'cancelled';

/** 주문 현황 순서 · 이름 · 상태 토큰 색 (Figma: 결제완료 Default · 배송 중 Yellow · 배송완료 Blue · 취소완료 Red) */
export const orderStatuses: { id: OrderStatus; label: string; tone: TokenTone }[] = [
  { id: 'paid', label: '결제완료', tone: 'default' },
  { id: 'preparing', label: '배송준비중', tone: 'orange' },
  { id: 'shipping', label: '배송 중', tone: 'yellow' },
  { id: 'delivered', label: '배송완료', tone: 'blue' },
  { id: 'cancelled', label: '취소완료', tone: 'red' },
];
export const statusOf = (id: OrderStatus) => orderStatuses.find((s) => s.id === id)!;

export type Payment = 'card' | 'prepaid' | 'transfer';
export const payments: { id: Payment; label: string }[] = [
  { id: 'card', label: '카드결제' },
  { id: 'prepaid', label: '선수금' },
  { id: 'transfer', label: '무통장입금' },
];

export type OrderItem = {
  name: string;
  option: string;
  brand: string;
  image: string;
  /** 상태가 바뀐 날(결제일 · 배송완료일 · 취소일) */
  date: string;
  qty: number;
  price: number;
};

export type Order = {
  no: string;
  /** 주문일 YYYY-MM-DD */
  date: string;
  status: OrderStatus;
  payment: Payment;
  items: OrderItem[];
};

/**
 * Figma 시안 4건. 시안과 다르게 둔 곳
 *  - 넷째 주문: 머리 날짜 "2026. 11. 10" · 상태 "배송완료"는 셋째 주문을 복사한 값으로 보고,
 *    주문번호(20261102…) · 상품 상태(취소완료) · 주문 현황(취소완료 1)에 맞춰 11. 02 · 취소완료로 둡니다.
 *  - 셋째 주문: 배지는 "2"지만 상품 줄이 1개라 실제 개수(1)를 표시합니다.
 *  - "Digtal Abutment" → "Digital Abutment"
 */
export const orders: Order[] = [
  {
    no: '202611201433_000028511',
    date: '2026-11-20',
    status: 'paid',
    payment: 'card',
    items: [
      { name: 'Tissue Level Fixture', option: 'Ø 2.0/1.5mm/13mm', brand: '덴티움', image: 'assets/mypage/tissue-level-fixture.jpg', date: '2026-11-20', qty: 10, price: 220000 },
      { name: 'Digital Abutment', option: 'Ø 3.8/2.0mm/Non-Hex', brand: '덴티움', image: 'assets/mypage/digital-abutment.jpg', date: '2026-11-20', qty: 22, price: 88000 },
    ],
  },
  {
    no: '202611170921_000028440',
    date: '2026-11-17',
    status: 'shipping',
    payment: 'prepaid',
    items: [
      { name: 'Bone Level Fixture', option: 'Ø 5.0/13mm', brand: '덴티움', image: 'assets/mypage/bone-level-fixture.jpg', date: '2026-11-17', qty: 12, price: 220000 },
      { name: 'Impression Pick-up Screw', option: '28.2mm', brand: '덴티움', image: 'assets/mypage/impression-pickup-screw.jpg', date: '2026-11-17', qty: 50, price: 125000 },
    ],
  },
  {
    no: '202611101608_000028397',
    date: '2026-11-10',
    status: 'delivered',
    payment: 'prepaid',
    items: [
      { name: 'Bright 3-Layer(Tosoh 100%)', option: '22mm/A3.5', brand: '덴티움', image: 'assets/products/bright-3-layer.jpg', date: '2026-11-20', qty: 3, price: 297000 },
    ],
  },
  {
    no: '202611021550_000028259',
    date: '2026-11-02',
    status: 'cancelled',
    payment: 'card',
    items: [
      { name: '에어-플로우 핸디 3.0', option: 'NSK', brand: '세일글로발', image: 'assets/mypage/air-flow-handy-3.jpg', date: '2026-11-02', qty: 1, price: 2900000 },
    ],
  },
];

/**
 * 기간 버튼의 기준일 — 샘플 주문이 2026년 11월이라 Figma 기간 칸("2026-11-01 → 2026-11-31")에 맞춰 11월 30일로 둡니다.
 * 1주일 = 기준일 포함 7일, N달 = 기준 달을 포함한 N개 달의 1일부터 기준일까지 (1달 = 2026-11-01 → 2026-11-30)
 */
export const ORDER_REFERENCE_DATE = '2026-11-30';

export const periodOptions = [
  { id: '1w', label: '1주일', days: 7 },
  { id: '1m', label: '1달', months: 1 },
  { id: '2m', label: '2달', months: 2 },
  { id: '3m', label: '3달', months: 3 },
] as const;
export type PeriodId = (typeof periodOptions)[number]['id'];

const pad = (n: number) => String(n).padStart(2, '0');
const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function periodRange(id: PeriodId): { from: string; to: string } {
  const [y, m, d] = ORDER_REFERENCE_DATE.split('-').map(Number);
  const end = new Date(y, m - 1, d);
  const opt = periodOptions.find((o) => o.id === id)!;
  const start = 'days' in opt ? new Date(y, m - 1, d - opt.days + 1) : new Date(y, m - opt.months, 1);
  return { from: toYmd(start), to: toYmd(end) };
}

/** 정렬 — 필터 동작 기준 3167:27785의 정렬 DropdownMenu */
export const orderSortOptions = [
  { id: 'latest', label: '최근 순' },
  { id: 'oldest', label: '오래된 순' },
] as const;
export type OrderSort = (typeof orderSortOptions)[number]['id'];

export const orderTotal = (o: Order) => o.items.reduce((sum, it) => sum + it.price, 0);

/** statuses가 비어 있으면 상태 전체, payment가 null이면 결제방식 전체 */
export function filterOrders(opts: { from: string; to: string; q: string; statuses: readonly OrderStatus[]; payment: Payment | null; sort: OrderSort }): Order[] {
  const q = opts.q.trim().toLowerCase();
  const list = orders.filter(
    (o) =>
      (!opts.from || o.date >= opts.from) &&
      (!opts.to || o.date <= opts.to) &&
      (opts.statuses.length === 0 || opts.statuses.includes(o.status)) &&
      (!opts.payment || o.payment === opts.payment) &&
      (!q || o.no.includes(q) || o.items.some((it) => it.name.toLowerCase().includes(q))),
  );
  return [...list].sort((a, b) => (opts.sort === 'oldest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
}

/** 2026-11-20 → "2026. 11. 20" */
export const dotDate = (ymd: string) => ymd.replaceAll('-', '. ');
export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
