import { useState, type PointerEvent, type ReactNode } from 'react';
import type { DateRangeValue } from '../../../src/components/ui/DatePicker';
import { LANGS, langLabel, STATUSES, statusLabel, type Lang } from '../data';
import { go, href, type DashTab } from '../router';
import { toast, useStore } from '../store';
import { BoIcon, type BoIconName } from '../ui/BoIcon';
import { DateInput, ListThumb, SegmentedControl } from '../ui/controls';
import { TitleHead } from './PageHead';
import './DashboardPage.css';

/**
 * 홈 — Figma "[일본몰_BO] 현황"(3459:7965)
 *  홈피드 3509:52930 · 대시보드(통계) 3468:45788
 *  지표 카드를 고르면 나오는 아래 표 — 방문 3691:16699 · 제품 조회 3699:137795 · 검색 3699:137863 · 견적 문의 3699:137931
 *  머리: 위 32(대시보드 48) · 제목 탭 줄(좌우 40) · 간격 32 · Divider(LNB 끝부터 오른쪽 48 앞까지)
 *  본문 줄: 왼쪽(flex) | 세로 Divider | 오른쪽 요약 400 — 세로 선은 화면 바닥까지
 *  숫자는 목업이라 아래 데이터에 두고, 제품 현황만 제품 데이터에서 셉니다.
 */

const homePages = [
  { id: 'feed', label: '홈피드', to: href.dashboard('feed') },
  { id: 'stats', label: '대시보드', to: href.dashboard('stats') },
] as const;

