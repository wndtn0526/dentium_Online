import { useCallback, useState, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { Checkbox } from '../../../src/components/ui/Checkbox';
import { DropdownMenu, DropdownMenuDivider, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { BoIcon, type BoIconName } from './BoIcon';
import { useDismiss } from './controls';

/* ==========================================================================
   목록 화면이 함께 쓰는 도구 — 제품 목록(3364:3011) · 견적 문의(40000068:16940)
   ========================================================================== */

type Choice<T extends string> = { id: T; label: string };

function ToolMenu({ icon, label, menuLabel, checks = false, children }: { icon: BoIconName; label: string; menuLabel: string; checks?: boolean; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  return (
    <div className="bo-pop-anchor" ref={ref}>
      <Button variant="ghost" size="sm" icon={<BoIcon name={icon} size={16} />} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {label}
      </Button>
      {open && (
        <DropdownMenu className={`bo-menu bo-menu--end ${checks ? 'bo-menu--checks' : ''}`.trim()} role="group" aria-label={menuLabel}>
          {children(close)}
        </DropdownMenu>
      )}
    </div>
  );
}

/** 검색 줄 오른쪽 [정렬 · 화면설정] — 화면설정은 보이는 열을 켜고 끕니다 */
export function ListTools<S extends string, C extends string>({
  sorts,
  sort,
  onSort,
  cols,
  shown,
  onShown,
}: {
  sorts: readonly Choice<S>[];
  sort: S;
  onSort: (s: S) => void;
  cols: readonly Choice<C>[];
  shown: readonly C[];
  onShown: (c: C[]) => void;
}) {
  return (
    <div className="bo-list__tools">
      <ToolMenu icon="arrow-up-down" label="정렬" menuLabel="정렬">
        {(close) =>
          sorts.map((s) => (
            <DropdownMenuItem key={s.id} highlighted={sort === s.id} aria-pressed={sort === s.id} onClick={() => (onSort(s.id), close())}>
              {s.label}
            </DropdownMenuItem>
          ))
        }
      </ToolMenu>
      <ToolMenu icon="funnel" label="화면설정" menuLabel="보이는 열" checks>
        {() => (
          <>
            <p className="bo-menu__title t-supporting">보이는 열</p>
            {cols.map((c) => (
              <Checkbox key={c.id} listItem checked={shown.includes(c.id)} onChange={(on) => onShown(on ? [...shown, c.id] : shown.filter((x) => x !== c.id))}>
                {c.label}
              </Checkbox>
            ))}
          </>
        )}
      </ToolMenu>
    </div>
  );
}

/** 하단 플로팅 바 — [N개 선택됨 | 작업들 | 선택 해제] (3397:40605). 고른 줄이 있을 때만 그립니다 */
export function SelectionBar({ count, label, onClear, children }: { count: number; label: string; onClear: () => void; children: ReactNode }) {
  return (
    <div className="bo-bar" role="region" aria-label={label}>
      <span className="bo-bar__count">
        <Badge tone="info">{count}개</Badge>
        <span className="t-body">선택됨</span>
      </span>
      <span className="bo-bar__divider" aria-hidden />
      <div className="bo-bar__actions">{children}</div>
      <span className="bo-bar__divider" aria-hidden />
      <Button variant="ghost" size="md" onClick={onClear}>
        선택 해제
      </Button>
    </div>
  );
}

/** 하단 바 '작업하기' — 고른 줄의 상태를 한꺼번에 바꿉니다 (3387:39218) */
export function StatusMenu<T extends string>({ options, onPick }: { options: readonly Choice<T>[]; onPick: (id: T) => void }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  return (
    <div className="bo-pop-anchor" ref={ref}>
      <Button variant="ghost" size="md" selected={open} aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((v) => !v)}>
        작업하기
        <BoIcon name="chevron-down" size={16} />
      </Button>
      {open && (
        <DropdownMenu className="bo-menu bo-menu--up" role="group" aria-label="작업하기">
          <p className="bo-menu__title t-label">상태 변경</p>
          <DropdownMenuDivider />
          {options.map((o) => (
            <DropdownMenuItem key={o.id} onClick={() => (onPick(o.id), close())}>
              {o.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenu>
      )}
    </div>
  );
}
