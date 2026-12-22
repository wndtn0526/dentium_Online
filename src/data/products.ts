/** 상품 데이터 — Figma 메인 페이지(1132:23132)에 표기된 상품명·가격을 옮겼고, 롤링을 채우는 샘플 상품은 각 목록에 표시했습니다. */

export type Price = {
  /** 정가(취소선) */
  original?: string;
  /** 할인율 */
  discount?: string;
  /** 판매가 */
  final: string;
};

export type Product = {
  id: string;
  name: string;
  /** 이미지가 없으면 스켈레톤 썸네일로 표시 */
  image?: string;
  price: Price;
  /** 상세 화면이 있는 상품 */
  href?: string;
};

import { productHref } from '../router';

const P = 'assets/products';

const fixturePrice: Price = { original: '30,800원', discount: '16%', final: '25,630원' };

/**
 * 인기 제품 — 1~6위는 Figma 그대로, 7위부터는 롤링을 채우기 위한 샘플입니다.
 * 상품명·이미지는 bright.dentium.com 의 인기/카테고리 상품을 참고했고, 가격은 임의 값입니다.
 */
export const popularProducts: Product[] = [
  { id: 'pop-1', name: 'Tissue Level Fixture', image: `${P}/tissue-level-fixture.jpg`, price: fixturePrice },
  { id: 'pop-2', name: 'Bone Level Fixture', image: `${P}/bone-level-fixture.jpg`, price: fixturePrice },
  { id: 'pop-3', name: 'Digital Abutment', image: `${P}/digital-abutment-1.jpg`, price: { final: '6,600원' } },
  { id: 'pop-4', name: 'Digital Abutment', image: `${P}/digital-abutment-2.jpg`, price: { final: '6,600원' } },
  { id: 'pop-5', name: 'Ti-Base', image: `${P}/ti-base-1.jpg`, price: { final: '6,600원~' } },
  { id: 'pop-6', name: 'Ti-base', image: `${P}/ti-base-2.jpg`, price: { final: '6,600원~' } },
  // ↓ 샘플
  { id: 'pop-7', name: 'Aoralscan Elite Wireless', image: `${P}/aoralscan-elite.jpg`, price: { final: '24,900,000원' } },
  { id: 'pop-8', name: 'Scan Comfort Cap', image: `${P}/scan-comfort-cap.jpg`, price: { final: '5,500원' } },
  { id: 'pop-9', name: 'Screw Metal Link', image: `${P}/screw-metal-link.jpg`, price: { final: '8,800원~' } },
  { id: 'pop-10', name: 'OSTEON™ 3 Collagen', image: `${P}/osteon-3-collagen.png`, price: { final: '25,000원~' } },
  { id: 'pop-11', name: 'Osteon Xeno™', image: `${P}/osteon-xeno.png`, price: { final: '19,000원~' } },
  { id: 'pop-12', name: 'Collagen Membrane Hard', image: `${P}/collagen-membrane-hard.png`, price: { final: '38,000원~' } },
  { id: 'pop-13', name: 'Bright High Flow', image: `${P}/bright-high-flow.png`, price: { final: '18,000원' } },
  { id: 'pop-14', name: 'Bright Bond Universal', image: `${P}/bright-bond-universal.png`, price: { final: '54,000원' } },
  { id: 'pop-15', name: 'SONIQ Electric Toothbrush', image: `${P}/soniq-toothbrush.jpg`, price: { original: '99,000원', discount: '10%', final: '89,100원' } },
  { id: 'pop-16', name: 'bright 3-Layer', image: `${P}/bright-3-layer.jpg`, price: { final: '165,000원~' } },
];

