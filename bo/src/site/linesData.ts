import { fileKindLabel, fixtureSpecs, hasSheet, langLabel, noSheet, uid, type Attachment, type Lang, type Product, type SpecSheet } from '../data';

/**
 * 주력 라인 — Figma 3639:96498(채움) · 3808:24073(타입 없음) · 3808:26704(새 타입)
 * 글자는 언어마다 따로, 이미지 · 규격표 · 구성 제품 · 관련 자료는 언어와 상관없이 하나입니다.
 */
export type L10n = Record<Lang, string>;
export const l10n = (ja = '', en = '', ko = ''): L10n => ({ ja, en, ko });
/** 그 언어로 쓴 글자가 없으면 대표 언어(日本語) */
export const say = (t: L10n, lang: Lang = 'ja') => t[lang].trim() || t.ja.trim();

export type LineFeature = { id: string; title: L10n; desc: L10n };
/** 관련 자료 — 제품에 올린 자료는 id가 `${제품 id}/${파일 id}`, 여기에서 직접 올린 자료는 own에 내용이 있습니다 */
export type LineDoc = { id: string; own?: Attachment };
export type LineType = {
  id: string;
  name: L10n;
  desc: L10n;
  image: string | null;
  /** 규격 요약 3줄 — 이름 · 값 */
  summary: { name: L10n; value: L10n }[];
  features: LineFeature[];
  sheet: SpecSheet;
  /** 표 오른쪽 위 · 아래 문구 */
  noteTop: L10n;
  noteBottom: L10n;
  products: string[];
  docs: LineDoc[];
};
export type Line = { id: string; name: L10n; oneLine: L10n; visible: boolean; types: LineType[] };

const summary = (...xs: [string, string][]) => Array.from({ length: 3 }, (_, i) => ({ name: l10n(xs[i]?.[0]), value: l10n(xs[i]?.[1]) }));
export const blankFeature = (): LineFeature => ({ id: uid('ft'), title: l10n(), desc: l10n() });
export const blankType = (): LineType => ({
  id: uid('type'), name: l10n(), desc: l10n(), image: null, summary: summary(), features: [blankFeature()], sheet: noSheet(), noteTop: l10n(), noteBottom: l10n(), products: [], docs: [],
});
export const typeName = (t: LineType, lang?: Lang) => say(t.name, lang) || '새 타입';
export const typeNames = (l: Line, lang?: Lang) => l.types.map((t) => typeName(t, lang)).join(' · ');

/** 저장할 때 빠진 필수값 — 대표 언어(日本語)만 봅니다. 앞에서부터 하나씩 안내합니다. */
export type LineProblem = { key: string; typeId?: string; text: string };
export function lineProblems(l: Line): LineProblem[] {
  const out: LineProblem[] = [];
  const need = (ok: boolean, key: string, text: string, typeId?: string) => void (ok || out.push({ key, text, typeId }));
  need(!!l.name.ja.trim(), 'name', '라인 이름을 입력해 주세요');
  need(!!l.oneLine.ja.trim(), 'oneLine', '한 줄 소개를 입력해 주세요');
  for (const t of l.types) {
    need(!!t.image, 'image', '대표 이미지를 올려 주세요', t.id);
    need(!!t.name.ja.trim(), 'typeName', '타입 이름을 입력해 주세요', t.id);
    need(!!t.desc.ja.trim(), 'desc', '타입 소개 문구를 입력해 주세요', t.id);
    need(t.summary.some((s) => s.name.ja.trim() && s.value.ja.trim()), 'summary', '규격 요약을 한 줄 이상 입력해 주세요', t.id);
    if (hasSheet(t.sheet)) {
      need(!!t.noteTop.ja.trim(), 'noteTop', '표 오른쪽 위 문구를 입력해 주세요', t.id);
      need(!!t.noteBottom.ja.trim(), 'noteBottom', '표 아래 문구를 입력해 주세요', t.id);
    }
  }
  return out;
}

