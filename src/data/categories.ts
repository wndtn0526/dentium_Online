/**
 * LNB 카테고리 트리
 *  - 1 · 2Depth : LNB 사이드바
 *  - 3 · 4Depth : 2Depth 호버 시 노출되는 패널 (Bold 로 Depth 구분)
 *  - 3Depth 가 없는 2Depth 는 4Depth 를 바로 가집니다(items) — 패널 제목은 2Depth 이름
 *
 * [실데이터] Figma 브레드크럼 패널에 정의된 항목
 *   1Depth 목록 전체, 임플란트 > SuperLine Ⅱ / Implantium Ⅱ / Bright Implant,
 *   Bright Implant > Tissue Level · Bone Level > Fixture · Abutment · Component · Overdenture,
 *   SuperLine Ⅱ > (3Depth 없음) > Fixture · Abutment · Component · Overdenture
 * [샘플] 그 외 2 · 3 · 4Depth 는 화면 확인용 샘플입니다. 실제 카테고리 API 로 교체하세요.
 */

import { productHref } from '../router';

export type Depth4 = { id: string; label: string; /** 상세 화면이 있는 항목 */ href?: string };
export type Depth3 = { id: string; label: string; children?: Depth4[] };
/**
 * 2Depth — 3Depth(children) 또는, 중간 Depth 가 없으면 4Depth(items)를 바로 가집니다.
 * items 를 쓰면 패널에서 2Depth 이름(panelTitle)을 제목으로 두고 그 아래에 4Depth 를 나열합니다.
 */
export type Depth2 = {
  id: string;
  label: string;
  /** 패널 제목 (없으면 label) */
  panelTitle?: string;
} & ({ children: Depth3[]; items?: never } | { items: Depth4[]; children?: never });
export type Depth1 = { id: string; label: string; children: Depth2[] };

const leaf = (prefix: string, labels: string[]): Depth4[] =>
  labels.map((label, i) => ({ id: `${prefix}-${i}`, label }));

const implantParts = ['Fixture', 'Abutment', 'Component', 'Overdenture'];

export const categories: Depth1[] = [
  {
    id: 'implant',
    label: '임플란트',
    children: [
      {
        id: 'superline',
        label: 'SuperLine Ⅱ',
        // 중간(3)Depth 없이 4Depth 로 바로 이동 (Figma panelContent 2848:13976)
        // 패널 제목은 2Depth 이름 그대로(Figma 2848:13976 「SuperLine ll」)
        // Fixture → 상품 상세(Figma 2946:33704)
        items: leaf('sl', implantParts).map((d4) => (d4.label === 'Fixture' ? { ...d4, href: productHref('superline-2-fixture') } : d4)),
      },
      {
        id: 'implantium',
        label: 'Implantium Ⅱ',
        // [샘플]
        children: [
          { id: 'im-fx', label: 'Fixture', children: leaf('im-fx', ['Standard', 'Short', 'Narrow']) },
          { id: 'im-pr', label: 'Prosthetics', children: leaf('im-pr', ['Abutment', 'Component', 'Overdenture']) },
          { id: 'im-kit', label: 'Surgical Kit' },
          { id: 'im-inst', label: 'Instrument' },
        ],
      },
      {
        id: 'bright',
        label: 'Bright Implant',
        children: [
          { id: 'br-tl', label: 'Tissue Level', children: leaf('br-tl', implantParts) },
          { id: 'br-bl', label: 'Bone Level', children: leaf('br-bl', implantParts) },
        ],
      },
    ],
  },
  // ---------- 이하 2Depth 이하는 [샘플] ----------
  {
    id: 'regeneration',
    label: '리제너레이션',
    children: [
      {
        id: 'rg-bone',
        label: '골이식재',
        children: [
          { id: 'rg-bone-x', label: 'Xenograft', children: leaf('rg-bone-x', ['OSTEON™ Xeno', 'OSTEON™ Xeno Collagen']) },
          { id: 'rg-bone-s', label: 'Synthetic', children: leaf('rg-bone-s', ['OSTEON™ 3', 'OSTEON™ 3 Collagen']) },
          { id: 'rg-bone-c', label: 'Collagen Graft' },
        ],
      },
      { id: 'rg-mem', label: '멤브레인', children: [{ id: 'rg-mem-h', label: 'Collagen Membrane Hard' }, { id: 'rg-mem-s', label: 'Collagen Membrane Soft' }] },
    ],
  },
  {
    id: 'material',
    label: '외부상품 치과재료',
    children: [
      {
        id: 'mt-resin',
        label: '레진 · 접착',
        children: [
          { id: 'mt-flow', label: 'Flowable', children: leaf('mt-flow', ['High Flow', 'Low Flow', 'Bulk Flow']) },
          { id: 'mt-bond', label: 'Bonding' },
          { id: 'mt-core', label: 'Core' },
        ],
      },
      { id: 'mt-imp', label: '인상재', children: [{ id: 'mt-imp-p', label: '퍼티 인상재' }, { id: 'mt-imp-s', label: '실리콘 인상재' }] },
      { id: 'mt-hyg', label: '위생용품', children: [{ id: 'mt-hyg-g', label: '글러브' }, { id: 'mt-hyg-m', label: '마스크' }] },
    ],
  },
  {
    id: 'lab',
    label: '기공',
    children: [
      { id: 'lab-cad', label: 'CAD/CAM', children: [{ id: 'lab-cad-b', label: 'Block', children: leaf('lab-cad-b', ['Zirconia', 'PMMA']) }, { id: 'lab-cad-t', label: 'Ti-Base' }] },
    ],
  },
  { id: 'care', label: '구강/피부케어', children: [{ id: 'care-oral', label: '구강케어', children: [{ id: 'care-oral-1', label: '칫솔' }, { id: 'care-oral-2', label: '치약' }] }] },
  { id: 'equipment', label: '장비', children: [{ id: 'eq-ct', label: 'CT', children: [{ id: 'eq-ct-1', label: 'Bright CT' }] }, { id: 'eq-ios', label: 'IOS', children: [{ id: 'eq-ios-1', label: 'Scanner' }] }] },
  { id: 'medicine', label: '의약품', children: [{ id: 'md-1', label: '마취제', children: [{ id: 'md-1-1', label: '국소마취제' }] }] },
  { id: 'living', label: '생활/가전', children: [{ id: 'lv-1', label: '생활용품', children: [{ id: 'lv-1-1', label: '주방' }, { id: 'lv-1-2', label: '욕실' }] }] },
  { id: '3dviewer', label: 'Dentium 3Dviewer', children: [{ id: '3d-1', label: '소프트웨어', children: [{ id: '3d-1-1', label: '라이선스' }] }] },
];

/** 패널 우측 추천 카드 */
export const featuredPromotion = {
  eyebrow: '덴티움몰 픽스처 패키지 할인 프로모션',
  title: 'Tissue Level Fixture',
  cta: '프로모션 바로가기',
};