/** MD 추천 제품 — Figma 3105:11692 (상품명 · 가격 · 이미지 그대로) */
export const mdPicks: Product[] = [
  { id: 'md-1', name: 'OSTEON™ 3 Collagen', image: `${P}/osteon-3-collagen.png`, price: { final: '27,500원~' } },
  { id: 'md-2', name: 'Osteon™ Xeno collagen', image: `${P}/osteon-xeno-collagen.png`, price: { final: '53,000원~' } },
  { id: 'md-3', name: 'bright Implant Care', image: `${P}/bright-implant-care.jpg`, price: { final: '89,000원' } },
  { id: 'md-4', name: 'Bright High Flow', image: `${P}/bright-high-flow.png`, price: { final: '17,000원' } },
  { id: 'md-5', name: 'rainbow™ High Shine', image: `${P}/rainbow-high-shine.jpg`, price: { final: '69,000원~' } },
  { id: 'md-6', name: '바이오가이드 30mm x 40mm', image: `${P}/bio-gide.jpg`, price: { final: '370,000원' } },
  { id: 'md-7', name: '임프린트 4 슈퍼 퀵 헤비 리필 (#71493)', image: `${P}/imprint4.jpg`, price: { final: '82,000원' } },
  { id: 'md-8', name: '옵티본드 유니버셜 #36519 (8세대)', image: `${P}/optibond.jpg`, price: { final: '100,000원' } },
];

/** 덴티움몰 신상품 — Figma 3105:11848 ("Multy-Layer"는 제품 표기대로 "Multi-Layer"로 고침) */
export const newArrivals: Product[] = [
  { id: 'new-1', name: '브라이트 피디알엔주 (PDRN 3ml)/10바이알', image: `${P}/pdrn.jpg`, price: { final: '57,000원' } },
  { id: 'new-2', name: 'Elite Wireless (IOS+Cart+Notebook)', image: `${P}/elite-wireless.jpg`, price: { final: '200,000원~' } },
  { id: 'new-3', name: '델리킷 헤비바디 패스트 (50ml x 10카트리지)', image: `${P}/delicate-heavy.jpg`, price: { final: '59,000원' } },
  { id: 'new-4', name: 'Sinavero NAD+ Toner Mist', image: `${P}/sinavero.jpg`, price: { final: '14,000원' } },
  { id: 'new-5', name: 'bright Motor Driver', image: `${P}/motor-driver.jpg`, price: { final: '2,100,000원' } },
  { id: 'new-6', name: 'rainbow™ Shade', image: `${P}/rainbow-shade.jpg`, price: { final: '60,000원~' } },
  { id: 'new-7', name: 'rainbow™ Multi-Layer(6-Layer)', image: `${P}/rainbow-multilayer.jpg`, price: { final: '79,800원~' } },
  { id: 'new-8', name: 'rainbow™ Coloring Liquid', image: `${P}/rainbow-coloring.jpg`, price: { final: '33,000원' } },
];

export type ImplantBrand = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  /** 헤더 카드 그라데이션 (98.75deg) 시작·끝 토큰 */
  gradient: [string, string];
  products: Product[];
};

/** 브랜드 열 카드에는 할인 표시가 없습니다(Figma 2946:37938). */
const levelProducts = (prefix: string): Product[] => [
  { id: `${prefix}-tl`, name: 'Tissue Level Fixture', image: `${P}/tissue-level-fixture.jpg`, price: { final: '30,800원' } },
  { id: `${prefix}-bl`, name: 'Bone Level Fixture', image: `${P}/bone-level-fixture.jpg`, price: { final: '30,800원' } },
  { id: `${prefix}-lab`, name: 'Lab Analog', image: `${P}/lab-analog.jpg`, price: { final: '6,600원' } },
  { id: `${prefix}-sml`, name: 'Screw Metal Link', image: `${P}/screw-metal-link.jpg`, price: { final: '8,800원~' } },
  { id: `${prefix}-ha`, name: 'Healing Abutment', image: `${P}/healing-abutment.jpg`, price: { final: '9,900원' } },
];

