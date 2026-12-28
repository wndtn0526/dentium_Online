/**
 * 일본법인 BO — 목업 데이터
 * Figma "[BO] 일본법인"(3287:62741)의 제품 목록 · 분류 화면에 나온 제품과 분류를 기준으로 만들었습니다.
 * 숫자(제품 수 · 상태별 개수 · 분류별 개수)는 Figma 값을 옮기지 않고 아래 데이터에서 계산합니다.
 */

export type Lang = 'ja' | 'en' | 'ko';
export const LANGS: readonly Lang[] = ['ja', 'en', 'ko'];
export const langCode: Record<Lang, string> = { ja: 'JA', en: 'EN', ko: 'KO' };
export const langLabel: Record<Lang, string> = { ja: '日本語', en: 'English', ko: '한국어' };

export type Status = 'public' | 'ready' | 'hidden';
export const STATUSES: readonly Status[] = ['public', 'ready', 'hidden'];
export const statusLabel: Record<Status, string> = { public: '공개', ready: '준비 중', hidden: '숨김' };

export type Names = Record<Lang, string>;

export type Category = {
  id: string;
  parentId: string | null;
  name: Names;
  /** 사이트에 표시 — 끄면 사이트 메뉴와 첫 화면에서 빠집니다. */
  visible: boolean;
  /** 분류 안에서 제품이 보이는 순서 (제품 id) */
  productOrder: string[];
};

export type Point = { id: string; title: string; desc: string };
export type Intro = { oneLine: string; features: string; points: Point[]; detailImage: string | null };
/** 규격 — 단계(직경 › 길이)마다 한 층인 트리. 품번은 맨 아래 단계에만 씁니다(단계를 더해도 위 층에 남아 있어, 다시 빼면 돌아옵니다). */
export type SpecNode = { id: string; name: string; code: string; children: SpecNode[] };
/** 규격 표 한 줄 — kind: 글자 · 색 + 글자 · 이미지 + 글자 · 한 칸으로 합치기(첫 칸 값만 씀) */
export type SheetRowKind = 'text' | 'color' | 'image' | 'merged';
export type SheetCell = { text: string; color?: string; image?: string };
export type SheetRow = { id: string; name: string; kind: SheetRowKind; cells: SheetCell[] };
/** 규격 표 — 머리 줄(head: 첫 칸, cols: 나머지 칸)과 줄들. 상세페이지에 그대로 나옵니다. */
export type SpecSheet = { head: string; cols: { id: string; name: string }[]; rows: SheetRow[] };
/** 자료 다운로드 한 줄 — Figma 3397:61569: 종류 · 자료명 · 언어 · 개정 · 파일 */
export type FileKind = 'ifu' | 'catalog' | 'protocol' | 'tech' | 'cert';
export const fileKinds: readonly { value: FileKind; label: string }[] = [
  { value: 'ifu', label: '사용설명서 (IFU)' },
  { value: 'catalog', label: '제품 카탈로그' },
  { value: 'tech', label: '기술 자료' },
  { value: 'cert', label: '인증서' },
];
/** 주력 라인에 직접 올리는 자료의 종류 — Figma 3805:19720 */
export const lineFileKinds: readonly { value: FileKind; label: string }[] = [fileKinds[0], fileKinds[1], { value: 'protocol', label: '수술 프로토콜' }];
export const fileKindLabel = (k: FileKind) => [...fileKinds, ...lineFileKinds].find((x) => x.value === k)?.label ?? '';
export type Attachment = { id: string; kind: FileKind; title: string; lang: Lang; rev: string; fileName: string };
export type Photo = { id: string; src: string };
export type HistoryEntry = { at: string; who: string; what: string };

export type Product = {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  vendor: string;
  status: Status;
  inquiries30d: number;
  updatedAt: string; // YYYY-MM-DD
  photos: Photo[];
  intro: Record<Lang, Intro>;
  /** 규격 단계 이름 — 빈 이름은 화면에 기본 이름(직경 · 길이)으로 보입니다. 단계가 없으면 품번은 code 하나 */
  specAxes: string[];
  specTree: SpecNode[];
  specSheet: SpecSheet;
  compatible: string[];
  files: Attachment[];
  views: number;
  qna: number;
  history: HistoryEntry[];
};

