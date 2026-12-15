import { useCallback, useRef, useState } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { Button } from './Button';
import { Icon } from './Icon';
import { MenuPanel, SideNavItem } from './SideNav';
import './SortMenu.css';

/**
 * 정렬 — Button Secondary · MD (icon/arrow-up-down + "정렬")
 * Figma에는 눌렀을 때의 목록이 없어, 브레드크럼 셀렉트와 같은 panelContent에 정렬 기준을 나열합니다.
 */
export function SortMenu<T extends string>({ options, value, onChange }: { options: readonly { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);
  const current = options.find((o) => o.id === value);

  return (
    <div className="sort-menu" ref={rootRef}>
      <Button
        variant="secondary"
        size="md"
        icon={<Icon name="arrow-up-down" />}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`정렬: ${current?.label ?? ''}`}
        onClick={() => setOpen((v) => !v)}
      >
        정렬
      </Button>
      {open && (
        <MenuPanel className="sort-menu__panel">
          <ul aria-label="정렬 기준">
            {options.map((o) => (
              <li key={o.id}>
                <SideNavItem
                  label={o.label}
                  labelStyle="t-supporting"
                  tone="brand"
                  selected={o.id === value}
                  aria-pressed={o.id === value}
                  onClick={() => {
                    onChange(o.id);
                    close();
                  }}
                />
              </li>
            ))}
          </ul>
        </MenuPanel>
      )}
    </div>
  );
}