export const implantBrands: ImplantBrand[] = [
  {
    id: 'superline',
    name: 'SuperLine Ⅱ',
    tagline: '정교함이 만든 단순함',
    description: '이중 나사산 테이퍼 바디와 하나의 연결 구조로 만든 임플란트 시스템',
    gradient: ['var(--primary-700)', 'var(--unbound-superline-end)'],
    products: [
      { id: 'sl-fixture', name: 'SuperLine Ⅱ Fixture', image: `${P}/sl-fixture.png`, price: { final: '138,000원' }, href: productHref('superline-2-fixture') },
      { id: 'sl-keeper', name: 'Implant Keeper (Flat Type)', image: `${P}/sl-implant-keeper.png`, price: { final: '104,500원' } },
      { id: 'sl-magnetic', name: 'Magnetic Assay (Flat Type)', image: `${P}/sl-magnetic-assay.png`, price: { final: '85,500원' } },
      { id: 'sl-angle', name: 'Angle Screw Abutment', image: `${P}/sl-angle-screw-abutment.png`, price: { final: '108,000원' } },
      { id: 'sl-cylinder', name: 'Metal Cylinder', image: `${P}/sl-metal-cylinder.png`, price: { final: '45,000원' } },
    ],
  },
  {
    id: 'implantium',
    name: 'IMPLANTIUM Ⅱ',
    tagline: '임상의가 만든, 임상의를 위한 임플란트',
    description: '베벨 플랫폼과 코니컬 헥스 연결로 완성한 임플란트 시스템',
    gradient: ['var(--purple-icon)', 'var(--red-icon)'],
    products: [
      { id: 'im-fixture', name: 'IMPLANTIUM Ⅱ Fixture', image: `${P}/im-fixture.png`, price: { final: '110,000원~' } },
      { id: 'im-dual', name: 'Dual Abutment', image: `${P}/im-dual.jpg`, price: { final: '60,000원' } },
      { id: 'im-angled', name: 'Angled Abutment (15°/25°)', image: `${P}/im-angled.jpg`, price: { final: '108,000원' } },
      { id: 'im-coping', name: 'Impression Coping (Transfer)', image: `${P}/im-coping.jpg`, price: { final: '33,000원~' } },
      { id: 'im-socket', name: 'Female Socket', image: `${P}/im-socket.jpg`, price: { final: '35,000원' } },
    ],
  },
  {
    id: 'bright',
    name: 'Bright Implant',
    tagline: '짧고 좁게, 그러나 단단하게',
    description: '골이 부족한 부위까지 고려한 Short&Narrow TL · BL 임플란트',
    gradient: ['var(--secondary-blue-500)', 'var(--component-progressbar-accent-fill)'],
    products: levelProducts('bright'),
  },
  // STS Implant 자리(Figma 2946:39229 4열)를 리제너레이션(골이식재)으로 대체 — 문구는 임의 값, 상품 · 가격은 카탈로그와 같음
  {
    id: 'regeneration',
    name: 'Regeneration',
    tagline: '임플란트를 받쳐 주는 단단한 기반',
    description: '식립 부위의 골 결손을 채우는 합성골 · 이종골 · 콜라겐 골이식재',
    gradient: ['var(--green-icon)', 'var(--component-badge-success-bg)'],
    products: [
      { id: 'os-3', name: 'OSTEON™ 3', image: `${P}/osteon-3.jpg`, price: { final: '23,000원~' } },
      { id: 'os-3c', name: 'OSTEON™ 3 Collagen', image: `${P}/osteon-3-collagen.png`, price: { final: '25,000원~' } },
      { id: 'os-xeno', name: 'OSTEON™ Xeno', image: `${P}/osteon-xeno.png`, price: { final: '19,000원~' } },
      { id: 'os-xeno-c', name: 'OSTEON™ Xeno Collagen', image: `${P}/osteon-xeno-collagen.png`, price: { final: '32,000원~' } },
      { id: 'os-graft', name: 'Collagen Graft x1D', image: `${P}/collagen-graft-x1d.png`, price: { final: '21,000원~' } },
    ],
  },
  // ---------- 이하 4열은 롤링을 채우기 위한 샘플 ----------
  // bright.dentium.com 「브라이트 임플란트」의 2Depth(Tissue Level · Bone Level · Kit & Instrument · Ti-Blank)
  // 하위 상품을 묶었습니다. 문구 · 가격은 임의 값입니다.
  {
    id: 'tissue-level',
    name: 'Tissue Level',
    tagline: '잇몸 높이에서 완성하는 보철',
    description: 'Tissue Level 픽스처를 위한 디지털 · 임시 보철 컴포넌트',
    gradient: ['var(--pink-icon)', 'var(--orange-icon)'],
    products: [
      { id: 'tl-digital', name: 'Digital Abutment', image: `${P}/digital-abutment-1.jpg`, price: { final: '6,600원' } },
      { id: 'tl-tibase', name: 'Ti-Base', image: `${P}/ti-base-1.jpg`, price: { final: '6,600원~' } },
      { id: 'tl-scan', name: 'Scan Comfort Cap', image: `${P}/scan-comfort-cap.jpg`, price: { final: '5,500원' } },
      { id: 'tl-pickup', name: 'Impression Coping Pick-up Type', image: `${P}/tl-impression-pickup.jpg`, price: { final: '13,200원' } },
      { id: 'tl-gbr', name: 'GBR Healing Abutment', image: `${P}/gbr-healing-abutment.jpg`, price: { final: '12,100원' } },
    ],
  },
  {
    id: 'bone-level',
    name: 'Bone Level',
    tagline: '골 높이 식립을 위한 보철 라인업',
    description: 'Bone Level 픽스처와 맞물리는 어버트먼트 · 오버덴처 부품',
    gradient: ['var(--secondary-blue-700)', 'var(--cyan-icon)'],
    products: [
      { id: 'bl-ball', name: 'Ball Abutment', image: `${P}/bl-ball-abutment.jpg`, price: { final: '38,500원' } },
      { id: 'bl-positioner', name: 'Positioner Abutment', image: `${P}/bl-positioner-abutment.jpg`, price: { final: '44,000원' } },
      { id: 'bl-angled', name: 'Angled Screw Abutment', image: `${P}/bl-angled-screw-abutment.jpg`, price: { final: '108,000원' } },
      { id: 'bl-keeper', name: 'Implant Keeper (Dome Type)', image: `${P}/bl-implant-keeper-dome.jpg`, price: { final: '99,000원' } },
      { id: 'bl-cover', name: 'Cover Screw', image: `${P}/bl-cover-screw.jpg`, price: { final: '4,400원' } },
    ],
  },
  {
    id: 'kit-instrument',
    name: 'Kit & Instrument',
    tagline: '정확한 식립을 위한 수술 도구',
    description: '린데만 드릴 키트부터 토크 렌치까지, 식립에 필요한 기구',
    gradient: ['var(--teal-icon)', 'var(--green-icon)'],
    products: [
      { id: 'ki-kit', name: 'Surgical Lindemann Drill Kit', image: `${P}/lindemann-drill-kit.jpg`, price: { final: '990,000원' } },
      { id: 'ki-guide', name: 'Guide Lindemann Drill', image: `${P}/guide-lindemann-drill.jpg`, price: { final: '44,000원' } },
      { id: 'ki-depth', name: 'Depth Gauge', image: `${P}/depth-gauge.jpg`, price: { final: '33,000원' } },
      { id: 'ki-wrench', name: 'Ratchet / Torque Wrench', image: `${P}/ratchet-torque-wrench.jpg`, price: { final: '224,000원' } },
      { id: 'ki-hex', name: 'Hex Driver', image: `${P}/hex-driver.jpg`, price: { final: '27,500원' } },
    ],
  },
  {
    id: 'ti-blank',
    name: 'Ti-Blank',
    tagline: '원하는 형태로 가공하는 티타늄 블랭크',
    description: 'Tissue · Bone Level과 SuperLine 호환 어버트먼트 소재',
    gradient: ['var(--primary-900)', 'var(--yellow-icon)'],
    // 참고 사이트의 Ti-Blank 상품은 4개입니다.
    products: [
      { id: 'tb-tl', name: 'Tissue Level Ti-Blank', image: `${P}/tl-ti-blank.jpg`, price: { final: '27,500원' } },
      { id: 'tb-bl', name: 'Bone Level Ti-Blank', image: `${P}/bl-ti-blank.jpg`, price: { final: '27,500원' } },
      { id: 'tb-sl', name: 'Super Line Ti-Blank', image: `${P}/sl-ti-blank.jpg`, price: { final: '29,700원' } },
      { id: 'tb-o', name: '"O" Company Ti-Blank', image: `${P}/o-company-ti-blank.jpg`, price: { final: '29,700원' } },
    ],
  },
];