export const vendors = ['덴티움', '덴티움 재팬'] as const;

let seq = 0;
export const uid = (p = 'id') => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

const img = (f: string) => `assets/products/${f}`;
const emptyIntro = (): Intro => ({ oneLine: '', features: '', points: [], detailImage: null });

function intro(ja: Partial<Intro>, en?: Partial<Intro>, ko?: Partial<Intro>): Record<Lang, Intro> {
  return {
    ja: { ...emptyIntro(), ...ja },
    en: { ...emptyIntro(), ...(en ?? {}) },
    ko: { ...emptyIntro(), ...(ko ?? {}) },
  };
}

/** 단계 이름 — 비어 있으면 기본 이름 */
const AXIS_NAMES = ['직경', '길이'];
export const axisHint = (i: number) => AXIS_NAMES[i] ?? `${i + 1}단계`;
export const axisName = (axes: string[], i: number) => axes[i]?.trim() || axisHint(i);
export const specNode = (name: string, code = '', children: SpecNode[] = []): SpecNode => ({ id: uid('spec'), name, code, children });
/** 맨 아래 단계의 줄 — depth: 단계 수 */
export const specLeaves = (nodes: SpecNode[], depth: number): SpecNode[] => (depth <= 1 ? (depth === 1 ? nodes : []) : nodes.flatMap((n) => specLeaves(n.children, depth - 1)));

/** 예시 규격 — 항목 값의 조합을 앞에서부터 count개. 규격 표에도 같은 줄을 넣습니다. */
function specs(axes: string[], prefix: string, options: string[][], count: number): Pick<Product, 'specAxes' | 'specTree' | 'specSheet'> {
  const combos = options.reduce<string[][]>((acc, opts) => acc.flatMap((c) => opts.map((o) => [...c, o])), [[]]).slice(0, count);
  const tree: SpecNode[] = [];
  const rows = combos.map((values, i) => {
    const code = `${prefix}${String(i + 1).padStart(3, '0')}`;
    let level = tree;
    values.forEach((v, d) => {
      let n = level.find((x) => x.name === v);
      if (!n) level.push((n = specNode(v, d === values.length - 1 ? code : '')));
      level = n.children;
    });
    return { id: uid('row'), name: code, kind: 'text' as const, cells: values.map((text) => ({ text })) };
  });
  return { specAxes: axes, specTree: tree, specSheet: { head: '품번', cols: axes.map((name) => ({ id: uid('col'), name })), rows } };
}
export const noSheet = (): SpecSheet => ({ head: '', cols: [], rows: [] });
export const hasSheet = (s: SpecSheet) => s.cols.length > 0 || s.rows.length > 0;
/** '규격표 만들기'로 만든 처음 표 — Figma 3805:20696 (열 6개 · Cap Color는 색, Body Length는 한 칸) */
export const starterSheet = (): SpecSheet => {
  const colors = ['#e5e5e5', '#584400', '#0c5700', '#00458c', '#89001a', '#6e3500'];
  const row = (name: string, kind: SheetRowKind = 'text'): SheetRow => ({ id: uid('row'), name, kind, cells: colors.map((color) => (kind === 'color' ? { text: '', color } : { text: '' })) });
  return {
    head: 'Fixture',
    cols: colors.map(() => ({ id: uid('col'), name: '' })),
    rows: [row('Cap Color', 'color'), row('Platform Diameter'), row('Body Diameter'), row('Thread Depth'), row('Bevel Height'), row('Body Length', 'merged')],
  };
};

