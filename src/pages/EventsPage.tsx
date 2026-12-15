import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { MenuPanel } from '../components/ui/SideNav';
import { SortMenu } from '../components/ui/SortMenu';
import { eventSortOptions, filterEvents, formatPeriod, isEnded, statusOptions, type EventSort, type EventStatus } from '../data/events';
import { useDismiss } from '../hooks/useDismiss';
import { useDocumentTitle } from './listing';
import './EventsPage.css';

/**
 * 이벤트 전체보기 — Figma 2946:40453
 *  - 제목 H1 · 간격 24 · 도구 줄(아래 8): 상태 Token MD(전체 / 진행 중 / 종료) · DateInput md(336×38) ·· 검색(Ghost 아이콘) | 정렬
 *  - 3열 카드(425×213 · Core/Neutral · radius 8 · 간격 2)
 */
export function EventsPage() {
  useDocumentTitle('이벤트 전체보기');
  const [status, setStatus] = useState<EventStatus>('all');
  const [range, setRange] = useState({ from: '', to: '' });
  const [sort, setSort] = useState<EventSort>('latest');
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const invalid = Boolean(range.from && range.to && range.from > range.to);
  const list = filterEvents({ status, from: invalid ? '' : range.from, to: invalid ? '' : range.to, q, sort });

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  return (
    <main className="events container">
      <h1 className="events__title t-h1">이벤트 전체보기</h1>
      <div className="events__toolbar">
        <div className="events__filters">
          <div className="events__chips" role="group" aria-label="진행 상태">
            {statusOptions.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`ds-token ds-token--default ds-token--md t-supporting events__chip ${status === o.id ? 'is-selected' : ''}`}
                aria-pressed={status === o.id}
                onClick={() => setStatus(o.id)}
              >
                {o.label}
              </button>
            ))}
          </div>
          <DateRange value={range} invalid={invalid} onChange={setRange} />
        </div>
        <div className="events__tools">
          {searchOpen && (
            <label className="events__search">
              <span className="sr-only">이벤트 검색</span>
              <input
                ref={searchRef}
                type="search"
                className="t-body"
                placeholder="이벤트 이름"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setQ('');
                    setSearchOpen(false);
                  }
                }}
              />
            </label>
          )}
          <Button
            variant="ghost"
            size="md"
            iconOnly
            icon={<Icon name={searchOpen ? 'x' : 'search'} />}
            aria-label={searchOpen ? '이벤트 검색 닫기' : '이벤트 검색'}
            aria-expanded={searchOpen}
            onClick={() => {
              if (searchOpen) setQ('');
              setSearchOpen((v) => !v);
            }}
          />
          <span className="events__divider" aria-hidden />
          <SortMenu options={eventSortOptions} value={sort} onChange={setSort} />
        </div>
      </div>

      {list.length > 0 ? (
        <ul className="events__grid">
          {list.map((e) => {
            const ended = isEnded(e);
            return (
              <li key={e.id}>
                <a href="#" className={`events__card ${e.fit === 'contain' ? 'events__card--contain' : ''}`} style={e.bg ? { background: e.bg } : undefined} onClick={(ev) => ev.preventDefault()}>
                  <img src={e.image} alt="" loading="lazy" decoding="async" />
                  <span className="sr-only">
                    {e.title} · {formatPeriod(e)} · {ended ? '종료' : '진행 중'}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="events__empty t-body">조건에 맞는 이벤트가 없어요.</p>
      )}
    </main>
  );
}

/**
 * DateInput · md — 336×38 · Border/Emphasized · radius 10 · 패딩 5/10 · Body · calendar 20
 *  State: Rest / Focused(Core/Accent 테두리) / Error(Status/Error 테두리) / Disabled(50%)
 *  Figma에 달력 패널이 없어, 누르면 시작일 · 종료일 입력(브라우저 날짜 선택)을 panelContent로 엽니다.
 */
function DateRange({ value, invalid, onChange }: { value: { from: string; to: string }; invalid: boolean; onChange: (v: { from: string; to: string }) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);
  const id = useId();
  const empty = !value.from && !value.to;

  return (
    <div className="date-range" ref={rootRef}>
      <button
        type="button"
        className={`date-range__field ${open ? 'is-focused' : ''} ${invalid ? 'is-error' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={empty ? '기간 선택' : `기간 ${value.from || '처음'}부터 ${value.to || '끝'}까지`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={`date-range__value t-body ${empty ? 'is-placeholder' : ''}`}>
          <span>{value.from || '시작일'}</span>
          <Icon name="arrow-right" size={16} />
          <span>{value.to || '종료일'}</span>
        </span>
        <Icon name="calendar" />
      </button>
      {open && (
        <MenuPanel className="date-range__panel" role="dialog" aria-label="기간 선택">
          <div className="date-range__inputs">
            <label className="date-range__label t-supporting" htmlFor={`${id}-from`}>
              시작일
            </label>
            <input id={`${id}-from`} type="date" className="date-range__input t-body" value={value.from} max={value.to || undefined} onChange={(e) => onChange({ ...value, from: e.target.value })} />
            <label className="date-range__label t-supporting" htmlFor={`${id}-to`}>
              종료일
            </label>
            <input id={`${id}-to`} type="date" className="date-range__input t-body" value={value.to} min={value.from || undefined} onChange={(e) => onChange({ ...value, to: e.target.value })} />
          </div>
          {invalid && (
            <p className="date-range__error t-supporting" role="alert">
              종료일이 시작일보다 빨라요.
            </p>
          )}
          <div className="date-range__actions">
            <Button variant="ghost" size="sm" disabled={empty} onClick={() => onChange({ from: '', to: '' })}>
              초기화
            </Button>
            <Button variant="primary" size="sm" onClick={close}>
              확인
            </Button>
          </div>
        </MenuPanel>
      )}
    </div>
  );
}