export type CategoryShelf = { id: string; title: string; products: Product[] };

/**
 * 카테고리별 상품 — 카테고리마다 앞 6개는 Figma 그대로, 7번째부터는 롤링을 채우기 위한 샘플입니다.
 * 상품명·이미지는 bright.dentium.com 의 같은 카테고리 상품을 참고했고, 가격은 임의 값입니다.
 * 기공 · 구강/피부케어 · 장비 · 의약품 · 생활/가전은 Figma 3137:14302 ~ 3137:14654 그대로입니다("Multy-Layer"만 "Multi-Layer"로 고침).
 */
export const categoryShelves: CategoryShelf[] = [
  {
    id: 'implant',
    title: '임플란트',
    products: [
      ...popularProducts.slice(0, 6).map((p) => ({ ...p, id: `cat-${p.id}` })),
      // ↓ 샘플
      { id: 'im-7', name: 'Scan Comfort Cap', image: `${P}/scan-comfort-cap.jpg`, price: { final: '5,500원' } },
      { id: 'im-8', name: 'Screw Metal Link', image: `${P}/screw-metal-link.jpg`, price: { final: '8,800원~' } },
      { id: 'im-9', name: 'Dual Cylinder', image: `${P}/dual-cylinder.jpg`, price: { final: '22,000원' } },
      { id: 'im-11', name: 'Ti-Retaining Screw', image: `${P}/ti-retaining-screw.jpg`, price: { final: '5,500원' } },
      { id: 'im-12', name: 'GBR Healing Abutment', image: `${P}/gbr-healing-abutment.jpg`, price: { final: '12,100원' } },
      { id: 'im-13', name: 'Tissue Level Ti-Blank', image: `${P}/tl-ti-blank.jpg`, price: { final: '27,500원' } },
      { id: 'im-14', name: 'Guide Lindemann Drill', image: `${P}/guide-lindemann-drill.jpg`, price: { final: '44,000원' } },
      { id: 'im-15', name: 'Depth Gauge', image: `${P}/depth-gauge.jpg`, price: { final: '33,000원' } },
      { id: 'im-16', name: 'Lindemann Drill Kit', image: `${P}/lindemann-drill-kit.jpg`, price: { final: '990,000원' } },
    ],
  },
  {
    id: 'regeneration',
    title: '리제너레이션',
    products: [
      { id: 'rg-1', name: 'OSTEON™ 3 Collagen', image: `${P}/osteon-3-collagen.png`, price: { final: '25,000원~' } },
      { id: 'rg-2', name: 'Osteon Xeno™', image: `${P}/osteon-xeno.png`, price: { final: '19,000원~' } },
      { id: 'rg-3', name: 'Osteon™ Xeno collagen', image: `${P}/osteon-xeno-collagen.png`, price: { final: '32,000원~' } },
      { id: 'rg-4', name: 'Collagen Membrane Hard', image: `${P}/collagen-membrane-hard.png`, price: { final: '38,000원~' } },
      { id: 'rg-5', name: 'Collagen Membrane Soft', image: `${P}/collagen-membrane-soft.png`, price: { final: '38,000원~' } },
      { id: 'rg-6', name: 'Collagen Graft x1D', image: `${P}/collagen-graft-x1d.png`, price: { final: '21,000원~' } },
      // ↓ 샘플
      { id: 'rg-7', name: 'OSTEON™ 3', image: `${P}/osteon-3.jpg`, price: { final: '23,000원~' } },
      { id: 'rg-8', name: 'Collagen Graft x2D', image: `${P}/collagen-graft-x2d.png`, price: { final: '81,000원~' } },
      { id: 'rg-9', name: 'Bright Oral-Pack', image: `${P}/oral-pack.jpg`, price: { final: '42,000원' } },
      { id: 'rg-10', name: 'MONALISA PH', image: `${P}/monalisa-ph.jpg`, price: { final: '68,000원' } },
    ],
  },
  {
    id: 'external',
    title: '외부상품 치과재료',
    products: [
      { id: 'ex-1', name: 'Bright High Flow', image: `${P}/bright-high-flow.png`, price: { final: '18,000원' } },
      { id: 'ex-2', name: 'Bright Low Flow', image: `${P}/bright-low-flow.png`, price: { final: '18,000원' } },
      { id: 'ex-3', name: 'Bright Bulk Flow', image: `${P}/bright-bulk-flow.png`, price: { final: '13,500원' } },
      { id: 'ex-4', name: 'Bright Core', image: `${P}/bright-core.png`, price: { final: '43,000원' } },
      { id: 'ex-5', name: 'Bright MTA LINER', image: `${P}/bright-mta-liner.png`, price: { final: '32,000원' } },
      { id: 'ex-6', name: 'Bright Bond Universal', image: `${P}/bright-bond-universal.png`, price: { final: '54,000원' } },
      // ↓ 샘플
      { id: 'ex-7', name: 'Bright Primer', image: `${P}/bright-primer.jpg`, price: { final: '28,000원' } },
      { id: 'ex-8', name: 'Bright Resin Cement 2', image: `${P}/bright-resin-cement-2.jpg`, price: { final: '46,000원' } },
      { id: 'ex-10', name: 'Bright Impress (L/M/H)', image: `${P}/bright-impress-lmh.jpg`, price: { final: '15,000원' } },
      { id: 'ex-11', name: 'Bright Impress (Putty)', image: `${P}/bright-impress-putty.jpg`, price: { final: '39,000원' } },
      { id: 'ex-12', name: 'Bright Impress (Bite)', image: `${P}/bright-impress-bite.jpg`, price: { final: '18,000원' } },
      { id: 'ex-13', name: 'Bite Tray', image: `${P}/bite-tray.jpg`, price: { final: '9,000원' } },
    ],
  },
  {
    id: 'lab',
    title: '기공',
    products: [
      { id: 'lb-1', name: 'bright 3-Layer(Tosoh 100%)', image: `${P}/bright-3-layer.jpg`, price: { final: '79,800원~' } },
      { id: 'lb-2', name: 'rainbow Shine-T(Tosoh 100%)', image: `${P}/rainbow-shine-t.jpg`, price: { final: '55,000원~' } },
      { id: 'lb-3', name: 'bright Mono', image: `${P}/bright-mono.jpg`, price: { final: '99,600원~' } },
      { id: 'lb-4', name: 'rainbow™ High Shine', image: `${P}/rainbow-high-shine.jpg`, price: { final: '69,000원~' } },
      { id: 'lb-5', name: 'rainbow™ Multi-Layer(6-Layer)', image: `${P}/rainbow-multilayer.jpg`, price: { final: '79,800원~' } },
      { id: 'lb-6', name: 'rainbow™ Shade', image: `${P}/rainbow-shade.jpg`, price: { final: '60,000원~' } },
      // ↓ 샘플
      { id: 'lb-7', name: 'rainbow™ Coloring Liquid', image: `${P}/rainbow-coloring.jpg`, price: { final: '33,000원' } },
      { id: 'lb-8', name: 'Tissue Level Ti-Blank', image: `${P}/tl-ti-blank.jpg`, price: { final: '27,500원' } },
      { id: 'lb-9', name: 'Bone Level Ti-Blank', image: `${P}/bl-ti-blank.jpg`, price: { final: '27,500원' } },
      { id: 'lb-10', name: 'Super Line Ti-Blank', image: `${P}/sl-ti-blank.jpg`, price: { final: '29,700원' } },
    ],
  },
  {
    id: 'care',
    title: '구강/피부케어',
    products: [
      { id: 'cr-1', name: 'SONIQ Electric Toothbrush', image: `${P}/soniq-toothbrush.jpg`, price: { final: '42,000원~' } },
      { id: 'cr-2', name: 'SONIQ Electric Toothbrush Head (4p)', image: `${P}/soniq-head.jpg`, price: { final: '19,800원' } },
      { id: 'cr-3', name: 'Bright Toothbrush', image: `${P}/bright-toothbrush.jpg`, price: { final: '17,600원' } },
      { id: 'cr-4', name: 'Bright Toothbrush Head (2p)', image: `${P}/bright-toothbrush-head.jpg`, price: { final: '7,700원' } },
      { id: 'cr-5', name: 'bright Implant Care', image: `${P}/bright-implant-care.jpg`, price: { final: '89,000원' } },
      { id: 'cr-6', name: 'Bright Emulsion', image: `${P}/bright-emulsion.jpg`, price: { final: '20,000원' } },
      // ↓ 샘플
      { id: 'cr-7', name: 'Sinavero NAD+ Toner Mist', image: `${P}/sinavero.jpg`, price: { final: '14,000원' } },
      { id: 'cr-8', name: 'Bright Oral-Pack', image: `${P}/oral-pack.jpg`, price: { final: '42,000원' } },
    ],
  },
  {
    id: 'equipment',
    title: '장비',
    products: [
      { id: 'eq-1', name: 'Shining3D Aoralscan Elite Wireless', image: `${P}/aoralscan-elite.jpg`, price: { final: '19,000,000원' } },
      { id: 'eq-2', name: 'bright Motor Driver', image: `${P}/motor-driver.jpg`, price: { final: '2,100,000원' } },
      { id: 'eq-3', name: 'iCT injection 3rd', image: `${P}/ict-injection.jpg`, price: { final: '600,000원' } },
      { id: 'eq-4', name: 'Bluemoon', image: `${P}/bluemoon.jpg`, price: { final: '770,000원' } },
      { id: 'eq-5', name: 'The Trust', image: `${P}/the-trust.jpg`, price: { final: '1,100,000원' } },
      { id: 'eq-6', name: 'Painless', image: `${P}/painless.jpg`, price: { final: '75,000원' } },
      // ↓ 샘플
      { id: 'eq-7', name: 'Elite Wireless (IOS+Cart+Notebook)', image: `${P}/elite-wireless.jpg`, price: { final: '200,000원~' } },
    ],
  },
  {
    id: 'medicine',
    title: '의약품',
    // Figma에도 두 상품이 세 번씩 번갈아 들어가 있습니다.
    products: [1, 2, 3].flatMap((n) => [
      { id: `md-lido-${n}`, name: '2% Lidocaine HCI & Epinephrin Inj.', image: `${P}/lidocaine.jpg`, price: { final: '17,800원' } },
      { id: `md-pdrn-${n}`, name: '브라이트 피디알엔주 (PDRN 3ml)/10바이알', image: `${P}/pdrn.jpg`, price: { final: '57,000원' } },
    ]),
  },
  {
    id: 'living',
    title: '생활/가전',
    products: [
      { id: 'lv-1', name: '이튼케어 구강 PDRN', image: `${P}/eatoncare-pdrn.jpg`, price: { final: '44,000원' } },
      { id: 'lv-2', name: '아큐닉 BP600P 자동 전자 혈압계 (프린터 포함)', image: `${P}/acunic-bp600.jpg`, price: { final: '1,400,000원' } },
      { id: 'lv-3', name: '아큐닉 BP600 자동 전자 혈압계 (프린터 불포함)', image: `${P}/acunic-bp600.jpg`, price: { final: '1,300,000원' } },
      { id: 'lv-4', name: '자동혈압계 BPBIO 320n (고정형)', image: `${P}/bpbio-320n.jpg`, price: { final: '1,200,000원' } },
      { id: 'lv-5', name: '붐케어 적외선 피부 체온계 (BC-03)', image: `${P}/boomcare-bc03.jpg`, price: { final: '82,000원' } },
      { id: 'lv-6', name: '이지랩 압박 스타킹 허벅지형', image: `${P}/easylab-stocking.jpg`, price: { final: '29,000원' } },
    ],
  },
];

export const mondaySeminarProducts: Product[] = [
  { id: 'ms-1', name: 'Collagen Graft x1D', image: `${P}/collagen-graft-x1d.png`, price: { final: '21,000원~' } },
  { id: 'ms-2', name: 'Collagen Graft x2D', image: `${P}/collagen-graft-x2d.png`, price: { final: '81,000원~' } },
  { id: 'ms-3', name: 'Osteon™ Xeno collagen', image: `${P}/osteon-xeno-collagen.png`, price: { final: '32,000원~' } },
];