/** bright Implant — Figma 3397:61569(규격) · 3776:126869(규격 표)의 값 */
export const fixtureSpecs = (): Pick<Product, 'specAxes' | 'specTree' | 'specSheet'> => {
  const len = ['07 mm', '09 mm', '11 mm', '13 mm', '15 mm'];
  const codeOf = (dia: string, l: string) => `BFX${dia.replace(/\D/g, '')}${l.replace(' mm', '')}`;
  const group = (dia: string, lens: string[], missing = '') => specNode(dia, '', lens.map((l) => specNode(l, l === missing ? '' : codeOf(dia, l))));
  const row = (name: string, kind: SheetRowKind, cells: SheetCell[]): SheetRow => ({ id: uid('row'), name, kind, cells });
  const texts = (...xs: string[]) => xs.map((text) => ({ text }));
  return {
    specAxes: ['', ''],
    specTree: [group('Ø3.0', len), group('Ø3.5', ['07B mm', ...len], '15 mm'), ...['Ø4.0', 'Ø4.5', 'Ø5.0', 'Ø6.0'].map((d) => group(d, ['07B mm', ...len]))],
    specSheet: {
      head: 'Fixture',
      cols: ['Ø3.0', 'Ø3.5', 'Ø4.0', 'Ø4.5', 'Ø5.0', 'Ø6.0'].map((name) => ({ id: uid('col'), name })),
      rows: [
        row('Cap Color', 'color', [
          { text: 'Gray', color: '#e5e5e5' },
          { text: 'Yellow', color: '#584400' },
          { text: 'Green', color: '#0c5700' },
          { text: 'Blue', color: '#00458c' },
          { text: 'Red', color: '#89001a' },
          { text: 'Orange', color: '#6e3500' },
        ]),
        row('Platform Diameter', 'text', texts('Ø3.4', 'Ø3.5', 'Ø3.8', 'Ø4.3', 'Ø4.8', 'Ø6.0')),
        row('Body Diameter', 'text', texts('Ø3.2', 'Ø3.7', 'Ø4.0', 'Ø4.5', 'Ø5.0', 'Ø5.0')),
        row('Thread Depth', 'text', texts('Ø3.4', 'Ø3.5', 'Ø3.8', 'Ø4.3', 'Ø4.8', 'Ø6.0')),
        row('Bevel Height', 'text', texts('0.02', '0.02', '0.06', '0.2', '0.32', '0.66')),
        row('Body Length', 'merged', texts('5 · 7 · 9 · 11 · 13 · 15 (Ø3.0은 7 mm부터)', '', '', '', '', '')),
      ],
    },
  };
};

const hist = (what: string): HistoryEntry[] => [
  { at: '2026-12-18 16:42', who: '김프로', what },
  { at: '2026-12-11 10:05', who: '김프로', what: '규격표 수정' },
  { at: '2026-11-28 14:20', who: '이온라인', what: '제품 등록' },
];

export const initialCategories: Category[] = [
  { id: 'regen', parentId: null, name: { ja: 'リジェネレーション', en: 'Regeneration', ko: '리제너레이션' }, visible: true, productOrder: ['osteon-3', 'osteon-3-collagen'] },
  { id: 'membrane', parentId: 'regen', name: { ja: 'メンブレン', en: 'Membrane', ko: '멤브레인' }, visible: true, productOrder: ['membrane-hard', 'membrane-soft', 'graft-x1d', 'graft-x2d'] },
  { id: 'perio', parentId: 'regen', name: { ja: '歯周パック', en: 'Periodontal Pack', ko: '치주팩' }, visible: true, productOrder: ['oral-pack'] },
  { id: 'xeno', parentId: 'regen', name: { ja: '異種骨', en: 'Xenograft', ko: '이종골' }, visible: true, productOrder: ['osteon-xeno', 'osteon-xeno-collagen'] },
  { id: 'hydrogel', parentId: null, name: { ja: 'ハイドロゲルドレッシング', en: 'Hydrogel Dressing', ko: '하이드로겔 드레싱' }, visible: true, productOrder: ['hydrogel-sheet', 'hydrogel-gel'] },
  { id: 'filler', parentId: null, name: { ja: 'フィラー', en: 'Filler', ko: '필러' }, visible: true, productOrder: ['monalisa'] },
  { id: 'implant', parentId: null, name: { ja: 'インプラント', en: 'Implant', ko: '임플란트' }, visible: false, productOrder: ['bright-implant'] },
];

const xenoSpec = [['0.25g', '0.5g', '1.0g', '2.0g'], ['S (0.2–1.0mm)', 'L (1.0–2.0mm)']];

