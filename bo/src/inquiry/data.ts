import { useSyncExternalStore } from 'react';
import { formatDate, nowStamp, uid } from '../data';

/* ==========================================================================
   문의 — 견적 문의 · 제품 Q&A의 예시 데이터와 상태. 목업이라 새로고침하면 처음으로 돌아갑니다.
   ========================================================================== */

/** 지금 쓰는 사람 — 상담 기록 '수정'은 본인 기록에만 보입니다 */
export const ME = '김프로';

/* ---------- 담당 PM — 문의 제품의 카테고리마다 한 명 ---------- */
export type PmCategory = 'implant' | 'regen' | 'material' | 'equip';
export const PMS: readonly { id: PmCategory; label: string; email: string }[] = [
  { id: 'implant', label: '브라이트 임플란트', email: 'pm.implant@dentium.com' },
  { id: 'regen', label: '리제너레이션', email: 'pm.regen@dentium.com' },
  { id: 'material', label: '치과재료', email: 'pm.material@dentium.com' },
  { id: 'equip', label: '장비', email: 'pm.equip@dentium.com' },
];
/** '카테고리 · 이메일' — 직접 넣은 이메일은 이메일만 */
export const pmLabel = (email: string) => {
  const pm = PMS.find((p) => p.email === email);
  return pm ? `${pm.label} · ${pm.email}` : email;
};

/* ---------- 견적 문의 ---------- */
export type QuoteState = 'wait' | 'done';
export const quoteStateLabel: Record<QuoteState, string> = { wait: '회신 대기', done: '회신 완료' };
export type Way = 'call' | 'mail' | 'visit';
export const wayLabel: Record<Way, string> = { call: '전화', mail: '이메일', visit: '방문' };

export type QuoteItem = { name: string; spec: string; code: string; qty: number; category: PmCategory };
/** at — 'YYYY-MM-DD HH:mm', 지난 날짜로 넣은 기록은 날짜만 */
export type Consult = { id: string; at: string; way: Way; text: string; who: string };
export type Sent = { id: string; at: string; auto: boolean; to: string[] };
export type QuoteLog = { id: string; at: string; kind: '접수' | '상담 기록 등록' | '상담 기록 수정' | '상태 변경' | 'PM 전달'; who: string; text: string };
export type Quote = {
  no: number;
  at: string;
  clinic: string;
  person: string;
  email: string;
  phone: string;
  agreed: boolean;
  request: string;
  items: QuoteItem[];
  state: QuoteState;
  /** 담당 PM 칸에 들어 있는 이메일 */
  pms: string[];
  consults: Consult[];
  sent: Sent[];
  logs: QuoteLog[];
};

export const itemsText = (q: Quote) => (q.items.length > 1 ? `${q.items[0].name} 외 ${q.items.length - 1}개` : q.items[0].name);
export const specText = (i: QuoteItem) => `${i.spec} · ${i.code}`;
export const sentTo = (q: Quote) => new Set(q.sent.flatMap((s) => s.to));
/** 접수할 때 시스템이 자동으로 보낸 PM */
export const autoSentTo = (q: Quote) => new Set(q.sent.filter((s) => s.auto).flatMap((s) => s.to));

const GOODS: readonly QuoteItem[] = [
  { name: 'Bone Level Fixture', spec: 'Ø4.0 × 10 mm', code: 'BLF4010', qty: 20, category: 'implant' },
  { name: 'OSTEON™ Xeno', spec: '0.5 g', code: 'OX05', qty: 5, category: 'regen' },
  { name: 'Collagen Membrane Soft', spec: '15 × 20 mm', code: 'CMS1520', qty: 10, category: 'regen' },
  { name: 'Tissue Level Fixture', spec: 'Ø4.5 × 8 mm', code: 'TLF4508', qty: 10, category: 'implant' },
  { name: 'Bright Bond Universal', spec: '5 ml', code: 'BBU05', qty: 3, category: 'material' },
  { name: 'Bright Impress Putty', spec: '300 ml × 2', code: 'BIP300', qty: 4, category: 'material' },
  { name: 'bright CT', spec: '표준형', code: 'BCT01', qty: 1, category: 'equip' },
];
const pick = (...idx: number[]) => idx.map((i) => GOODS[i]);

