import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';
import { useDismiss } from '../../hooks/useDismiss';
import './DatePicker.css';

/** 'YYYY-MM-DD' — 빈 문자열은 선택 안 함 */
export type DateRangeValue = { from: string; to: string };

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 보이는 달의 주 목록 — 1일이 든 주의 일요일부터 말일이 든 주의 토요일까지(4~6주) */
function monthWeeks(year: number, month: number): string[][] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  const last = new Date(year, month + 1, 0);
  const end = new Date(year, month + 1, 0 + (6 - last.getDay()));
  const weeks: string[][] = [];
  for (const d = new Date(start); d <= end; ) {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(toKey(d));
      d.setDate(d.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

type DayState = 'default' | 'today' | 'selected' | 'in-range' | 'range-start' | 'range-end' | 'outside';

/**
 * 브라이트몰 Library — Calendar (Mode=Range, Number Of Months=1) · Date Picker Popover
 * Figma 「[브라이트몰] 마이페이지」 1016:29304
 *  - 294 · 패딩 14 · 간격 10 · Core/Background Surface · Border/Default · Radius/Container · Elevation/Medium
 *  - 머리: 이전 / 다음 Ghost SM 아이콘 버튼(chevron 20) · 가운데 "YYYY년 M월" Label · Text/Primary
 *  - 요일: Supporting · Text/Secondary · 칸 38 × 20
 *  - 날짜(.CalendarDay 38, 안쪽 원 34 · Body):
 *      Default · Today(원 Border/Emphasized 1px) · Selected(원 Core/Accent · 글자 Core/On Accent)
 *      In Range(칸 Core/Accent Muted) · Range Start / End(칸 Accent Muted, 바깥쪽 모서리 16 + 원 Core/Accent)
 *      Outside(다른 달 · 칸 50% · Text/Secondary)
 *    호버 베리언트는 정의되어 있지 않아 호버 스타일을 넣지 않습니다.
 *  - 범위 고르기: 첫 클릭 = 시작일, 다음 클릭 = 종료일(시작일보다 앞이면 시작일을 다시 고름).
 *    시작일만 고른 상태에서 같은 날을 다시 누르면 선택을 지웁니다.
 *  - 종료일을 고르는 동안(필터 동작 기준 3167:27785 → 3205:7161): 시작일은 Range Start, 시작일 다음 날부터
 *    마우스(또는 키보드 포커스)가 놓인 날까지 In Range로 미리 보여 줍니다. 새 베리언트 없이 정의된 상태만 씁니다.
 *  - single: 하루만 고릅니다. 누른 날이 from · to에 함께 들어가고 바로 끝납니다.
 */
export function RangeCalendar({
  value,
  onChange,
  onComplete,
  single = false,
  today = toKey(new Date()),
}: {
  value: DateRangeValue;
  onChange: (v: DateRangeValue) => void;
  /** 종료일까지 고르면 호출 — 팝오버를 닫을 때 씁니다 */
  onComplete?: () => void;
  single?: boolean;
  today?: string;
}) {
  const initial = fromKey(value.from || value.to || today);
  const [view, setView] = useState({ y: initial.getFullYear(), m: initial.getMonth() });
  // 키보드로 옮겨 다니는 날짜(로빙 tabindex)
  const [focusKey, setFocusKey] = useState(value.from || today);
  // 종료일 미리보기 — 시작일만 고른 동안 마우스 · 포커스가 놓인 날
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  const weeks = monthWeeks(view.y, view.m);
  const inView = (k: string) => {
    const d = fromKey(k);
    return d.getFullYear() === view.y && d.getMonth() === view.m;
  };
  const visibleFocus = inView(focusKey) ? focusKey : toKey(new Date(view.y, view.m, 1));

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${visibleFocus}"]`)?.focus();
  }, [visibleFocus, view]);

  const shiftMonth = (n: number) => setView(({ y, m }) => ({ y: m + n < 0 ? y - 1 : m + n > 11 ? y + 1 : y, m: (m + n + 12) % 12 }));

  const { from, to } = value;
  const preview = from && !to && previewKey && previewKey > from ? previewKey : null;
  const stateOf = (k: string): DayState => {
    if (!inView(k)) return 'outside';
    if (from && to && from !== to) {
      if (k === from) return 'range-start';
      if (k === to) return 'range-end';
      if (k > from && k < to) return 'in-range';
    }
    if (preview) {
      if (k === from) return 'range-start';
      if (k > from && k <= preview) return 'in-range';
    }
    if (k === from || k === to) return 'selected';
    if (k === today) return 'today';
    return 'default';
  };

  const pick = (k: string) => {
    if (!inView(k)) {
      const d = fromKey(k);
      setView({ y: d.getFullYear(), m: d.getMonth() });
    }
    setFocusKey(k);
    if (single) {
      onChange({ from: k, to: k });
      onComplete?.();
      return;
    }
    if (from && !to) {
      if (k === from) return onChange({ from: '', to: '' });
      if (k < from) return onChange({ from: k, to: '' });
      onChange({ from, to: k });
      onComplete?.();
      return;
    }
    onChange({ from: k, to: '' });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, k: string) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = addDays(k, step);
    const d = fromKey(next);
    if (!inView(next)) setView({ y: d.getFullYear(), m: d.getMonth() });
    setFocusKey(next);
    moveFocus.current = true;
  };

  const label = `${view.y}년 ${view.m + 1}월`;
  return (
    <div className="calendar">
      <div className="calendar__header">
        <Button size="sm" iconOnly aria-label="이전 달" icon={<Icon name="chevron-left" />} onClick={() => shiftMonth(-1)} />
        <p className="calendar__month t-label" aria-live="polite">
          {label}
        </p>
        <Button size="sm" iconOnly aria-label="다음 달" icon={<Icon name="chevron-right" />} onClick={() => shiftMonth(1)} />
      </div>
      <div className="calendar__weekdays t-supporting" aria-hidden>
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="calendar__weeks" ref={gridRef} role="group" aria-label={`${label} 날짜`} onPointerLeave={() => setPreviewKey(null)}>
        {weeks.map((week) => (
          <div key={week[0]} className="calendar__week">
            {week.map((k) => {
              const state = stateOf(k);
              const d = fromKey(k);
              const ends = state === 'selected' || state === 'range-start' || state === 'range-end';
              return (
                <button
                  key={k}
                  type="button"
                  data-day={k}
                  className={`calendar-day calendar-day--${state}`}
                  tabIndex={k === visibleFocus ? 0 : -1}
                  aria-pressed={ends}
                  aria-current={k === today ? 'date' : undefined}
                  aria-label={`${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일${single ? (k === from ? ', 고른 날' : '') : `${k === from ? ', 시작일' : ''}${k === to ? ', 종료일' : ''}`}`}
                  onClick={() => pick(k)}
                  onKeyDown={(e) => onKeyDown(e, k)}
                  onPointerEnter={() => setPreviewKey(k)}
                  onFocus={() => setPreviewKey(k)}
                >
                  <span className="calendar-day__circle t-body">{d.getDate()}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 기간 입력 — 브라이트몰 Library "DateInput" · md(38) + Date Picker Popover
 *  - 칸: Border/Emphasized · radius 10 · 패딩 5/10 · Body · calendar 20(Icon/Secondary)
 *    자리표시 "시작일 → 종료일"은 화살표까지 Text/Secondary(Figma에서 화살표는 글자의 일부)
 *    State Rest / Hover(Input Ring/Hover) / Focused(Core/Accent 테두리 + Input Ring/Focus)
 *  - 폭은 피커 팝오버(294)와 같습니다 — Figma 메모 "캘린더 셀렉트는 피커 팝오버 폭과 동일하게 맞춥니다."
 *  - 팝오버는 칸 아래 8 · 왼쪽 맞춤(Figma 필터 1013:25419 → 1016:29304)
 */
export function DateRangeInput({
  value,
  onChange,
  className = '',
  placeholder,
  id,
  single = false,
  format = (key) => key,
}: {
  value: DateRangeValue;
  onChange: (v: DateRangeValue) => void;
  className?: string;
  /** 비어 있을 때 "시작일 → 종료일" 대신 보일 문구 (일본법인 BO "날짜를 선택해 주세요") */
  placeholder?: string;
  id?: string;
  /** 하루만 고르기 (일본법인 BO "일본 공급 시작일") */
  single?: boolean;
  /** 칸에 보일 날짜 모양 — 기본 'YYYY-MM-DD' */
  format?: (key: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);
  const empty = !value.from && !value.to;

  // 종료일까지 고르거나 Esc로 닫으면 포커스를 칸으로 돌려 둡니다(바깥을 눌러 닫을 때는 누른 곳에 둡니다).
  const closeToField = useCallback(() => {
    setOpen(false);
    fieldRef.current?.focus();
  }, []);

  // 피커가 열리면 선택한 날(없으면 오늘)로 포커스를 옮깁니다.
  useEffect(() => {
    if (open) rootRef.current?.querySelector<HTMLButtonElement>('.calendar-day[tabindex="0"]')?.focus();
  }, [open]);

  return (
    <div className={`date-input ${className}`.trim()} ref={rootRef}>
      <button
        ref={fieldRef}
        id={id}
        type="button"
        className={`date-input__field ${open ? 'is-focused' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={single ? (empty ? '날짜 선택' : `날짜 ${value.from}`) : empty ? '기간 선택' : `기간 ${value.from || '처음'}부터 ${value.to || '끝'}까지`}
        onClick={() => setOpen((v) => !v)}
      >
        {empty && placeholder ? (
          <span className="date-input__value t-body is-placeholder">{placeholder}</span>
        ) : single ? (
          <span className="date-input__value t-body">{value.from && format(value.from)}</span>
        ) : (
          <span className={`date-input__value t-body ${empty ? 'is-placeholder' : ''}`}>
            <span className={value.from ? '' : 'is-placeholder'}>{value.from ? format(value.from) : '시작일'}</span>
            <Icon name="arrow-right" size={16} className="date-input__arrow" />
            <span className={value.to ? '' : 'is-placeholder'}>{value.to ? format(value.to) : '종료일'}</span>
          </span>
        )}
        <Icon name="calendar" className="date-input__icon" />
      </button>
      {open && (
        <div className="date-picker" role="dialog" aria-label={single ? '날짜 선택' : '기간 선택'} onKeyDown={(e) => e.key === 'Escape' && closeToField()}>
          <RangeCalendar value={value} onChange={onChange} onComplete={closeToField} single={single} />
        </div>
      )}
    </div>
  );
}
