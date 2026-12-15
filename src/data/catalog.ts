/**
 * 상품 목록 · 통합검색용 카탈로그
 *  - 카테고리 트리(categories.ts)를 Depth · 부모 정보가 있는 노드로 펼친 색인
 *  - 상품마다 가장 아래 카테고리(leaf)를 정해 두어, 상위 카테고리 목록은 하위 상품을 모두 모아 보여 줍니다.
 *
 * [샘플] 상품명 · 이미지는 메인 페이지에 쓴 bright.dentium.com 상품이고, 카테고리 배정 · 가격 · 덴티움 제품 여부는
 *        화면 확인용 임의 값입니다. 실제 상품 · 카테고리 API로 교체하세요.
 */
import { categories, type Depth2 } from './categories';
import type { Product } from './products';
import { categoryHref, productHref } from '../router';

/* ---------------------------------------------------------------- 카테고리 색인 */

export type CatNode = {
  id: string;
  label: string;
  depth: 1 | 2 | 3 | 4;
  parentId?: string;
  children: CatNode[];
  /** 목록 대신 바로 갈 곳(상품 상세가 있는 4Depth) */
  href?: string;
};

const index = new Map<string, CatNode>();

function add(node: CatNode) {
  index.set(node.id, node);
  return node;
}

function fromDepth2(d2: Depth2, parentId: string): CatNode {
  const node = add({ id: d2.id, label: d2.label, depth: 2, parentId, children: [] });
  if (d2.items) {
    // 3Depth 가 없는 2Depth 는 4Depth 를 바로 가집니다 (SuperLine Ⅱ)
    node.children = d2.items.map((d4) => add({ id: d4.id, label: d4.label, depth: 4, parentId: d2.id, children: [], href: d4.href }));
  } else {
    node.children = d2.children.map((d3) => {
      const n3 = add({ id: d3.id, label: d3.label, depth: 3, parentId: d2.id, children: [] });
      n3.children = (d3.children ?? []).map((d4) => add({ id: d4.id, label: d4.label, depth: 4, parentId: d3.id, children: [], href: d4.href }));
      return n3;
    });
  }
  return node;
}

export const categoryRoots: CatNode[] = categories.map((d1) => {
  const node = add({ id: d1.id, label: d1.label, depth: 1, children: [] });
  node.children = d1.children.map((d2) => fromDepth2(d2, d1.id));
  return node;
});

export const getCategory = (id: string) => index.get(id);

/** 1Depth → … → 해당 노드 */
export function categoryPath(id: string): CatNode[] {
  const path: CatNode[] = [];
  let node = index.get(id);
  while (node) {
    path.unshift(node);
    node = node.parentId ? index.get(node.parentId) : undefined;
  }
  return path;
}

/** 같은 단계의 카테고리 — 1Depth 는 1Depth 전체, 그 아래는 같은 부모의 자식 */
export function siblings(node: CatNode): CatNode[] {
  if (!node.parentId) return categoryRoots;
  return index.get(node.parentId)?.children ?? [node];
}

export const nodeHref = (node: CatNode) => node.href ?? categoryHref(node.id);

/* ---------------------------------------------------------------- 상품 */

export type CatalogProduct = Product & {
  /** 가장 아래 카테고리 */
  categoryId: string;
  /** 덴티움 제품 여부 (통합검색 "덴티움 제품만 보기") */
  dentium: boolean;
  /** 인기 순위 — 작을수록 많이 찾은 상품 */
  popularity: number;
};

const P = 'assets/products';
const fixture = { original: '30,800원', discount: '16%', final: '25,630원' };

type Row = [name: string, image: string | undefined, price: Product['price'], categoryId: string, extra?: Partial<CatalogProduct>];