const daysBefore = (key: string, n: number) => {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - n));
  return t.toISOString().slice(0, 10);
};

type Seed = { no: number; at: string; clinic: string; person?: string; email?: string; request?: string; items: QuoteItem[]; state: QuoteState };

function build({ no, at, clinic, person = '문의자 명', email = `test${String(120 - no).padStart(2, '0')}@example.com`, request = '문의 내용', items, state }: Seed): Quote {
  const to = PMS.filter((p) => items.some((i) => i.category === p.id)).map((p) => p.email);
  const logs: QuoteLog[] = [{ id: uid('log'), at, kind: '접수', who: '-', text: 'FO 견적 문의 접수' }];
  const consults: Consult[] = [];
  if (state === 'done') {
    const day = at.slice(0, 10);
    consults.push({ id: uid('con'), at: `${day} 18:10`, way: 'mail', text: '견적서를 메일로 보냈습니다.', who: ME });
    logs.unshift(
      { id: uid('log'), at: `${day} 18:20`, kind: '상태 변경', who: ME, text: '회신 대기 → 회신 완료' },
      { id: uid('log'), at: `${day} 18:12`, kind: '상담 기록 등록', who: ME, text: `이메일 · ${formatDate(`${day} 18:10`)}` },
    );
  }
  return { no, at, clinic, person, email, phone: '03-0000-0000', agreed: true, request, items, state, pms: to, consults, sent: [{ id: uid('sent'), at, auto: true, to }], logs };
}

/** 위 11건은 Figma 목록(40000068:16940) 순서, 그 아래는 쪽 이동을 볼 수 있게 채운 예시 */
const initialQuotes: Quote[] = [
  build({ no: 120, at: '2026-12-24 09:12', clinic: '브라이트 치과', person: '김브라이트', email: 'kim@example.com', request: '희망 납기는 1월 중순입니다. 사용 중인 시스템은 OOO 입니다. 견적과 함께 납기 가능 여부도 알려주세요.', items: pick(0, 1), state: 'wait' }),
  build({ no: 119, at: '2026-12-24 08:40', clinic: '치과명2', request: '', items: pick(1, 2, 4, 5), state: 'wait' }),
  build({ no: 118, at: '2026-12-23 17:05', clinic: '치과명3', items: pick(2), state: 'done' }),
  ...Array.from({ length: 117 }, (_, i) => {
    const no = 117 - i;
    const at = `${daysBefore('2026-12-22', i < 8 ? i : Math.round(8 + (i - 8) * 0.8))} 10:00`;
    const first = (i * 3) % GOODS.length;
    return build({ no, at, clinic: `치과명${i + 4}`, items: i % 2 ? pick(first) : pick(first, (first + 2) % GOODS.length), state: i % 31 === 13 ? 'wait' : 'done' });
  }),
];

/* ---------- 제품 Q&A ---------- */
export type QnaState = 'wait' | 'done';
export const qnaStateLabel: Record<QnaState, string> = { wait: '답변 대기', done: '답변 완료' };
/** 제품 이름 · 카테고리 · 사진은 제품 관리의 값을 씁니다 */
export type Qna = { id: string; productId: string; question: string; author: string; at: string; answer: string; visible: boolean };
export const qnaState = (q: Qna): QnaState => (q.answer.trim() ? 'done' : 'wait');

