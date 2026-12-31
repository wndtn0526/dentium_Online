import { useCallback, useState } from 'react';
import { RangeCalendar, type DateRangeValue } from '../../../src/components/ui/DatePicker';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { TokenTrigger } from '../../../src/components/ui/FilterToken';
import { formatDate } from '../data';
import { useDismiss } from '../ui/controls';

/** all이면 전체, 숫자면 마지막 접수일부터 거슬러 N일, 아니면 직접 고른 기간 */
export type Period = 'all' | 7 | 30 | DateRangeValue;
const PRESETS = [
  { value: 'all', label: '전체' },
  { value: 7, label: '최근 7일' },
  { value: 30, label: '최근 30일' },
] as const;

export const periodText = (p: Period) => {
  const preset = PRESETS.find((x) => x.value === p);
  if (preset) return preset.label;
  const { from, to } = p as DateRangeValue;
  return from === to ? formatDate(from) : `${formatDate(from)} ~ ${formatDate(to)}`;
};

/** 집계 기간 토큰 — 메뉴 160(전체 · 최근 7일 · 최근 30일 · 직접 선택), 직접 선택은 달력으로 이어집니다 */
export function PeriodToken({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const [open, setOpen] = useState<null | 'menu' | 'calendar'>(null);
  const [range, setRange] = useState<DateRangeValue>({ from: '', to: '' });
  const close = useCallback(() => setOpen(null), []);
  const ref = useDismiss(open !== null, close);
  const custom = typeof value === 'object';
  return (
    <div className="filter-token" ref={ref}>
      <TokenTrigger label="집계 기간" value={periodText(value)} active={value !== 'all'} open={open !== null} onClick={() => setOpen(open ? null : 'menu')} />
      {open === 'menu' && (
        <DropdownMenu className="filter-token__panel bo-inq__period" role="group" aria-label="집계 기간">
          {PRESETS.map((p) => (
            <DropdownMenuItem key={p.value} highlighted={value === p.value} aria-pressed={value === p.value} onClick={() => (onChange(p.value), close())}>
              {p.label}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem
            highlighted={custom}
            aria-pressed={custom}
            onClick={() => {
              setRange(custom ? value : { from: '', to: '' });
              setOpen('calendar');
            }}
          >
            직접 선택
          </DropdownMenuItem>
        </DropdownMenu>
      )}
      {open === 'calendar' && (
        <div className="bo-date">
          <div className="date-picker" role="dialog" aria-label="집계 기간 직접 선택">
            <RangeCalendar
              value={range}
              onChange={(v) => {
                setRange(v);
                if (v.from && v.to) onChange(v);
              }}
              onComplete={close}
            />
          </div>
        </div>
      )}
    </div>
  );
}