/** 화면에 그릴 자료 한 줄 — 제품이나 파일이 지워졌으면 null */
export type DocView = { id: string; own: boolean; kind: string; title: string; lang: string; rev: string; fileName: string; place: string };
export function docView(d: LineDoc, products: Product[]): DocView | null {
  const [pid, fid] = d.id.split('/');
  const p = d.own ? undefined : products.find((x) => x.id === pid);
  const f = d.own ?? p?.files.find((x) => x.id === fid);
  if (!f) return null;
  return { id: d.id, own: !!d.own, kind: fileKindLabel(f.kind), title: f.title || f.fileName, lang: langLabel[f.lang], rev: f.rev, fileName: f.fileName, place: p?.name ?? '직접 업로드' };
}

const fixtureImg = 'assets/products/im-fixture.png';
const feature = (title: string, ...desc: string[]): LineFeature => ({ id: uid('ft'), title: l10n(title), desc: l10n(desc.join('\n')) });

export const initialLines = (): Line[] => [
  {
    id: 'ln-bright', name: l10n('bright Implant'), oneLine: l10n('Bone Level과 Tissue Level, 증례에 맞춰 선택하세요.'), visible: true,
    types: [
      {
        id: 'ty-bone', name: l10n('Bone Level'), image: fixtureImg,
        desc: l10n('3.7 mm Deep Connection과 10° Taper Fit으로 보철을 견고하게 체결하는 타입입니다.'),
        summary: summary(['연결 방식', '10° Taper · 3.7 mm Deep'], ['직경', 'Ø3.0 – 6.0 (6종)'], ['길이', '5 – 15 mm (6종)']),
        features: [
          feature('One Prosthetic Connection', '보철 옵션 선택 및 과정 간소화', '보철 재고 관리 간소화'),
          feature('Deep Connection', '3.7 mm 깊이와 10° Taper Fit으로 견고한 보철 체결', '넓은 Fixture–Abutment 접촉 면적', '반복 하중에서 보철 안정성 확보'),
          feature('Dome Shaped Body', 'Cancellous Bone과의 접촉 면적 증가', '골유착에 유리한 환경 형성', '효과적인 Marginal Bone 보존'),
          feature('Long Cutting Edge', 'Full Self-Tapping을 통한 식립 편의성 향상', '식립 시 발생한 Bone Chip 유지', '혈액 유입을 위한 공간 확보'),
          feature('Deep & Engaging Threads', 'Soft Bone, 발치 즉시에서도 안정적인 식립', '넓은 골 접촉 면적으로 초기 고정력 확보에 유리', 'BIC 증가로 2차 고정력 향상', '골질에 따른 식립감 편차 감소'),
        ],
        sheet: fixtureSpecs().specSheet, noteTop: l10n('단위 mm'), noteBottom: l10n('품번 체계 안내'),
        products: ['bright-implant', 'osteon-xeno', 'membrane-hard'],
        docs: [
          { id: 'bright-implant/f2' },
          { id: 'osteon-xeno/f2' },
          { id: 'own-protocol', own: { id: 'own-protocol', kind: 'protocol', title: '수술 프로토콜', lang: 'ja', rev: '25.12', fileName: 'bright_BL_Protocol_JA.pdf' } },
        ],
      },
      {
        id: 'ty-tissue', name: l10n('Tissue Level'), image: fixtureImg, desc: l10n('Tissue Level 소개 문구'),
        summary: summary(['연결 방식', '연결 방식 값'], ['직경', '직경 값'], ['길이', '길이 값']),
        features: [feature('특징 1', '설명')],
        sheet: noSheet(), noteTop: l10n(), noteBottom: l10n(), products: ['bright-implant'], docs: [],
      },
    ],
  },
  {
    id: 'ln-2', name: l10n('주력 라인명2'), oneLine: l10n('주력 라인명2 한 줄 소개'), visible: true,
    types: [
      {
        ...blankType(), id: 'ty-a', name: l10n('타입A'), image: 'assets/products/osteon-xeno.png', desc: l10n('타입A 소개 문구'), summary: summary(['구분', 'Block'], ['용량', '0.25g – 2.0g (4종)']),
        features: [feature('특징 1', '설명')], products: ['osteon-xeno', 'osteon-xeno-collagen'],
      },
    ],
  },
  { id: 'ln-3', name: l10n('주력 라인명3'), oneLine: l10n(), visible: false, types: [] },
];
