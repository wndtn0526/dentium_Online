import { useCallback, useMemo, useState, type MouseEvent } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { Checkbox } from '../../../src/components/ui/Checkbox';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { TextField } from '../../../src/components/ui/Field';
import { SelectFilterToken } from '../../../src/components/ui/FilterToken';
import { TokenButton } from '../../../src/components/ui/Token';
import { formatDate } from '../data';
import { go, href } from '../router';
import { toast } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { PagerGroup, StatusChip, useDismiss } from '../ui/controls';
import { downloadCsv } from '../ui/csv';
import { ListTools, SelectionBar, StatusMenu } from '../ui/ListTools';
import { itemsText, PMS, quoteStateLabel, setQuoteState, specText, useInquiry, type PmCategory, type Quote, type QuoteState } from './data';
import { InquiryHead } from './InquiryHead';
import { PeriodToken, type Period } from './PeriodToken';
import './inquiry.css';

type Sort = 'recent' | 'oldest';
const SORTS = [
  { id: 'recent', label: '최근 접수순' },
  { id: 'oldest', label: '오래된 순' },
] as const;
type Col = 'at' | 'person' | 'items' | 'request' | 'email' | 'state';
/** 열 폭은 inquiry.css의 .bo-qcol — 요청 사항이 남는 폭(1920에서 420)을 씁니다 */
const COLS: readonly { id: Col; label: string }[] = [
  { id: 'at', label: '접수일' },
  { id: 'person', label: '문의자' },
  { id: 'items', label: '문의 제품' },
  { id: 'request', label: '요청 사항' },
  { id: 'email', label: '이메일' },
  { id: 'state', label: '상태' },
];
const CATEGORIES = PMS.map((p) => ({ id: p.id, label: p.label }));
const STATES: readonly QuoteState[] = ['done', 'wait'];
export const quoteTone: Record<QuoteState, 'green' | 'gray'> = { done: 'green', wait: 'gray' };

const START = {
  state: null as QuoteState | null,
  query: '',
  category: null as PmCategory | null,
  period: 'all' as Period,
  /** '추가'로 붙인 필터 — 상담 기록 */
  extra: false,
  recorded: null as 'yes' | 'no' | null,
  sort: 'recent' as Sort,
  cols: COLS.map((c) => c.id),
  page: 1,
  pageSize: 10,
};
type View = typeof START;
/** 상세에 다녀와도 검색 · 필터 · 쪽이 그대로 남습니다 */
let kept: View = START;

const daysAgo = (key: string, n: number) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
};

