import { useState, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { Divider } from '../../../src/components/ui/Divider';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { LANGS, langLabel, STATUSES, statusLabel, type Lang } from '../data';
import { go, href, type DashTab } from '../router';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { StatusChip } from '../ui/controls';
import { TitleHead } from './PageHead';
import './DashboardPage.css';

/**
 * 대시보드 — Figma "[일본몰_BO] 현황"(3459:7965)
 *  해야 할 일 3461:42022 · 통계 3468:45788
 *  [머리] 아래 한 줄: 왼쪽 본문(flex) | 세로 Divider | 오른쪽 요약 400 (pl 24)
 *  숫자는 목업이라 아래 데이터에 두고, 제품 현황만 제품 데이터에서 셉니다.
 */

const dashPages = [
  { id: 'todo', label: '해야 할 일', to: href.dashboard('todo') },
  { id: 'stats', label: '통계', to: href.dashboard('stats') },
] as const;

export function DashboardPage({ tab }: { tab: DashTab }) {
  return (
    <div className="bo-page bo-dash-page">
      <TitleHead crumbs={[{ label: '홈', href: href.home }, { label: '대시보드' }]} pages={dashPages} current={tab} />
      <div className="bo-dash">
        <div className="bo-dash__main">{tab === 'todo' ? <TodoMain /> : <StatsMain />}</div>
        <aside className="bo-dash__side" aria-label={tab === 'todo' ? '요약' : '언어 · 검색어 통계'}>
          {tab === 'todo' ? <TodoSide /> : <StatsSide />}
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   목업 데이터
   ========================================================================== */

type TodoKind = 'quote' | 'qna' | 'check' | 'lang';
const KINDS: readonly TodoKind[] = ['quote', 'qna', 'check', 'lang'];
const kindLabel: Record<TodoKind, string> = { quote: '견적 문의', qna: '제품 Q&A', check: '공개 전 점검', lang: '번역 미입력' };
/** 표 안 배지 글자 — Figma 그대로("견적문의"는 붙여 씀) */
const kindBadge: Record<TodoKind, string> = { quote: '견적문의', qna: '제품 Q&A', check: '공개 전 점검', lang: '번역 미입력' };
const kindTone: Record<TodoKind, 'green' | 'blue' | 'yellow' | 'gray'> = { quote: 'green', qna: 'blue', check: 'yellow', lang: 'gray' };

/** fresh: 아직 열어 보지 않은 할 일 — 제목 · 날짜 Text/Primary (열어 본 줄은 Text/Secondary) */
type Todo = { id: string; kind: TodoKind; title: string; sub: string; when: string; productId?: string; fresh?: boolean };
const quote = (id: string, when: string, fresh = false): Todo => ({ id, kind: 'quote', title: '[치과명] 견적 문의드립니다.', sub: 'OSTEON™ Xeno 외 3개', when, fresh });
const QNA_SUB = '질문내용 Text...질문내용 Text...질문내용 Text...';

/** 앞 10줄은 Figma 표 그대로, 뒤 2줄은 "전체보기"로 펼쳤을 때 보이는 줄 */
const TODOS: Todo[] = [
  quote('q1', '1시간 전', true),
  quote('q2', '2시간 전', true),
  quote('q3', '3시간 전', true),
  quote('q4', '4시간 전', true),
  { id: 'a1', kind: 'qna', title: 'OSTEON™ Xeno', sub: QNA_SUB, when: '7시간 전', productId: 'osteon-xeno' },
  quote('q5', '어제'),
  { id: 'a2', kind: 'qna', title: 'Collagen Membrane Hard', sub: QNA_SUB, when: '2일 전', productId: 'membrane-hard' },
  { id: 'c1', kind: 'check', title: 'Bright Oral-Pack', sub: '필수 항목 2개 남음 · 대표 이미지 · 규격', when: '2026. 12. 18', productId: 'oral-pack' },
  { id: 'c2', kind: 'check', title: 'bright Implant', sub: '필수 항목 1개 남음 · 일본어 소개 문구', when: '2026. 12. 18', productId: 'bright-implant' },
  { id: 'l1', kind: 'lang', title: 'MONALISA High Elastic Filler', sub: '영어 문구가 비어 있습니다', when: '2026. 12. 15', productId: 'monalisa' },
  { id: 'c3', kind: 'check', title: 'MONALISA High Elastic Filler', sub: '필수 항목 1개 남음 · 영어 소개 문구', when: '2026. 12. 15', productId: 'monalisa' },
  { id: 'l2', kind: 'lang', title: 'Bright Oral-Pack', sub: '영어 문구가 비어 있습니다', when: '2026. 12. 14', productId: 'oral-pack' },
];
const TODO_PAGE = 10;
/** 이번 방문에서 상세보기로 열어 본 할 일 (새로고침하면 처음으로) */
const opened = new Set<string>();

const CHANGES = [
  { id: 'h1', who: '김프로', initials: 'JD', what: "'OSTEON™ Xeno' 소개 문구를 수정했습니다", when: '1시간 전' },
  { id: 'h2', who: '김프로', initials: 'JD', what: "'Collagen Graft x2D' 상태를 공개로 바꿨습니다", when: '1시간 전' },
  { id: 'h3', who: '김프로', initials: 'JD', what: "'멤브레인' 제품 노출 순서를 바꿨습니다", when: '1시간 전' },
  { id: 'h4', who: '김프로', initials: 'JD', what: "분류 '치주팩'을 추가했습니다", when: '1시간 전' },
];

/** 최근 7일(12. 15 – 12. 21) · 이전 7일 — 방문 값은 Figma 그래프 점 위치에서 읽은 값 */
const DAYS = ['12. 15 (화)', '12. 16 (수)', '12. 17 (목)', '12. 18 (금)', '12. 19 (토)', '12. 20 (일)', '12. 21 (월)'];
type MetricId = 'visit' | 'view' | 'search' | 'quote';
type Metric = { id: MetricId; label: string; unit: string; cur: number[]; prev: number[]; delta: 'pct' | 'count' };
const METRICS: Metric[] = [
  { id: 'visit', label: '방문', unit: '회', cur: [212, 226, 238, 205, 96, 88, 219], prev: [190, 201, 214, 188, 82, 75, 196], delta: 'pct' },
  { id: 'view', label: '제품 조회', unit: '회', cur: [640, 690, 712, 615, 288, 264, 703], prev: [598, 632, 664, 574, 262, 241, 651], delta: 'pct' },
  { id: 'search', label: '검색', unit: '건', cur: [29, 31, 33, 28, 13, 12, 30], prev: [30, 32, 34, 29, 14, 12, 30], delta: 'pct' },
  { id: 'quote', label: '견적 문의', unit: '건', cur: [2, 1, 2, 1, 0, 0, 3], prev: [1, 2, 1, 1, 0, 0, 2], delta: 'count' },
];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const fmt = (n: number) => n.toLocaleString('ko-KR');
const deltaText = (m: Metric) => {
  const cur = sum(m.cur);
  const prev = sum(m.prev);
  const d = m.delta === 'count' ? cur - prev : Math.round(((cur - prev) / prev) * 100);
  return `${d > 0 ? '+' : d < 0 ? '-' : '±'}${Math.abs(d)}${m.delta === 'count' ? m.unit : '%'}`;
};

/** 최근 7일 방문 1,284회를 언어별로 */
const LANG_VISITS: Record<Lang, number> = { ja: 1066, en: 124, ko: 94 };
const TOP_KEYWORDS = [
  { word: '검색어 1', n: 34 },
  { word: '검색어 2', n: 27 },
  { word: '검색어 3', n: 19 },
  { word: '검색어 4', n: 12 },
  { word: '검색어 5', n: 8 },
];
const ZERO_KEYWORDS = [
  { word: '검색어 A', n: 5 },
  { word: '검색어 B', n: 3 },
  { word: '검색어 C', n: 2 },
  { word: '검색어 D', n: 1 },
];
/** 많이 본 제품 — 최근 7일 (견적 문의 합은 위 견적 문의 9건 안) */
const TOP_PRODUCTS = [
  { id: 'osteon-xeno', views: 1204, quotes: 4 },
  { id: 'graft-x2d', views: 862, quotes: 2 },
  { id: 'membrane-hard', views: 641, quotes: 1 },
  { id: 'graft-x1d', views: 498, quotes: 1 },
  { id: 'membrane-soft', views: 327, quotes: 0 },
];

/* ==========================================================================
   해야 할 일
   ========================================================================== */

function TodoMain() {
  const [kind, setKind] = useState<TodoKind | null>(null);
  const [all, setAll] = useState(false);
  const [, setOpenedCount] = useState(0);
  const rows = kind ? TODOS.filter((t) => t.kind === kind) : TODOS;
  const shown = all ? rows : rows.slice(0, TODO_PAGE);
  const pick = (k: TodoKind | null) => {
    setKind(k);
    setAll(false);
  };
  const open = (t: Todo) => {
    opened.add(t.id);
    setOpenedCount(opened.size);
    if (t.productId && (t.kind === 'check' || t.kind === 'lang')) go(href.edit(t.productId));
    else toast(`${kindLabel[t.kind]} 상세 화면은 시안에 아직 없어요`);
  };
  return (
    <>
      <section className="bo-dash__todo" aria-label="해야 할 일 목록">
        <div className="bo-dash__chips">
          <div className="bo-dash__chip-list">
            <StatusChip label="전체" count={TODOS.length} active={kind === null} tone="info" onClick={() => pick(null)} />
            {KINDS.map((k) => (
              <StatusChip key={k} label={kindLabel[k]} count={TODOS.filter((t) => t.kind === k).length} active={kind === k} tone={kindTone[k]} onClick={() => pick(kind === k ? null : k)} />
            ))}
          </div>
        </div>
        <div className="bo-dtable bo-dtable--todo" role="table" aria-label="해야 할 일">
          <div className="bo-dtable__row bo-dtable__row--head" role="row">
            <span className="bo-dtable__th t-label" role="columnheader">
              구분
            </span>
            <span className="bo-dtable__th t-label" role="columnheader">
              할 일
            </span>
            <span className="bo-dtable__th bo-dtable__th--end t-label" role="columnheader">
              날짜
            </span>
            <span className="bo-dtable__th bo-dtable__th--end t-label" role="columnheader">
              {!all && rows.length > TODO_PAGE ? (
                <button type="button" className="bo-dash__all t-label" onClick={() => setAll(true)} aria-label={`전체보기 — ${rows.length}개 모두 보기`}>
                  전체보기
                  <BoIcon name="chevron-right" size={16} />
                </button>
              ) : (
                <span className="bo-sr">상세보기</span>
              )}
            </span>
          </div>
          {shown.map((t) => (
            <div key={t.id} className={`bo-dtable__row ${t.fresh && !opened.has(t.id) ? 'is-fresh' : ''}`} role="row">
              <span className="bo-dtable__td" role="cell">
                <Badge tone={kindTone[t.kind]}>{kindBadge[t.kind]}</Badge>
              </span>
              <span className="bo-dtable__td bo-dash__task t-body" role="cell">
                <span className="bo-dash__task-title">{t.title}</span>
                <span className="bo-dash__task-sub">{t.sub}</span>
              </span>
              <span className="bo-dtable__td bo-dtable__td--end bo-dash__when-cell t-body" role="cell">
                {t.when}
              </span>
              <span className="bo-dtable__td bo-dtable__td--end" role="cell">
                <Button variant="ghost" size="sm" onClick={() => open(t)} aria-label={`${t.title} 상세보기`}>
                  상세보기
                </Button>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bo-dash__block" aria-labelledby="dash-changes">
        <h2 id="dash-changes" className="t-h2">
          최근 변경
        </h2>
        <ul className="bo-dash__changes">
          {CHANGES.map((c) => (
            <li key={c.id} className="bo-dash__change">
              <span className="bo-dash__who">
                <span className="bo-avatar-xs" aria-hidden>
                  {c.initials}
                </span>
                <span className="t-h4">{c.who}</span>
              </span>
              <span className="bo-dash__sub bo-dash__what t-body">{c.what}</span>
              <span className="bo-dash__sub bo-dash__when t-body">{c.when}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function TodoSide() {
  const products = useStore((s) => s.products);
  return (
    <>
      <SideGroup title="제품 현황" sub={`전체 ${products.length}개`}>
        {STATUSES.map((s) => (
          <ValueRow key={s} size="large" label={statusLabel[s]} value={`${products.filter((p) => p.status === s).length}개`} />
        ))}
      </SideGroup>
      <Divider className="bo-dash__rule" />
      <SideGroup title="최근 7일 통계">
        {METRICS.map((m) => (
          <ValueRow key={m.id} size="large" label={m.label} value={`${fmt(sum(m.cur))}${m.unit}`} />
        ))}
      </SideGroup>
      <Divider className="bo-dash__rule" />
      <ZeroKeywords size="large" />
    </>
  );
}

/* ==========================================================================
   통계
   ========================================================================== */

function StatsMain() {
  const [metricId, setMetricId] = useState<MetricId>('visit');
  const metric = METRICS.find((m) => m.id === metricId) ?? METRICS[0];
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  return (
    <>
      <div className="bo-dash__kpis" role="group" aria-label="최근 7일 지표 — 고르면 아래 그래프가 바뀝니다">
        {METRICS.map((m) => (
          <button key={m.id} type="button" className={`bo-kpi ${m.id === metricId ? 'is-selected' : ''}`} aria-pressed={m.id === metricId} onClick={() => setMetricId(m.id)}>
            <span className="bo-kpi__label t-body">{m.label}</span>
            <span className="bo-kpi__value t-h1">
              {fmt(sum(m.cur))}
              {m.unit}
            </span>
            <span className="bo-kpi__compare t-body">
              <span className="bo-kpi__prev">
                이전 7일 {fmt(sum(m.prev))}
                {m.unit}
              </span>
              <span>{deltaText(m)}</span>
            </span>
          </button>
        ))}
      </div>

      <section className="bo-dash__block bo-dash__chart-block" aria-labelledby="dash-chart">
        <div className="bo-chart__head">
          <h2 id="dash-chart" className="t-h2">
            최근 {metric.label}
          </h2>
          <div className="bo-chart__legend t-body" aria-hidden>
            <span className="bo-chart__key">
              <LegendLine />
              최근 7일
            </span>
            <span className="bo-chart__key">
              <LegendLine dashed />
              이전 7일
            </span>
          </div>
        </div>
        <LineChart metric={metric} />
      </section>

      <section className="bo-dash__block bo-dash__block--table" aria-labelledby="dash-top">
        <h2 id="dash-top" className="t-h2">
          많이 본 제품
        </h2>
        <div className="bo-dtable bo-dtable--top" role="table" aria-labelledby="dash-top">
          <div className="bo-dtable__row bo-dtable__row--head" role="row">
            {['순위', '제품', '카테고리'].map((h) => (
              <span key={h} className="bo-dtable__th t-label" role="columnheader">
                {h}
              </span>
            ))}
            {['제품 조회', '견적 문의'].map((h) => (
              <span key={h} className="bo-dtable__th bo-dtable__th--end t-label" role="columnheader">
                {h}
              </span>
            ))}
          </div>
          {TOP_PRODUCTS.map((t, i) => {
            const p = products.find((x) => x.id === t.id);
            if (!p) return null;
            const cat = categories.find((c) => c.id === p.categoryId);
            return (
              <div key={t.id} className="bo-dtable__row" role="row">
                <span className="bo-dtable__td t-body" role="cell">
                  {i + 1}
                </span>
                <span className="bo-dtable__td bo-dash__product t-body" role="cell">
                  <Thumbnail className="bo-thumb-32" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} />
                  <a className="bo-dash__product-name" href={href.edit(p.id)}>
                    {p.name}
                  </a>
                </span>
                <span className="bo-dtable__td bo-dash__cat t-body" role="cell">
                  {cat?.name.ko ?? '—'}
                </span>
                <span className="bo-dtable__td bo-dtable__td--end t-body" role="cell">
                  {fmt(t.views)}회
                </span>
                <span className="bo-dtable__td bo-dtable__td--end t-body" role="cell">
                  {t.quotes}건
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

function StatsSide() {
  const total = sum(Object.values(LANG_VISITS));
  return (
    <>
      <SideGroup title="언어별 방문">
        {LANGS.map((l) => {
          const pct = Math.round((LANG_VISITS[l] / total) * 100);
          return (
            <div key={l} className="bo-dash__lang">
              <div className="bo-dash__row t-body">
                <span className="bo-dash__label">{langLabel[l]}</span>
                <span className="bo-dash__lang-value">
                  <span className="bo-dash__pct">{pct}%</span>
                  <span className="t-h4">{fmt(LANG_VISITS[l])}회</span>
                </span>
              </div>
              <span className="bo-dash__bar" aria-hidden>
                <span style={{ width: `${(LANG_VISITS[l] / total) * 100}%` }} />
              </span>
            </div>
          );
        })}
      </SideGroup>
      <hr className="bo-dash__rule bo-dash__rule--raw" />
      <SideGroup title="많이 찾은 검색어">
        {TOP_KEYWORDS.map((k) => (
          <ValueRow key={k.word} label={k.word} value={`${k.n}회`} />
        ))}
      </SideGroup>
      <hr className="bo-dash__rule bo-dash__rule--raw" />
      <ZeroKeywords />
    </>
  );
}

/* ==========================================================================
   오른쪽 요약 조각
   ========================================================================== */

function SideGroup({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="bo-dash__group">
      <div className="bo-dash__group-head">
        <h2 className="t-h2">{title}</h2>
        {sub && <p className="bo-dash__label t-body">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

/** 이름 … 값 — large: Large Text 17 (해야 할 일 탭) · body: Body 14 / H4 (통계 탭) */
function ValueRow({ label, value, size = 'body' }: { label: string; value: string; size?: 'large' | 'body' }) {
  return (
    <div className={`bo-dash__row ${size === 'large' ? 'bo-dash__row--large' : ''}`}>
      <span className={`bo-dash__label ${size === 'large' ? 't-large-regular' : 't-body'}`}>{label}</span>
      <span className={size === 'large' ? 't-large' : 't-h4'}>{value}</span>
    </div>
  );
}

function ZeroKeywords({ size = 'body' }: { size?: 'large' | 'body' }) {
  return (
    <SideGroup title="제품을 찾지 못한 검색어">
      {ZERO_KEYWORDS.map((k) => (
        <ValueRow key={k.word} size={size} label={k.word} value={`${k.n}회`} />
      ))}
      <p className="bo-dash__note t-body">
        방문자가 검색했지만 결과가 0건인 키워드입니다.
        <br />
        제품에 키워드가 제대로 들어가 있는지 확인이 필요해요.
      </p>
      <a className="bo-dash__link t-label" href={href.menu('keywords')}>
        검색어 통계 전체 보기
      </a>
    </SideGroup>
  );
}

/* ==========================================================================
   그래프 — Figma "그래프" 1139×256
   눈금 4줄(top 20 · 88 · 156 · 224, left 40), 날짜 칸 = (폭 − 40) / 7, 점은 칸 가운데
   ========================================================================== */

const CH = { top: 20, base: 224, left: 40 };

/** 눈금 3칸 위 끝 — 가장 큰 값 위에 값 글자가 들어갈 만큼 여유를 두고 1 · 1.5 · 2 · 2.5 · 3 · 4 · 5 · 6 · 8 단위로 */
function niceTop(max: number) {
  const want = Math.max((max * 1.05) / 3, 1);
  const p = 10 ** Math.floor(Math.log10(want));
  for (const c of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    const step = c * p;
    if (step >= want && Number.isInteger(step)) return step * 3;
  }
  return Math.ceil(want) * 3;
}

function LineChart({ metric }: { metric: Metric }) {
  const top = niceTop(Math.max(...metric.cur, ...metric.prev));
  const y = (v: number) => CH.base - (v / top) * (CH.base - CH.top);
  const xPct = (i: number) => `calc(${CH.left}px + (100% - ${CH.left}px) * ${(i + 0.5) / DAYS.length})`;
  const pts = (vals: number[]) => vals.map((v, i) => `${(i + 0.5) * 100},${y(v)}`).join(' ');
  const summary = `최근 7일 ${metric.label}: ${DAYS.map((d, i) => `${d} ${fmt(metric.cur[i])}${metric.unit}`).join(', ')} · 이전 7일 합계 ${fmt(sum(metric.prev))}${metric.unit}`;
  return (
    <div className="bo-chart" role="img" aria-label={summary}>
      {[0, 1, 2, 3].map((k) => (
        <span key={k} className={`bo-chart__grid ${k === 0 ? 'is-base' : ''}`} style={{ top: CH.base - k * ((CH.base - CH.top) / 3) }}>
          <span className="bo-chart__tick t-supporting">{fmt((top / 3) * k)}</span>
        </span>
      ))}
      <svg className="bo-chart__lines" viewBox={`0 0 ${DAYS.length * 100} 256`} preserveAspectRatio="none" aria-hidden>
        <polyline className="bo-chart__prev" points={pts(metric.prev)} />
        <polyline className="bo-chart__cur" points={pts(metric.cur)} />
      </svg>
      {metric.cur.map((v, i) => (
        <span key={i} className="bo-chart__point" style={{ left: xPct(i), top: y(v) }} aria-hidden>
          <span className="bo-chart__value t-label">
            {fmt(v)}
            {metric.unit}
          </span>
        </span>
      ))}
      {DAYS.map((d, i) => (
        <span key={d} className="bo-chart__day t-supporting" style={{ left: xPct(i) }} aria-hidden>
          {d}
        </span>
      ))}
    </div>
  );
}

function LegendLine({ dashed = false }: { dashed?: boolean }) {
  return (
    <svg width="20" height="2" viewBox="0 0 20 2" aria-hidden>
      <line x1="0" y1="1" x2="20" y2="1" className={`bo-chart__key-line ${dashed ? 'is-prev' : ''}`} />
    </svg>
  );
}
