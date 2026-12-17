import { useCallback, useRef, useState } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { Button } from './Button';
import { DropdownMenu, DropdownMenuItem } from './DropdownMenu';
import { Icon } from './Icon';
import './SortMenu.css';

/**
 * 정렬 — 기본 Button Secondary · MD (icon/arrow-up-down + "정렬"). 마이페이지 주문내역은 Ghost · SM(variant · size).
 * 누르면 버튼 아래 8에 DropdownMenu(폭 200)가 열립니다 — 필터 동작 기준 3167:27785.
 * 조건을 하나만 고르는 목록이라, 지금 정렬 기준을 Highlighted로 보여 줍니다.
 */
export function SortMenu<T extends string>({
  options,
  value,
  onChange,
  variant = 'secondary',
  size = 'md',
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  variant?: 'ghost' | 'secondary';
  size?: 'md' | 'sm';
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);
  const current = options.find((o) => o.id === value);

  return (
    <div className="sort-menu" ref={rootRef}>
      <Button
        variant={variant}
        size={size}
        icon={<Icon name="arrow-up-down" />}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`정렬: ${current?.label ?? ''}`}
        onClick={() => setOpen((v) => !v)}
      >
        정렬
      </Button>
      {open && (
        <DropdownMenu className="sort-menu__panel" role="group" aria-label="정렬 기준">
          {options.map((o) => (
            <DropdownMenuItem
              key={o.id}
              highlighted={o.id === value}
              aria-pressed={o.id === value}
              onClick={() => {
                onChange(o.id);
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