export function DashboardPage({ tab }: { tab: DashTab }) {
  const feed = tab === 'feed';
  return (
    <div className="bo-page bo-dash-page">
      <TitleHead pages={homePages} current={tab} />
      <div className={`bo-dash ${feed ? 'bo-dash--feed' : 'bo-dash--stats'}`}>
        <div className="bo-dash__main">{feed ? <FeedMain /> : <StatsMain />}</div>
        <aside className="bo-dash__side" aria-label={feed ? '요약' : '언어 · 검색어 통계'}>
          {feed ? <FeedSide /> : <StatsSide />}
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   목업 데이터
   ========================================================================== */

type TodoKind = 'quote' | 'qna' | 'check' | 'lang';
const kindLabel: Record<TodoKind, string> = { quote: '견적 문의', qna: '제품 Q&A', check: '공개 전 점검', lang: '번역 미입력' };
/** 구분 태그 아이콘 — Figma 그대로 */
const kindIcon: Record<TodoKind, BoIconName> = { quote: 'mail', qna: 'message-circle', check: 'list-checks', lang: 'languages' };

/** who: 요청자(치과 · 고객 · 시스템) */
type Todo = { id: string; kind: TodoKind; who: string; title: string; sub: string; when: string; productId?: string };
const QNA_SUB = '질문내용 Text...질문내용 Text...질문내용 Text...';
const quote = (id: string, who: string, sub: string, when: string): Todo => ({ id, kind: 'quote', who, title: '견적 문의드립니다.', sub, when });

/** 앞 5줄은 Figma 그대로, 뒤 8줄은 "더 보기"로 펼쳤을 때 보이는 목업 */
const TODOS: Todo[] = [
  quote('q1', '브라이트 치과', 'OSTEON™ Xeno 외 3개', '1시간 전'),
  { id: 'a1', kind: 'qna', who: '김브라이트', title: 'OSTEON™ Xeno', sub: QNA_SUB, when: '1시간 전', productId: 'osteon-xeno' },
  { id: 'l1', kind: 'lang', who: '시스템', title: 'MONALISA High Elastic Filler', sub: '영어 문구가 비어 있습니다', when: '7시간 전', productId: 'monalisa' },
  { id: 'c1', kind: 'check', who: '시스템', title: 'Bright Oral-Pack', sub: '필수 항목 2개 남음 · 대표 이미지 · 규격', when: '2026. 12. 18', productId: 'oral-pack' },
  { id: 'c2', kind: 'check', who: '시스템', title: 'bright Implant', sub: '필수 항목 1개 남음 · 일본어 소개 문구', when: '2026. 12. 18', productId: 'bright-implant' },
  quote('q2', '스마일 치과', 'Collagen Graft x2D 외 1개', '2026. 12. 18'),
  { id: 'a2', kind: 'qna', who: '다나카 유키', title: 'Collagen Membrane Hard', sub: QNA_SUB, when: '2026. 12. 17', productId: 'membrane-hard' },
  quote('q3', '오사카 덴탈 클리닉', 'bright Implant', '2026. 12. 17'),
  { id: 'l2', kind: 'lang', who: '시스템', title: 'Bright Oral-Pack', sub: '영어 문구가 비어 있습니다', when: '2026. 12. 16', productId: 'oral-pack' },
  { id: 'c3', kind: 'check', who: '시스템', title: 'MONALISA High Elastic Filler', sub: '필수 항목 1개 남음 · 영어 소개 문구', when: '2026. 12. 16', productId: 'monalisa' },
  quote('q4', '요코하마 치과', 'OSTEON™ Xeno Collagen 외 2개', '2026. 12. 15'),
  { id: 'a3', kind: 'qna', who: '사토 켄', title: 'Bright Hydrogel Dressing Gel', sub: QNA_SUB, when: '2026. 12. 15', productId: 'hydrogel-gel' },
  { id: 'l3', kind: 'lang', who: '시스템', title: 'OSTEON™ 3 Collagen', sub: '일본어 문구가 비어 있습니다', when: '2026. 12. 14', productId: 'osteon-3-collagen' },
];
const TODO_PAGE = 5;

/** 최근 변경 — 바뀐 내용 줄은 Figma 그대로(이전 Text/Secondary → 이후 Text/Primary), 누르면 바뀐 곳으로 */
const DIFF = '변경사항...Text...변경사항...Text...';
const CHANGES = [
  { id: 'h1', who: '김프로', initial: '김', what: "'OSTEON™ Xeno' 소개 문구를 수정했습니다", when: '1시간 전', to: href.edit('osteon-xeno') },
  { id: 'h2', who: '김프로', initial: '김', what: "'Collagen Graft x2D' 상태를 공개로 바꿨습니다", when: '2시간 전', to: href.edit('graft-x2d') },
  { id: 'h3', who: '김프로', initial: '김', what: "'멤브레인' 제품 노출 순서를 바꿨습니다", when: '3시간 전', to: href.categories('membrane') },
  { id: 'h4', who: '김프로', initial: '김', what: "분류 '치주팩'을 추가했습니다", when: '4시간 전', to: href.categories('perio') },
];

/** 최근 7일(12. 15 – 12. 21) · 이전 7일 — 방문 값은 Figma 그래프 점 위치에서 읽은 값 */
type MetricId = 'visit' | 'view' | 'search' | 'quote';
type Metric = { id: MetricId; label: string; unit: string; cur: number[]; prev: number[]; delta: 'pct' | 'count' };
const METRICS: Metric[] = [
  { id: 'visit', label: '방문', unit: '회', cur: [212, 226, 238, 205, 96, 88, 219], prev: [190, 201, 214, 188, 82, 75, 196], delta: 'pct' },
  { id: 'view', label: '제품 조회', unit: '회', cur: [640, 690, 712, 615, 288, 264, 703], prev: [598, 632, 664, 574, 262, 241, 651], delta: 'pct' },
  { id: 'search', label: '검색', unit: '건', cur: [29, 31, 33, 28, 13, 12, 30], prev: [30, 32, 34, 29, 14, 12, 30], delta: 'pct' },
  { id: 'quote', label: '견적 문의', unit: '건', cur: [2, 1, 2, 1, 0, 0, 3], prev: [1, 2, 1, 1, 0, 0, 2], delta: 'count' },
];
/** 날짜는 1970-01-01부터 센 일수로 다룹니다 */
const DAY = 86_400_000;
const LAST_KEY = '2026-12-21';
const dayNo = (key: string) => Date.parse(`${key}T00:00:00Z`) / DAY;
const LAST = dayNo(LAST_KEY);
const dayLabel = (n: number) => {
  const d = new Date(n * DAY);
  return `${d.getUTCMonth() + 1}. ${String(d.getUTCDate()).padStart(2, '0')} (${'일월화수목금토'[d.getUTCDay()]})`;
};
/** 하루 값 — 최근 14일은 위 표 그대로, 그 전은 같은 요일 값을 조금씩 바꾼 목업 */
const valueOn = (m: Metric, n: number) => {
  const ago = LAST - n;
  if (ago < 7) return m.cur[6 - ago];
  if (ago < 14) return m.prev[13 - ago];
  return Math.round(m.prev[6 - (ago % 7)] * (0.86 + ((n * 37) % 23) / 100));
};
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** 조회 기간 — end: 마지막 날, days: 날 수. 비교 대상은 바로 앞 같은 길이의 기간 */
type Period = { end: number; days: number; cur: string; prev: string };
const daysOf = (m: Metric, last: number, days: number) => Array.from({ length: days }, (_, i) => valueOn(m, last - days + 1 + i));
const totalOf = (m: Metric, { end, days }: Period) => ({ cur: sum(daysOf(m, end, days)), prev: sum(daysOf(m, end - days, days)) });
const isLastWeek = ({ end, days }: Period) => end === LAST && days === 7;
/** 제품 순위 — 최근 7일은 표 그대로, 다른 기간은 지표의 기간 합계 비율로 늘리거나 줄인 목업(제품마다 조금씩 다르게) */
const rowsIn = (m: Metric, rows: TopRow[], period: Period): TopRow[] => {
  if (isLastWeek(period)) return rows;
  const t = totalOf(m, period);
  const [c, p] = [sum(m.cur), sum(m.prev)];
  return rows
    .map((r, i) => ({ id: r.id, cur: Math.round((r.cur * t.cur * (1 + (((i * 7) % 5) - 2) / 60)) / c), prev: Math.round((r.prev * t.prev * (1 + (((i * 5) % 7) - 3) / 60)) / p) }))
    .sort((a, b) => b.cur - a.cur);
};
const fmt = (n: number) => n.toLocaleString('ko-KR');
/** 증감 — 견적 문의는 건수 차이, 나머지는 % (같으면 0건 · 0%) */
const deltaText = (m: Metric, cur: number, prev: number) => {
  if (m.delta === 'pct' && !prev) return cur ? '-' : '0%';
  const d = m.delta === 'count' ? cur - prev : Math.round(((cur - prev) / prev) * 100);
  return `${d > 0 ? '+' : ''}${d}${m.delta === 'count' ? m.unit : '%'}`;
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
/** 제품별 순위 — 최근 7일(cur) · 이전 7일(prev). 앞 6줄은 Figma 순서 · 값, 제품 조회의 뒤 3줄은 "더 보기"로 펼치는 목업 */
type TopRow = { id: string; cur: number; prev: number };
const TOP_VIEWS: TopRow[] = [
  { id: 'osteon-xeno', cur: 1204, prev: 1098 },
  { id: 'membrane-hard', cur: 641, prev: 602 },
  { id: 'graft-x1d', cur: 498, prev: 512 },
  { id: 'membrane-soft', cur: 327, prev: 301 },
  { id: 'graft-x2d', cur: 286, prev: 254 },
  { id: 'bright-implant', cur: 241, prev: 230 },
  { id: 'osteon-xeno-collagen', cur: 214, prev: 198 },
  { id: 'oral-pack', cur: 156, prev: 149 },
  { id: 'monalisa', cur: 98, prev: 104 },
];
const TOP_SEARCHES: TopRow[] = [
  { id: 'osteon-xeno', cur: 48, prev: 52 },
  { id: 'bright-implant', cur: 37, prev: 35 },
  { id: 'membrane-hard', cur: 29, prev: 31 },
  { id: 'graft-x2d', cur: 21, prev: 20 },
  { id: 'membrane-soft', cur: 16, prev: 18 },
  { id: 'graft-x1d', cur: 9, prev: 9 },
];
const TOP_QUOTES: TopRow[] = [
  { id: 'bright-implant', cur: 3, prev: 2 },
  { id: 'osteon-xeno', cur: 2, prev: 2 },
  { id: 'graft-x2d', cur: 1, prev: 1 },
  { id: 'membrane-hard', cur: 1, prev: 1 },
  { id: 'graft-x1d', cur: 1, prev: 0 },
  { id: 'membrane-soft', cur: 1, prev: 1 },
];
const TOP_PAGE = 6;
/** 방문 표에 처음 보이는 날 수 — "더 보기"로 최근 7일은 14일, 나머지는 고른 기간 전체 */
const DAY_PAGE = 7;
const DAY_ALL = 14;
/** 지표 카드마다 아래에 나오는 표 — rows가 있으면 제품 순위, 없으면(방문) 날짜별. more: 마지막 칸 제목이 "더 보기"인지(아니면 "증감") */
const STATS_TABLES: Record<MetricId, { title: string; count: string; more: boolean; rows?: TopRow[] }> = {
  visit: { title: '날짜', count: '방문 수', more: true },
  view: { title: '많이 본 제품', count: '조회 수', more: true, rows: TOP_VIEWS },
  search: { title: '많이 검색한 제품', count: '검색 수', more: false, rows: TOP_SEARCHES },
  quote: { title: '많이 문의한 제품', count: '문의 수', more: true, rows: TOP_QUOTES },
};

/* ==========================================================================
   홈피드 — 구역 제목(Background/Wash On Web, 아래 선) · 줄 56 / 변경 116
   ========================================================================== */

function FeedMain() {
  const [all, setAll] = useState(false);
  const shown = all ? TODOS : TODOS.slice(0, TODO_PAGE);
  const open = (t: Todo) => {
    if (t.productId && (t.kind === 'check' || t.kind === 'lang')) go(href.edit(t.productId));
    else toast(`${kindLabel[t.kind]} 상세 화면은 시안에 아직 없어요`);
  };
  return (
    <>
      <section className="bo-feed" aria-labelledby="feed-todo">
        <div className="bo-feed__bar">
          <h2 id="feed-todo" className="t-h4">
            해야할 일 ({TODOS.length})
          </h2>
          {TODOS.length > TODO_PAGE && (
            <button type="button" className="bo-feed__more t-h4" aria-expanded={all} aria-controls="feed-todo-list" onClick={() => setAll((v) => !v)}>
              {all ? '접기' : '더 보기'}
            </button>
          )}
        </div>
        <ul id="feed-todo-list" className="bo-feed__list">
          {shown.map((t) => (
            <li key={t.id}>
              <button type="button" className="bo-feed__todo" onClick={() => open(t)}>
                <span className="bo-feed__who t-body">
                  <BoIcon name="forward-filled" size={16} />
                  <span className="bo-feed__clip">{t.who}</span>
                </span>
                <span className="bo-feed__task">
                  <span className="bo-feed__title t-h4">{t.title}</span>
                  <span className="bo-feed__sub t-body">{t.sub}</span>
                </span>
                <span className="bo-feed__tag t-label">
                  <span className="bo-feed__tag-icon" aria-hidden>
                    <BoIcon name={kindIcon[t.kind]} size={14} />
                  </span>
                  {kindLabel[t.kind]}
                </span>
                <span className="bo-feed__when t-body">{t.when}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="bo-feed" aria-labelledby="feed-changes">
        <div className="bo-feed__bar">
          <h2 id="feed-changes" className="t-h4">
            최근 변경 ({CHANGES.length})
          </h2>
          <a className="bo-feed__more t-h4" href={href.menu('log')}>
            더 보기
          </a>
        </div>
        <ul className="bo-feed__list">
          {CHANGES.map((c) => (
            <li key={c.id}>
              <a className="bo-feed__change" href={c.to}>
                <span className="bo-avatar-initials" aria-hidden>
                  {c.initial}
                </span>
                <span className="bo-feed__change-body t-body">
                  <span className="bo-feed__change-head">
                    <span className="bo-feed__change-title">
                      <span className="bo-feed__clip">{c.what}</span>
                      <span className="bo-feed__time">{c.when}</span>
                    </span>
                    <span className="bo-feed__by">{c.who}님</span>
                  </span>
                  <span className="bo-feed__diff">
                    <span className="bo-feed__before">{DIFF}</span> → {DIFF}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function FeedSide() {
  const products = useStore((s) => s.products);
  return (
    <>
      <SideBlock title="제품 현황" sub={`전체 ${products.length}개`}>
        {STATUSES.map((s) => (
          <ValueRow key={s} label={statusLabel[s]} value={`${products.filter((p) => p.status === s).length}개`} />
        ))}
      </SideBlock>
      <SideBlock title="최근 7일 통계">
        {METRICS.map((m) => (
          <ValueRow key={m.id} label={m.label} value={`${fmt(sum(m.cur))}${m.unit}`} />
        ))}
      </SideBlock>
      <ZeroKeywords className="bo-feed-side" heading="t-large" />
    </>
  );
}

/** 홈피드 오른쪽 묶음 — 안쪽 32/40 · 아래 선 · 제목 Large Text · 간격 16 */
function SideBlock({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="bo-feed-side">
      <div className="bo-dash__group-head">
        <h2 className="t-large">{title}</h2>
        {sub && <p className="bo-dash__label t-body">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

/* ==========================================================================
   통계
   ========================================================================== */

const SPANS = [
  { value: '7', label: '최근 7일' },
  { value: '30', label: '최근 30일' },
] as const;
const NO_RANGE: DateRangeValue = { from: '', to: '' };

function StatsMain() {
  const [metricId, setMetricId] = useState<MetricId>('visit');
  const metric = METRICS.find((m) => m.id === metricId) ?? METRICS[0];

  // 조회 기간 — 최근 7일 · 30일. 시작일 · 종료일까지 고르면 그 기간이 먼저입니다. 카드 · 그래프 · 표가 모두 따릅니다(Figma 3699:138239 · 138501 · 138240).
  const [span, setSpan] = useState<(typeof SPANS)[number]['value']>('7');
  const [range, setRange] = useState(NO_RANGE);
  const picked = !!range.from && !!range.to;
  const end = picked ? dayNo(range.to) : LAST;
  const days = picked ? end - dayNo(range.from) + 1 : Number(span);
  const period: Period = { end, days, cur: picked ? '선택 기간' : `최근 ${span}일`, prev: picked ? '이전 선택 기간' : `이전 ${span}일` };
  const pickRange = (v: DateRangeValue) => {
    if (v.from && v.to && dayNo(v.from) > LAST) {
      setRange(NO_RANGE);
      return toast('아직 통계가 없는 기간이에요');
    }
    setRange(v.to > LAST_KEY ? { ...v, to: LAST_KEY } : v);
  };
  return (
    <>
      <div className="bo-dash__kpis" role="group" aria-label={`${period.cur} 지표 — 고르면 아래 그래프와 표가 바뀝니다`}>
        {METRICS.map((m) => {
          const t = totalOf(m, period);
          return (
            <button key={m.id} type="button" className={`bo-kpi ${m.id === metricId ? 'is-selected' : ''}`} aria-pressed={m.id === metricId} onClick={() => setMetricId(m.id)}>
              <span className="bo-kpi__label t-body">{m.label}</span>
              <span className="bo-kpi__value t-h1">
                {fmt(t.cur)}
                {m.unit}
              </span>
              <span className="bo-kpi__compare t-body">
                <span className="bo-kpi__prev">
                  {period.prev}
                  {!picked && ` ${fmt(t.prev)}${m.unit}`}
                </span>
                <span>{deltaText(m, t.cur, t.prev)}</span>
              </span>
            </button>
          );
        })}
      </div>

      <section className="bo-dash__block bo-dash__chart-block" aria-labelledby="dash-chart">
        <div className="bo-chart__head">
          <h2 id="dash-chart" className="t-h2">
            최근 {metric.label}
          </h2>
          <div className="bo-chart__tools">
            <div className="bo-chart__legend t-body" aria-hidden>
              <span className="bo-chart__key">
                <LegendLine />
                {period.cur}
              </span>
              <span className="bo-chart__key">
                <LegendLine dashed />
                {period.prev}
              </span>
            </div>
            <DateInput size="md" className="bo-chart__period" value={range} onChange={pickRange} placeholder="조회 기간을 선택해 주세요" />
            <SegmentedControl
              label="조회 기간"
              options={SPANS}
              value={picked ? '' : span}
              onChange={(v) => {
                setSpan(v);
                setRange(NO_RANGE);
              }}
            />
          </div>
        </div>
        <LineChart metric={metric} end={end} cur={daysOf(metric, end, days)} prev={daysOf(metric, end - days, days)} names={period} />
      </section>

      <StatsTable key={`${metric.id}-${end}-${days}`} metric={metric} period={period} />
    </>
  );
}

/** 고른 지표의 표 — 방문은 날짜별(앞 기간의 같은 차례 날과 비교), 나머지는 제품 순위. 조회 기간을 따릅니다 */
function StatsTable({ metric, period }: { metric: Metric; period: Period }) {
  const { title, count, more, rows: weekRows } = STATS_TABLES[metric.id];
  const rows = weekRows && rowsIn(metric, weekRows, period);
  const { end, days } = period;
  const dayAll = isLastWeek(period) ? DAY_ALL : days;
  const [all, setAll] = useState(false);
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const moreButton = (
    <button
      type="button"
      className="bo-feed__more t-h4"
      aria-expanded={all}
      aria-controls="dash-top-list"
      onClick={() => {
        if (rows && rows.length <= TOP_PAGE) toast(`${period.cur} 순위는 여기까지예요`);
        else if (!rows && dayAll <= DAY_PAGE) toast(`${period.cur} 방문은 여기까지예요`);
        else setAll((v) => !v);
      }}
    >
      {all ? '접기' : '더 보기'}
    </button>
  );
  const nums = (cur: number, prev: number) =>
    [
      { label: count, value: `${fmt(cur)}${metric.unit}` },
      { label: period.prev, value: `${fmt(prev)}${metric.unit}`, prev: true },
      { label: '증감', value: deltaText(metric, cur, prev) },
    ].map((c) => (
      <span key={c.label} className={`bo-top-row__num ${c.prev ? 'bo-top-row__num--prev' : ''}`.trim()} aria-label={`${c.label} ${c.value}`}>
        {c.value}
      </span>
    ));
  return (
    <section className="bo-feed bo-feed--top" aria-label={rows ? title : `날짜별 ${metric.label}`}>
      <div className="bo-feed__bar bo-feed__bar--cols t-h4">
        {rows ? <h2 className="bo-top-row__product t-h4">{title}</h2> : <span className="bo-top-row__date">{title}</span>}
        {rows && <span className="bo-top-row__cat">카테고리</span>}
        <span className="bo-top-row__num">{count}</span>
        <span className="bo-top-row__num">{period.prev}</span>
        <span className="bo-top-row__num">{more ? moreButton : '증감'}</span>
      </div>
      <ol id="dash-top-list" className="bo-feed__list">
        {!rows &&
          Array.from({ length: all ? dayAll : Math.min(DAY_PAGE, days) }, (_, i) => end - i).map((n) => (
            <li key={n} className="bo-top-row bo-top-row--day t-body">
              <span className="bo-top-row__date">{dayLabel(n)}</span>
              {nums(valueOn(metric, n), valueOn(metric, n - days))}
            </li>
          ))}
        {(all ? rows : rows?.slice(0, TOP_PAGE))?.map((t, i) => {
          const p = products.find((x) => x.id === t.id);
          if (!p) return null;
          const cat = categories.find((c) => c.id === p.categoryId);
          return (
            <li key={t.id}>
              <a className="bo-top-row t-body" href={href.edit(p.id)}>
                <span className="bo-top-row__product">
                  <span className="bo-top-row__rank">{i + 1}</span>
                  <ListThumb src={p.photos[0]?.src} />
                  <span className="bo-top-row__name">{p.name}</span>
                </span>
                <span className="bo-top-row__cat">{cat?.name.ko ?? '—'}</span>
                {nums(t.cur, t.prev)}
              </a>
            </li>
          );
        })}
      </ol>
    </section>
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
      <ZeroKeywords className="bo-dash__group" heading="t-h2" />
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

/** 이름(Body · Text/Secondary) … 값(H4 · Text/Primary) */
function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="bo-dash__row">
      <span className="bo-dash__label t-body">{label}</span>
      <span className="t-h4">{value}</span>
    </div>
  );
}

/** 제품을 찾지 못한 검색어 — 홈피드 · 대시보드 공통: 제목(홈피드 Large Text · 대시보드 H2) · 줄 · 안내(#595959) · 가운데 버튼 */
function ZeroKeywords({ className, heading }: { className: string; heading: 't-large' | 't-h2' }) {
  return (
    <section className={className} aria-labelledby={`${className}-zero`}>
      <h2 id={`${className}-zero`} className={heading}>
        제품을 찾지 못한 검색어
      </h2>
      {ZERO_KEYWORDS.map((k) => (
        <ValueRow key={k.word} label={k.word} value={`${k.n}회`} />
      ))}
      <p className="bo-dash__note t-body">
        방문자가 검색했지만 결과가 0건인 키워드입니다.
        <br />
        키워드가 제대로 들어가 있는지 확인이 필요해요.
      </p>
      <div className="bo-feed__btn-row">
        <a className="bo-feed__pill t-label" href={href.menu('keywords')}>
          검색어 통계 전체 보기
        </a>
      </div>
    </section>
  );
}

/* ==========================================================================
   그래프 — Figma "그래프" 1139×256
   눈금 4줄(top 20 · 88 · 156 · 224, left 40), 날짜 칸 = (폭 − 40) / 날짜 수, 점은 칸 가운데
   7일이 넘으면 날짜는 7개까지만 적고, 값은 마우스를 올린 날만 보여 줍니다(글자가 겹치지 않게).
   ========================================================================== */

const CH = { top: 20, base: 224, left: 40, width: 1099, round: 100 };

/**
 * 꺾은선 — 꼭짓점마다 반경 100으로 둥글립니다(Figma 선의 Corner radius, 짧은 구간은 절반까지).
 * ys: 둥글린 선 위의 점 높이 — 점과 값 글자가 선에서 떨어지지 않게 여기에 둡니다.
 */
function roundLine(pts: [number, number][]) {
  let d = `M ${pts[0].join(' ')}`;
  const ys = pts.map((p) => p[1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const back = [pts[i - 1][0] - x, pts[i - 1][1] - y];
    const next = [pts[i + 1][0] - x, pts[i + 1][1] - y];
    const [bl, nl] = [Math.hypot(back[0], back[1]), Math.hypot(next[0], next[1])];
    const cross = next[0] * back[1] - next[1] * back[0];
    const turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, (back[0] * next[0] + back[1] * next[1]) / (bl * nl))));
    const tan = Math.tan(turn / 2);
    if (tan < 0.001) {
      d += ` L ${x} ${y}`;
      continue;
    }
    const cut = Math.min(CH.round * tan, bl / 2, nl / 2);
    const r = cut / tan;
    d += ` L ${x + (back[0] / bl) * cut} ${y + (back[1] / bl) * cut} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${x + (next[0] / nl) * cut} ${y + (next[1] / nl) * cut}`;
    // 원의 중심은 두 선이 이루는 각의 이등분선 위 — 꼭짓점 x에서 원이 지나는 높이
    const mid = [back[0] / bl + next[0] / nl, back[1] / bl + next[1] / nl];
    const far = r / Math.cos(turn / 2) / Math.hypot(mid[0], mid[1]);
    const cy = y + mid[1] * far;
    ys[i] = cy - Math.sign(cy - y) * Math.sqrt(Math.max(0, r * r - (mid[0] * far) ** 2));
  }
  return { d: pts.length > 1 ? `${d} L ${pts[pts.length - 1].join(' ')}` : d, ys };
}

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

function LineChart({ metric, end, cur, prev, names }: { metric: Metric; end: number; cur: number[]; prev: number[]; names: { cur: string; prev: string } }) {
  const n = cur.length;
  const dense = n > 7;
  const every = Math.ceil(n / 7);
  const [at, setAt] = useState<number | null>(null);
  const day = (i: number) => dayLabel(end - n + 1 + i);
  const top = niceTop(Math.max(...cur, ...prev));
  const y = (v: number) => CH.base - (v / top) * (CH.base - CH.top);
  const xPct = (i: number) => `calc(${CH.left}px + (100% - ${CH.left}px) * ${(i + 0.5) / n})`;
  const line = (vals: number[]) => roundLine(vals.map((v, i) => [((i + 0.5) * CH.width) / n, y(v)]));
  const curLine = line(cur);
  const values = dense ? `${day(0)}부터 ${day(n - 1)}까지 합계 ${fmt(sum(cur))}${metric.unit}` : cur.map((v, i) => `${day(i)} ${fmt(v)}${metric.unit}`).join(', ');
  const summary = `${names.cur} ${metric.label}: ${values} · ${names.prev} 합계 ${fmt(sum(prev))}${metric.unit}`;
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left - CH.left) / (r.width - CH.left)) * n);
    setAt(i >= 0 && i < n ? i : null);
  };
  return (
    <div className="bo-chart" role="img" aria-label={summary} onPointerMove={dense ? onMove : undefined} onPointerLeave={() => setAt(null)}>
      {[0, 1, 2, 3].map((k) => (
        <span key={k} className={`bo-chart__grid ${k === 0 ? 'is-base' : ''}`} style={{ top: CH.base - k * ((CH.base - CH.top) / 3) }}>
          <span className="bo-chart__tick t-supporting">{fmt((top / 3) * k)}</span>
        </span>
      ))}
      <svg className="bo-chart__lines" viewBox={`0 0 ${CH.width} 256`} preserveAspectRatio="none" aria-hidden>
        <path className="bo-chart__prev" d={line(prev).d} />
        <path className="bo-chart__cur" d={curLine.d} />
      </svg>
      {cur.map(
        (v, i) =>
          (n <= 31 || i === at) && (
            <span key={i} className={`bo-chart__point ${i === at ? 'is-at' : ''}`.trim()} style={{ left: xPct(i), top: curLine.ys[i] }} aria-hidden>
              {(!dense || i === at) && (
                <span className="bo-chart__value t-label">
                  {dense && `${day(i)} `}
                  {fmt(v)}
                  {metric.unit}
                </span>
              )}
            </span>
          ),
      )}
      {cur.map(
        (_, i) =>
          (n - 1 - i) % every === 0 && (
            <span key={i} className="bo-chart__day t-supporting" style={{ left: xPct(i) }} aria-hidden>
              {day(i)}
            </span>
          ),
      )}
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
