import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/Button';
import { DateRangeInput, type DateRangeValue } from '../components/ui/DatePicker';
import { Icon } from '../components/ui/Icon';
import { SortMenu } from '../components/ui/SortMenu';
import { eventSortOptions, filterEvents, formatPeriod, isEnded, statusOptions, type EventSort, type EventStatus } from '../data/events';
import { useDocumentTitle } from './listing';
import './EventsPage.css';

/**
 * 이벤트 전체보기 — Figma 2946:40453
 *  - 제목 H1 · 간격 24 · 도구 줄(아래 8): 상태 Token MD(전체 / 진행 중 / 종료) · DateInput md + Date Picker Popover ·· 검색(Ghost 아이콘) | 정렬
 *    (DateInput 폭은 Figma 메모대로 피커 팝오버 폭 294에 맞춥니다 — 이벤트 프레임은 336)
 *  - 3열 카드(425×213 · Core/Neutral · radius 8 · 간격 2)
 */
export function EventsPage() {
  useDocumentTitle('이벤트 전체보기');
  const [status, setStatus] = useState<EventStatus>('all');
  const [range, setRange] = useState<DateRangeValue>({ from: '', to: '' });
  const [sort, setSort] = useState<EventSort>('latest');
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const list = filterEvents({ status, from: range.from, to: range.to, q, sort });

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
          <DateRangeInput value={range} onChange={setRange} />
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