export const initialProducts: Product[] = [
  {
    id: 'oral-pack', code: 'BOP-100', name: 'Bright Oral-Pack', categoryId: 'perio', vendor: '덴티움', status: 'ready', inquiries30d: 0, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('oral-pack.jpg') }],
    intro: intro({ oneLine: '歯周パック / Periodontal Pack', features: '術後の創面を保護する歯周パック。' }, undefined, { oneLine: '치주팩 / Periodontal Pack' }),
    ...specs(['구분', '규격'], 'BOP-', [['Base', 'Catalyst'], ['50g']], 2), compatible: [], files: [], views: 214, qna: 0, history: hist('소개 문구 수정'),
  },
  {
    id: 'monalisa', code: 'MHF-010', name: 'MONALISA High Elastic Filler', categoryId: 'filler', vendor: '덴티움', status: 'ready', inquiries30d: 0, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('monalisa-ph.jpg') }],
    intro: intro({ oneLine: 'ヒアルロン酸フィラー / High Elastic Filler' }, undefined, { oneLine: '히알루론산 필러 / High Elastic Filler' }),
    ...specs(['구분', '규격'], 'MHF-', [['1.0mL'], ['1 syringe']], 1), compatible: [], files: [], views: 96, qna: 0, history: hist('사진 추가'),
  },
  {
    id: 'osteon-3', code: 'OS3-025', name: 'OSTEON™ 3', categoryId: 'regen', vendor: '덴티움', status: 'hidden', inquiries30d: 0, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('osteon-3.jpg') }],
    intro: intro({ oneLine: '合成骨 / Synthetic Bone Graft', features: 'HA 60% · β-TCP 40% の二相性リン酸カルシウム。' }, { oneLine: 'Synthetic Bone Graft' }, { oneLine: '합성골 / Synthetic Bone Graft' }),
    ...specs(['구분', '규격'], 'OS3-', xenoSpec, 6), compatible: ['membrane-hard'], files: [{ id: 'f1', kind: 'ifu', title: 'OSTEON™ 3 사용설명서', lang: 'ja', rev: '25.10', fileName: 'OSTEON3_IFU_JA.pdf' }], views: 402, qna: 2, history: hist('상태를 숨김으로 변경'),
  },
  {
    id: 'osteon-3-collagen', code: 'O3C-050', name: 'OSTEON™ 3 Collagen', categoryId: 'regen', vendor: '덴티움', status: 'hidden', inquiries30d: 0, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('osteon-3-collagen.png') }],
    intro: intro({ oneLine: 'コラーゲン合成骨 / Collagen Synthetic Bone' }, undefined, { oneLine: '콜라겐 합성골 / Collagen Synthetic Bone' }),
    ...specs(['구분', '규격'], 'O3C-', [['Block'], ['50mg', '100mg']], 2), compatible: [], files: [], views: 188, qna: 0, history: hist('상태를 숨김으로 변경'),
  },
  {
    id: 'bright-implant', code: 'BIM-SL', name: 'bright Implant', categoryId: 'implant', vendor: '덴티움', status: 'ready', inquiries30d: 12, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('im-fixture.png') }],
    intro: intro({ oneLine: 'インプラント / Implant System' }, { oneLine: 'Implant System' }, { oneLine: '임플란트 / Implant System' }),
    ...fixtureSpecs(), compatible: [], files: [{ id: 'f1', kind: 'ifu', title: 'Tissue Level 사용설명서', lang: 'ja', rev: '25.02', fileName: 'bright_TL_IFU_JA.pdf' }, { id: 'f2', kind: 'ifu', title: 'Bone Level 사용설명서', lang: 'ja', rev: '25.02', fileName: 'bright_BL_IFU_JA.pdf' }, { id: 'f3', kind: 'ifu', title: 'bright Implant IFU', lang: 'en', rev: '25.02', fileName: 'bright_IFU_EN.pdf' }], views: 1287, qna: 4, history: hist('규격표 수정'),
  },
  {
    id: 'osteon-xeno', code: 'OSX-025', name: 'OSTEON™ Xeno', categoryId: 'xeno', vendor: '덴티움', status: 'public', inquiries30d: 7, updatedAt: '2026-12-18',
    photos: ['osteon-xeno.png', 'osteon-xeno.png', 'osteon-xeno.png', 'osteon-xeno.png', 'osteon-xeno.png'].map((f, i) => ({ id: `p${i + 1}`, src: img(f) })),
   
    intro: intro(
      {
        oneLine: 'ウシ海綿骨 / Bovine Cancellous Bone',
        features: '高温焼成したウシ海綿骨。\n優れた骨伝導能と長期的な体積維持。',
        points: [
          { id: 'pt1', title: '体積維持', desc: 'ゆっくり吸収され、長期間スペースを保ちます。' },
          { id: 'pt2', title: '骨伝導', desc: '多孔構造が新生骨の足場になります。' },
          { id: 'pt3', title: '操作性', desc: '生理食塩水となじみ、塡入しやすい粒子です。' },
        ],
      },
      { oneLine: 'Bovine Cancellous Bone' },
      { oneLine: '소 해면골 / Bovine Cancellous Bone', features: '고온 소성한 소 해면골.\n뛰어난 골전도능과 장기적인 부피 유지.' },
    ),
    ...specs(['구분', '규격'], 'OSX-', xenoSpec, 8), compatible: ['membrane-hard', 'osteon-xeno-collagen'],
    files: [
      { id: 'f1', kind: 'ifu', title: 'OSTEON™ Xeno 사용설명서', lang: 'ja', rev: '25.12', fileName: 'OSTEON_Xeno_IFU_JA.pdf' },
      { id: 'f2', kind: 'catalog', title: 'OSTEON™ Xeno 카탈로그', lang: 'ja', rev: '25.12', fileName: 'OSTEON_Xeno_Catalog_JA.pdf' },
    ],
    views: 738, qna: 1, history: hist('소개 문구 수정'),
  },
  {
    id: 'membrane-hard', code: 'CMH-1520', name: 'Collagen Membrane Hard', categoryId: 'membrane', vendor: '덴티움', status: 'public', inquiries30d: 4, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('collagen-membrane-hard.png') }],
    intro: intro({ oneLine: 'コラーゲンメンブレン（ハード）', features: '形態保持に優れたクロスリンクコラーゲン膜。' }, undefined, { oneLine: '콜라겐 멤브레인 (하드)' }),
    ...specs(['구분', '규격'], 'CMH-', [['Hard'], ['15×20mm', '20×30mm', '30×40mm']], 3), compatible: ['osteon-xeno'], files: [{ id: 'f1', kind: 'ifu', title: 'Collagen Membrane 사용설명서', lang: 'ja', rev: '25.06', fileName: 'CollagenMembrane_IFU_JA.pdf' }], views: 512, qna: 1, history: hist('사진 순서 변경'),
  },
  {
    id: 'membrane-soft', code: 'CMS-1520', name: 'Collagen Membrane Soft', categoryId: 'membrane', vendor: '덴티움', status: 'public', inquiries30d: 2, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('collagen-membrane-soft.png') }],
    intro: intro({ oneLine: 'コラーゲンメンブレン（ソフト）' }, { oneLine: 'Collagen Membrane (Soft)' }, { oneLine: '콜라겐 멤브레인 (소프트)' }),
    ...specs(['구분', '규격'], 'CMS-', [['Soft'], ['15×20mm', '20×30mm']], 2), compatible: [], files: [], views: 344, qna: 0, history: hist('규격표 수정'),
  },
  {
    id: 'graft-x1d', code: 'CGX-1D', name: 'Collagen Graft x1D', categoryId: 'membrane', vendor: '덴티움', status: 'public', inquiries30d: 3, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('collagen-graft-x1d.png') }],
    intro: intro({ oneLine: 'コラーゲングラフト x1D' }, { oneLine: 'Collagen Graft x1D' }, { oneLine: '콜라겐 그래프트 x1D' }),
    ...specs(['구분', '규격'], 'CGX1-', [['x1D'], ['6×6×6mm', '8×8×8mm']], 2), compatible: [], files: [], views: 209, qna: 0, history: hist('소개 문구 수정'),
  },
  {
    id: 'graft-x2d', code: 'CGX-2D', name: 'Collagen Graft x2D', categoryId: 'membrane', vendor: '덴티움', status: 'public', inquiries30d: 5, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('collagen-graft-x2d.png') }],
    intro: intro({ oneLine: 'コラーゲングラフト x2D' }, { oneLine: 'Collagen Graft x2D' }, { oneLine: '콜라겐 그래프트 x2D' }),
    ...specs(['구분', '규격'], 'CGX2-', [['x2D'], ['6×6×12mm', '8×8×16mm']], 2), compatible: [], files: [{ id: 'f1', kind: 'ifu', title: 'Collagen Graft 사용설명서', lang: 'ja', rev: '25.04', fileName: 'CollagenGraft_IFU_JA.pdf' }], views: 231, qna: 1, history: hist('소개 문구 수정'),
  },
  {
    id: 'osteon-xeno-collagen', code: 'OXC-100', name: 'OSTEON™ Xeno Collagen', categoryId: 'xeno', vendor: '덴티움', status: 'public', inquiries30d: 6, updatedAt: '2026-12-18',
    photos: [{ id: 'p1', src: img('osteon-xeno-collagen.png') }],
    intro: intro({ oneLine: 'コラーゲン異種骨 / Collagen Xenograft' }, { oneLine: 'Collagen Xenograft' }, { oneLine: '콜라겐 이종골 / Collagen Xenograft' }),
    ...specs(['구분', '규격'], 'OXC-', [['Block'], ['100mg', '250mg']], 2), compatible: ['osteon-xeno'], files: [{ id: 'f1', kind: 'ifu', title: 'OSTEON™ Xeno Collagen 사용설명서', lang: 'ja', rev: '25.08', fileName: 'OSTEON_XenoCollagen_IFU_JA.pdf' }], views: 455, qna: 0, history: hist('규격표 수정'),
  },
  {
    id: 'hydrogel-sheet', code: 'BHD-S', name: 'Bright Hydrogel Dressing Sheet', categoryId: 'hydrogel', vendor: '덴티움', status: 'public', inquiries30d: 1, updatedAt: '2026-12-16',
    photos: [],
    intro: intro({ oneLine: 'ハイドロゲルシート / Hydrogel Sheet' }, undefined, { oneLine: '하이드로겔 시트 / Hydrogel Sheet' }),
    ...specs(['구분', '규격'], 'BHD-S', [['Sheet'], ['10 sheets']], 1), compatible: [], files: [{ id: 'f1', kind: 'ifu', title: 'Hydrogel Dressing 사용설명서', lang: 'ja', rev: '25.03', fileName: 'HydrogelDressing_IFU_JA.pdf' }], views: 77, qna: 0, history: hist('제품 등록'),
  },
  {
    id: 'hydrogel-gel', code: 'BHD-G', name: 'Bright Hydrogel Dressing Gel', categoryId: 'hydrogel', vendor: '덴티움', status: 'hidden', inquiries30d: 0, updatedAt: '2026-12-16',
    photos: [],
    intro: intro({ oneLine: 'ハイドロゲル / Hydrogel' }),
    specAxes: ['구분', '규격'], specTree: [], specSheet: noSheet(), compatible: [], files: [], views: 12, qna: 0, history: hist('제품 등록'),
  },
];