/** 견적 문의 목록 — Figma 40000068:16940 */
export function QuoteListPage() {
  const quotes = useInquiry((s) => s.quotes);
  const [view, setView] = useState<View>(kept);
  const [selected, setSelected] = useState<number[]>([]);
  const [adding, setAdding] = useState(false);
  const addRef = useDismiss(adding, useCallback(() => setAdding(false), []));
  const { state, query, category, period, extra, recorded, sort, cols, pageSize } = view;
  /** 조건을 바꾸면 첫 쪽으로 */
  const update = (patch: Partial<View>) => {
    kept = { ...view, page: 1, ...patch };
    setView(kept);
  };

  // 상태 토큰의 개수는 다른 조건(검색 · 필터)을 적용한 뒤의 개수입니다.
  const base = useMemo(() => {
    const q = query.trim().toLowerCase();
    // '최근 N일'은 가장 최근 접수일부터 셉니다(예시 데이터라 오늘 기준이면 비게 됩니다)
    const last = quotes.reduce((max, x) => (x.at > max ? x.at : max), '').slice(0, 10);
    const [from, to] = period === 'all' ? ['', '9999'] : typeof period === 'number' ? [daysAgo(last, period - 1), last] : [period.from, period.to];
    return quotes.filter((x) => {
      const day = x.at.slice(0, 10);
      if (day < from || day > to) return false;
      if (category && !x.items.some((i) => i.category === category)) return false;
      if (recorded && (recorded === 'yes') !== x.consults.length > 0) return false;
      return !q || [x.clinic, x.person, x.email, ...x.items.flatMap((i) => [i.name, i.code])].some((t) => t.toLowerCase().includes(q));
    });
  }, [quotes, query, category, period, recorded]);
  const rows = useMemo(() => {
    const list = state ? base.filter((x) => x.state === state) : [...base];
    return list.sort((a, b) => (sort === 'recent' ? b.no - a.no : a.no - b.no));
  }, [base, state, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(view.page, pages);
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  const shown = COLS.filter((c) => cols.includes(c.id));
  const allOnPage = visible.length > 0 && visible.every((x) => selected.includes(x.no));

  const download = (list: Quote[]) => {
    downloadCsv(
      '견적문의',
      ['번호', '접수일', '치과명', '문의자', '이메일', '전화번호', '문의 제품', '요청 사항', '상태'],
      list.map((x) => [x.no, formatDate(x.at), x.clinic, x.person, x.email, x.phone, x.items.map((i) => `${i.name} (${specText(i)}) ${i.qty}개`).join(', '), x.request, quoteStateLabel[x.state]]),
    );
    toast(`견적 문의 ${list.length}건을 엑셀(CSV)로 내려받았어요`);
  };
  /** 줄 어디를 눌러도 상세로 — 체크박스 · 링크는 제 동작을 합니다 */
  const open = (e: MouseEvent, no: number) => {
    if (!(e.target as HTMLElement).closest('a, label, input')) go(href.quote(no));
  };
  const cell = (x: Quote, c: Col) => {
    switch (c) {
      case 'at':
        return formatDate(x.at);
      case 'items':
        return itemsText(x);
      case 'request':
        return x.request || '-';
      case 'state':
        return <Badge tone={quoteTone[x.state]}>{quoteStateLabel[x.state]}</Badge>;
      default:
        return x[c];
    }
  };

  return (
    <div className="bo-page bo-page--flush bo-inq-list">
      <InquiryHead
        trail={[{ label: '견적 문의' }]}
        title="견적 문의"
        action={
          <Button variant="secondary" size="md" onClick={() => download(rows)}>
            엑셀 다운로드
          </Button>
        }
      />

      <div className="bo-list__chips" role="group" aria-label="상태">
        <StatusChip label="전체" count={base.length} active={state === null} tone="info" onClick={() => update({ state: null })} />
        {STATES.map((s) => (
          <StatusChip key={s} label={quoteStateLabel[s]} count={base.filter((x) => x.state === s).length} active={state === s} tone={quoteTone[s]} onClick={() => update({ state: state === s ? null : s })} />
        ))}
      </div>

      <div className="bo-list__search">
        <TextField className="bo-field-md bo-w-256" type="search" aria-label="견적 문의 검색" placeholder="제품명 · 품번으로 검색" value={query} onValueChange={(v) => update({ query: v })} />
        <ListTools sorts={SORTS} sort={sort} onSort={(v) => update({ sort: v })} cols={COLS} shown={cols} onShown={(v) => update({ cols: v, page: view.page })} />
      </div>

      <div className="bo-list__body">
        <div className="bo-list__filters">
          <SelectFilterToken label="카테고리" options={CATEGORIES} value={category} onChange={(v) => update({ category: v })} />
          <PeriodToken value={period} onChange={(v) => update({ period: v })} />
          {extra ? (
            <SelectFilterToken
              label="상담 기록"
              options={[
                { id: 'yes', label: '있음' },
                { id: 'no', label: '없음' },
              ]}
              value={recorded}
              onChange={(v) => update({ recorded: v })}
            />
          ) : (
            <div className="bo-pop-anchor" ref={addRef}>
              <TokenButton tone="default" size="md" className="bo-add-token" aria-expanded={adding} onClick={() => setAdding((v) => !v)}>
                <BoIcon name="plus" size={12} />
                <b>추가</b>
              </TokenButton>
              {adding && (
                <DropdownMenu className="bo-menu" role="group" aria-label="필터 추가">
                  <DropdownMenuItem onClick={() => (update({ extra: true }), setAdding(false))}>상담 기록</DropdownMenuItem>
                </DropdownMenu>
              )}
            </div>
          )}
        </div>

        <div className="bo-table-wrap">
          <table className="bo-table bo-table--quotes">
            <colgroup>
              <col className="bo-qcol--check" />
              <col className="bo-qcol--no" />
              {cols.includes('at') && <col className="bo-qcol--at" />}
              <col className="bo-qcol--clinic" />
              {shown.filter((c) => c.id !== 'at').map((c) => (
                <col key={c.id} className={`bo-qcol--${c.id}`} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th>
                  <Checkbox
                    checked={allOnPage}
                    onChange={(on) => setSelected((s) => (on ? [...new Set([...s, ...visible.map((x) => x.no)])] : s.filter((no) => !visible.some((x) => x.no === no))))}
                  >
                    <span className="bo-sr">이 페이지 전체 선택</span>
                  </Checkbox>
                </th>
                <th>번호</th>
                {cols.includes('at') && <th>접수일</th>}
                <th>치과명</th>
                {shown.filter((c) => c.id !== 'at').map((c) => (
                  <th key={c.id}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((x) => {
                const on = selected.includes(x.no);
                return (
                  <tr key={x.no} className={on ? 'is-selected' : ''} onClick={(e) => open(e, x.no)}>
                    <td>
                      <Checkbox checked={on} onChange={(v) => setSelected((s) => (v ? [...s, x.no] : s.filter((no) => no !== x.no)))}>
                        <span className="bo-sr">
                          {x.no}번 {x.clinic} 선택
                        </span>
                      </Checkbox>
                    </td>
                    <td className="t-body">{x.no}</td>
                    {cols.includes('at') && <td className="t-body">{cell(x, 'at')}</td>}
                    <td className="t-body">
                      <a className="bo-table__name" href={href.quote(x.no)}>
                        {x.clinic}
                      </a>
                    </td>
                    {shown.filter((c) => c.id !== 'at').map((c) => (
                      <td key={c.id} className="t-body">
                        {cell(x, c.id)}
                      </td>
                    ))}
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr className="is-empty">
                  <td colSpan={shown.length + 3} className="bo-table__empty t-body">
                    조건에 맞는 문의가 없어요. 검색어나 필터를 바꿔 보세요.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bo-list__foot">
          <p className="t-supporting bo-muted">
            {rows.length}개 중 {rows.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, rows.length)}
          </p>
          <PagerGroup page={page} total={pages} onPage={(p) => update({ page: p })} pageSize={pageSize} onPageSize={(n) => update({ pageSize: n })} label="견적 문의 페이지" />
        </div>
      </div>

      {selected.length > 0 && (
        <SelectionBar count={selected.length} label="선택한 문의 작업" onClear={() => setSelected([])}>
          <StatusMenu
            options={STATES.map((s) => ({ id: s, label: quoteStateLabel[s] }))}
            onPick={(s) => {
              setQuoteState(selected, s);
              toast(`${selected.length}건을 ${quoteStateLabel[s]}(으)로 바꿨어요`);
            }}
          />
          <Button variant="secondary" size="md" icon={<BoIcon name="download" size={16} />} onClick={() => download(quotes.filter((x) => selected.includes(x.no)))}>
            엑셀 다운로드
          </Button>
        </SelectionBar>
      )}
    </div>
  );
}