const rows: Row[] = [
  // 임플란트 > SuperLine Ⅱ
  ['SuperLine Ⅱ Fixture', `${P}/sl-fixture.png`, { original: '138,000원', discount: '10%', final: '124,200원' }, 'sl-0', { href: productHref('superline-2-fixture'), popularity: 7 }],
  ['Angle Screw Abutment', `${P}/sl-angle-screw-abutment.png`, { final: '108,000원' }, 'sl-1'],
  ['Metal Cylinder', `${P}/sl-metal-cylinder.png`, { final: '45,000원' }, 'sl-2'],
  ['Implant Keeper (Flat Type)', `${P}/sl-implant-keeper.png`, { final: '104,500원' }, 'sl-3'],
  ['Magnetic Assay (Flat Type)', `${P}/sl-magnetic-assay.png`, { final: '85,500원' }, 'sl-3'],
  // 임플란트 > Implantium Ⅱ
  ['IMPLANTIUM Ⅱ Fixture', `${P}/im-fixture.png`, { original: '110,000원', discount: '16%', final: '92,400원~' }, 'im-fx-0', { popularity: 9 }],
  ['Dual Abutment', `${P}/im-dual.jpg`, { final: '60,000원' }, 'im-pr-0'],
  ['Angled Abutment (15°/25°)', `${P}/im-angled.jpg`, { final: '108,000원' }, 'im-pr-0'],
  ['Impression Coping (Transfer)', `${P}/im-coping.jpg`, { final: '33,000원~' }, 'im-pr-1'],
  ['Dual Cylinder', `${P}/dual-cylinder.jpg`, { final: '22,000원' }, 'im-pr-1'],
  ['Female Socket', `${P}/im-socket.jpg`, { final: '35,000원' }, 'im-pr-2'],
  ['Surgical Lindemann Drill Kit', `${P}/lindemann-drill-kit.jpg`, { final: '990,000원' }, 'im-kit'],
  ['Guide Lindemann Drill', `${P}/guide-lindemann-drill.jpg`, { final: '44,000원' }, 'im-inst'],
  ['Depth Gauge', `${P}/depth-gauge.jpg`, { final: '33,000원' }, 'im-inst'],
  ['Ratchet / Torque Wrench', `${P}/ratchet-torque-wrench.jpg`, { original: '280,000원', discount: '20%', final: '224,000원' }, 'im-inst'],
  ['Hex Driver', `${P}/hex-driver.jpg`, { final: '27,500원' }, 'im-inst'],
  // 임플란트 > Bright Implant > Tissue Level
  ['Tissue Level Fixture', `${P}/tissue-level-fixture.jpg`, fixture, 'br-tl-0', { popularity: 1 }],
  ['Digital Abutment', `${P}/digital-abutment-1.jpg`, { final: '6,600원' }, 'br-tl-1', { popularity: 3 }],
  ['Ti-Base', `${P}/ti-base-1.jpg`, { final: '6,600원~' }, 'br-tl-1', { popularity: 5 }],
  ['GBR Healing Abutment', `${P}/gbr-healing-abutment.jpg`, { original: '14,300원', discount: '15%', final: '12,100원' }, 'br-tl-1'],
  ['Scan Comfort Cap', `${P}/scan-comfort-cap.jpg`, { final: '5,500원' }, 'br-tl-2', { popularity: 8 }],
  ['Impression Coping Pick-up Type', `${P}/tl-impression-pickup.jpg`, { final: '13,200원' }, 'br-tl-2'],
  ['Lab Analog', `${P}/lab-analog.jpg`, { final: '6,600원' }, 'br-tl-2'],
  ['Screw Metal Link', `${P}/screw-metal-link.jpg`, { final: '8,800원~' }, 'br-tl-2', { popularity: 10 }],
  // 임플란트 > Bright Implant > Bone Level
  ['Bone Level Fixture', `${P}/bone-level-fixture.jpg`, fixture, 'br-bl-0', { popularity: 2 }],
  ['Digital Abutment', `${P}/digital-abutment-2.jpg`, { final: '6,600원' }, 'br-bl-1', { popularity: 4 }],
  ['Ti-Base', `${P}/ti-base-2.jpg`, { final: '6,600원~' }, 'br-bl-1', { popularity: 6 }],
  ['Healing Abutment', `${P}/healing-abutment.jpg`, { final: '9,900원' }, 'br-bl-1'],
  ['Positioner Abutment', `${P}/bl-positioner-abutment.jpg`, { final: '44,000원' }, 'br-bl-1'],
  ['Angled Screw Abutment', `${P}/bl-angled-screw-abutment.jpg`, { original: '120,000원', discount: '10%', final: '108,000원' }, 'br-bl-1'],
  ['Cover Screw', `${P}/bl-cover-screw.jpg`, { final: '4,400원' }, 'br-bl-2'],
  ['Ti-Retaining Screw', `${P}/ti-retaining-screw.jpg`, { final: '5,500원' }, 'br-bl-2'],
  ['Ball Abutment', `${P}/bl-ball-abutment.jpg`, { final: '38,500원' }, 'br-bl-3'],
  ['Implant Keeper (Dome Type)', `${P}/bl-implant-keeper-dome.jpg`, { final: '99,000원' }, 'br-bl-3'],
  // 리제너레이션
  ['Osteon Xeno™', `${P}/osteon-xeno.png`, { final: '19,000원~' }, 'rg-bone-x-0', { popularity: 12 }],
  ['Osteon™ Xeno collagen', `${P}/osteon-xeno-collagen.png`, { final: '32,000원~' }, 'rg-bone-x-1'],
  ['OSTEON™ 3', `${P}/osteon-3.jpg`, { final: '23,000원~' }, 'rg-bone-s-0'],
  ['OSTEON™ 3 Collagen', `${P}/osteon-3-collagen.png`, { final: '25,000원~' }, 'rg-bone-s-1', { popularity: 11 }],
  ['Collagen Graft x1D', `${P}/collagen-graft-x1d.png`, { final: '21,000원~' }, 'rg-bone-c'],
  ['Collagen Graft x2D', `${P}/collagen-graft-x2d.png`, { final: '81,000원~' }, 'rg-bone-c'],
  ['Collagen Membrane Hard', `${P}/collagen-membrane-hard.png`, { final: '38,000원~' }, 'rg-mem-h', { popularity: 13 }],
  ['Collagen Membrane Soft', `${P}/collagen-membrane-soft.png`, { final: '38,000원~' }, 'rg-mem-s'],
  // 외부상품 치과재료
  ['Bright High Flow', `${P}/bright-high-flow.png`, { final: '18,000원' }, 'mt-flow-0', { popularity: 14 }],
  ['Bright Low Flow', `${P}/bright-low-flow.png`, { final: '18,000원' }, 'mt-flow-1'],
  ['Bright Bulk Flow', `${P}/bright-bulk-flow.png`, { final: '13,500원' }, 'mt-flow-2'],
  ['Bright Bond Universal', `${P}/bright-bond-universal.png`, { final: '54,000원' }, 'mt-bond', { popularity: 15 }],
  ['Bright Primer', `${P}/bright-primer.jpg`, { final: '28,000원' }, 'mt-bond'],
  ['Bright Resin Cement 2', `${P}/bright-resin-cement-2.jpg`, { final: '46,000원' }, 'mt-bond'],
  ['Bright MTA LINER', `${P}/bright-mta-liner.png`, { final: '32,000원' }, 'mt-bond'],
  ['Bright Core', `${P}/bright-core.png`, { final: '43,000원' }, 'mt-core'],
  ['Bright Impress (Putty)', `${P}/bright-impress-putty.jpg`, { final: '39,000원' }, 'mt-imp-p'],
  ['Bright Impress (L/M/H)', `${P}/bright-impress-lmh.jpg`, { final: '15,000원' }, 'mt-imp-s'],
  ['Bright Impress (Bite)', `${P}/bright-impress-bite.jpg`, { final: '18,000원' }, 'mt-imp-s'],
  ['Bite Tray', `${P}/bite-tray.jpg`, { final: '9,000원' }, 'mt-imp-s', { dentium: false }],
  // 기공
  ['bright 3-Layer', `${P}/bright-3-layer.jpg`, { final: '165,000원~' }, 'lab-cad-b-0', { popularity: 16 }],
  ['Tissue Level Ti-Blank', `${P}/tl-ti-blank.jpg`, { final: '27,500원' }, 'lab-cad-t'],
  ['Bone Level Ti-Blank', `${P}/bl-ti-blank.jpg`, { final: '27,500원' }, 'lab-cad-t'],
  ['Super Line Ti-Blank', `${P}/sl-ti-blank.jpg`, { final: '29,700원' }, 'lab-cad-t'],
  ['"O" Company Ti-Blank', `${P}/o-company-ti-blank.jpg`, { final: '29,700원' }, 'lab-cad-t', { dentium: false }],
  // 구강/피부케어
  ['SONIQ Electric Toothbrush', `${P}/soniq-toothbrush.jpg`, { original: '99,000원', discount: '10%', final: '89,100원' }, 'care-oral-1', { dentium: false, popularity: 17 }],
  ['Bright Oral-Pack', `${P}/oral-pack.jpg`, { final: '42,000원' }, 'care-oral-2'],
  ['MONALISA PH', `${P}/monalisa-ph.jpg`, { final: '68,000원' }, 'care-oral-2', { dentium: false }],
  // 장비
  ['Aoralscan Elite Wireless', `${P}/aoralscan-elite.jpg`, { final: '24,900,000원' }, 'eq-ios-1', { dentium: false, popularity: 18 }],
];