/** 입력 언어 — 한 줄 소개가 있으면 그 언어를 입력한 것으로 봅니다. */
export const hasLang = (p: Product, l: Lang) => p.intro[l].oneLine.trim() !== '' || p.intro[l].features.trim() !== '';

export function categoryPath(cats: Category[], id: string, lang: Lang | 'ko' = 'ko') {
  const c = cats.find((x) => x.id === id);
  if (!c) return '';
  const parent = c.parentId ? cats.find((x) => x.id === c.parentId) : null;
  return parent ? `${parent.name[lang]} › ${c.name[lang]}` : c.name[lang];
}

export const formatDate = (d: string) => d.replace(/-/g, '. ');
export const today = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
};
export const nowStamp = () => {
  const n = new Date();
  return `${today()} ${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
};

export function blankProduct(name: string, categoryId: string): Product {
  return {
    id: uid('prd'), code: '', name, categoryId, vendor: '덴티움', status: 'ready', inquiries30d: 0, updatedAt: today(),
    photos: [], intro: intro({}), specAxes: [], specTree: [], specSheet: noSheet(), compatible: [], files: [], views: 0, qna: 0,
    history: [{ at: nowStamp(), who: '김프로', what: '제품 등록' }],
  };
}

export function copyProduct(src: Product, name: string, categoryId: string): Product {
  const clone = structuredClone(src) as Product;
  return {
    ...clone, id: uid('prd'), name, categoryId, status: 'ready', inquiries30d: 0, updatedAt: today(), views: 0, qna: 0,
    history: [{ at: nowStamp(), who: '김프로', what: `${src.name}에서 복사해 등록` }],
  };
}
