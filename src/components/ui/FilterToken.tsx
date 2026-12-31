import { useCallback, useRef, useState } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { Divider } from './Divider';
import { DropdownMenu, DropdownMenuItem } from './DropdownMenu';
import { Icon } from './Icon';
import { TokenButton } from './Token';
import './FilterToken.css';

/**
 * 토큰형 필터 — 필터 동작 기준(공통 컴포넌트) 3167:27785
 *  - 토큰: Token MD · 라벨 Supporting + 값 14 Bold(오른쪽 4) + chevron-down 16
 *    아무것도 고르지 않으면 Color=Default "전체", 고르면 Color=Blue(라벨 Blue/Text)
 *  - 패널은 토큰 아래 8 · 왼쪽 맞춤
 */
type Option<T extends string> = { id: T; label: string };

function useOpen() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);
  return { open, setOpen, close, rootRef };
}

export function TokenTrigger({ label, value, active, open, onClick }: { label: string; value: string; active: boolean; open: boolean; onClick: () => void }) {
  return (
    <TokenButton
      tone={active ? 'blue' : 'default'}
      aria-haspopup="true"
      aria-expanded={open}
      aria-label={`${label}: ${value}`}
      onClick={onClick}
      endIcon={
        <span className="filter-token__end">
          <span className="filter-token__value">{value}</span>
          <Icon name="chevron-down" size={16} />
        </span>
      }
    >
      {label}
    </TokenButton>
  );
}

/**
 * 조건을 하나만 거는 필터 — DropdownMenu에서 하나를 고릅니다(고른 항목 Highlighted).
 * 목록에 "전체"가 없어, 고른 항목을 다시 누르면 선택을 풀고 "전체"로 돌아갑니다.
 */
export function SelectFilterToken<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (v: T | null) => void;
}) {
  const { open, setOpen, close, rootRef } = useOpen();
  const current = options.find((o) => o.id === value);
  return (
    <div className="filter-token" ref={rootRef}>
      <TokenTrigger label={label} value={current?.label ?? '전체'} active={!!current} open={open} onClick={() => setOpen((v) => !v)} />
      {open && (
        <DropdownMenu className="filter-token__panel" role="group" aria-label={label}>
          {options.map((o) => (
            <DropdownMenuItem
              key={o.id}
              highlighted={o.id === value}
              aria-pressed={o.id === value}
              onClick={() => {
                onChange(o.id === value ? null : o.id);
                close();
              }}
            >
              {o.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenu>
      )}
    </div>
  );
}

/**
 * 조건을 여러 개 거는 필터 — Popover "필터 추가": 체크박스 목록 · 적용(Primary MD) · 초기화(Ghost MD)
 *  - Popover Surface 312 · 패딩 Spacing/3 · 간격 Spacing/2 · Radius/Container · Elevation/Low, 내용 간격 12
 *  - 목록 줄(MenuItem) 높이 36 · 패딩 6 / 8 · Checkbox sm(라벨 Label · Text/Secondary)
 *  - 토큰 값: 하나 = 그 이름, 여럿 = "첫 이름 외 N"
 *  - 체크는 적용을 눌러야 반영되고, 초기화는 체크를 모두 풉니다(적용 전까지 목록은 그대로).
 */
export function CheckboxFilterToken<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<T>[];
  value: readonly T[];
  onChange: (v: T[]) => void;
}) {
  const { open, setOpen, close, rootRef } = useOpen();
  const [draft, setDraft] = useState<T[]>([]);
  const chosen = options.filter((o) => value.includes(o.id));
  const text = chosen.length === 0 ? '전체' : chosen.length === 1 ? chosen[0].label : `${chosen[0].label} 외 ${chosen.length - 1}`;

  return (
    <div className="filter-token" ref={rootRef}>
      <TokenTrigger
        label={label}
        value={text}
        active={chosen.length > 0}
        open={open}
        onClick={() => {
          if (!open) setDraft([...value]);
          setOpen((v) => !v);
        }}
      />
      {open && (
        <div className="filter-popover filter-token__panel" role="dialog" aria-label={`${label} 필터 추가`}>
          <p className="filter-popover__title t-label">필터 추가</p>
          <div className="filter-popover__content">
            <Divider />
            <ul className="filter-popover__list" aria-label={label}>
              {options.map((o) => (
                <li key={o.id} className="filter-popover__item">
                  <Checkbox
                    checked={draft.includes(o.id)}
                    onChange={(on) => setDraft((d) => (on ? options.filter((x) => d.includes(x.id) || x.id === o.id).map((x) => x.id) : d.filter((x) => x !== o.id)))}
                  >
                    {o.label}
                  </Checkbox>
                </li>
              ))}
            </ul>
            <Divider />
            <div className="filter-popover__actions">
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  onChange(draft);
                  close();
                }}
              >
                적용
              </Button>
              <Button variant="ghost" size="md" onClick={() => setDraft([])}>
                초기화
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