export const catalog: CatalogProduct[] = rows.map(([name, image, price, categoryId, extra], i) => ({
  id: `p-${i + 1}`,
  name,
  image,
  price,
  categoryId,
  dentium: true,
  popularity: 100 + i,
  ...extra,
}));

/** 판매가(원) — "6,600원~" 같은 표기에서 숫자만 */
export const priceValue = (p: Product) => Number(p.price.final.replace(/[^0-9]/g, '')) || 0;

/** 카테고리(와 그 하위)에 속한 상품 */
export function productsIn(categoryId: string, list: CatalogProduct[] = catalog) {
  return list.filter((p) => categoryPath(p.categoryId).some((n) => n.id === categoryId));
}

/** 많이 찾은 순 */
export const byPopularity = (list: CatalogProduct[]) => [...list].sort((a, b) => a.popularity - b.popularity);

/* ---------------------------------------------------------------- 정렬 · 검색 */

export const sortOptions = [
  { id: 'recommended', label: '추천순' },
  { id: 'popular', label: '인기순' },
  { id: 'price-asc', label: '낮은 가격순' },
  { id: 'price-desc', label: '높은 가격순' },
] as const;
export type SortId = (typeof sortOptions)[number]['id'];

export function sortProducts(list: CatalogProduct[], sort: SortId) {
  if (sort === 'popular') return byPopularity(list);
  if (sort === 'price-asc') return [...list].sort((a, b) => priceValue(a) - priceValue(b));
  if (sort === 'price-desc') return [...list].sort((a, b) => priceValue(b) - priceValue(a));
  return list;
}

/** 상품명 또는 카테고리 이름에 검색어가 들어간 상품 (대소문자 · 공백 무시) */
export function searchProducts(q: string) {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');
  const key = norm(q);
  if (!key) return [];
  return catalog.filter((p) => norm(p.name).includes(key) || categoryPath(p.categoryId).some((n) => norm(n.label).includes(key)));
}

/** 목록 한 쪽에 보여 줄 상품 수 — 데스크톱 5 · 태블릿 4 · 모바일 2열이 모두 꽉 차는 수 */
export const PAGE_SIZE = 20;