const QUESTIONS: readonly [productId: string, question: string][] = [
  ['osteon-xeno-collagen', 'OSTEON™ Xeno Collagen은 어떻게 보관하나요?'],
  ['bright-implant', 'Lab Analog는 두 타입 모두에 쓸 수 있나요?'],
  ['bright-implant', 'Ø3.0도 5 mm 길이가 있나요?'],
  ['bright-implant', '캡 색상은 무엇을 뜻하나요?'],
  ['bright-implant', '직경마다 플랫폼 크기가 다른가요?'],
  ['bright-implant', '보철 각도 차이는 어디까지 수복할 수 있나요?'],
  ['bright-implant', 'Bone Level과 Tissue Level은 연결 방식이 어떻게 다른가요?'],
  ['bright-implant', '품번은 어떻게 읽나요?'],
  ['osteon-xeno', '입자 크기는 몇 가지인가요?'],
  ['membrane-hard', '원하는 크기로 잘라 쓸 수 있나요?'],
  ['membrane-soft', 'Hard와 Soft는 어떻게 다른가요?'],
  ['graft-x2d', '규격별 용량이 궁금합니다.'],
  ['graft-x1d', 'x1D와 x2D의 차이가 무엇인가요?'],
  ['osteon-3', '용량별 포장 단위가 궁금합니다.'],
  ['hydrogel-sheet', '한 팩에 몇 장이 들어 있나요?'],
  ['oral-pack', '사용설명서는 어디에서 받을 수 있나요?'],
  ['osteon-3-collagen', '블록 크기는 몇 가지인가요?'],
  ['osteon-xeno', '사용설명서를 일본어로 받을 수 있나요?'],
];
const initialQna: Qna[] = QUESTIONS.map(([productId, question], i) => ({
  id: String(QUESTIONS.length - i),
  productId,
  question,
  author: '[작성자]',
  at: `${daysBefore('2026-12-24', i)} 10:05`,
  answer: i < 2 ? '' : '답변 내용',
  visible: true,
}));

/* ---------- 저장소 ---------- */
type State = { quotes: Quote[]; qna: Qna[] };
let state: State = { quotes: initialQuotes, qna: initialQna };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
export function useInquiry<T>(pickState: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pickState(state),
  );
}

const patchQuote = (no: number, fn: (q: Quote) => Partial<Quote>) => set({ quotes: state.quotes.map((q) => (q.no === no ? { ...q, ...fn(q) } : q)) });
const log = (kind: QuoteLog['kind'], text: string): QuoteLog => ({ id: uid('log'), at: nowStamp(), kind, who: ME, text });
const newestFirst = (list: Consult[]) => [...list].sort((a, b) => b.at.localeCompare(a.at));

export function setQuoteState(nos: number[], next: QuoteState) {
  set({
    quotes: state.quotes.map((q) =>
      nos.includes(q.no) && q.state !== next ? { ...q, state: next, logs: [log('상태 변경', `${quoteStateLabel[q.state]} → ${quoteStateLabel[next]}`), ...q.logs] } : q,
    ),
  });
}

export function addConsult(no: number, c: Pick<Consult, 'at' | 'way' | 'text'>) {
  patchQuote(no, (q) => ({
    consults: newestFirst([{ ...c, id: uid('con'), who: ME }, ...q.consults]),
    logs: [log('상담 기록 등록', `${wayLabel[c.way]} · ${formatDate(c.at)}`), ...q.logs],
  }));
}

/** 바뀐 칸 이름만 변경 이력에 남깁니다 */
export function editConsult(no: number, id: string, next: Pick<Consult, 'at' | 'way' | 'text'>) {
  patchQuote(no, (q) => {
    const old = q.consults.find((c) => c.id === id);
    if (!old) return {};
    const what = [old.at !== next.at && '상담일시', old.way !== next.way && '상담 방식', old.text !== next.text && '상담 내용'].filter(Boolean).join(' · ');
    if (!what) return {};
    return { consults: newestFirst(q.consults.map((c) => (c.id === id ? { ...c, ...next } : c))), logs: [log('상담 기록 수정', `${what} 수정`), ...q.logs] };
  });
}

export const setQuotePms = (no: number, pms: string[]) => patchQuote(no, () => ({ pms }));

/** 재발송 — 새로 등록한 PM에게만 */
export function sendToPms(no: number, to: string[]) {
  patchQuote(no, (q) => ({
    sent: [{ id: uid('sent'), at: nowStamp(), auto: false, to }, ...q.sent],
    logs: [log('PM 전달', `다시 전달 · ${to.join(', ')}`), ...q.logs],
  }));
}

export const updateQna = (id: string, patch: Partial<Qna>) => set({ qna: state.qna.map((q) => (q.id === id ? { ...q, ...patch } : q)) });
export const removeQna = (id: string) => set({ qna: state.qna.filter((q) => q.id !== id) });
