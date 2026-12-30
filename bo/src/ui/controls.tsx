import { useEffect, useId, useRef, useState, type ReactNode, type DragEvent, type KeyboardEvent } from 'react';
import { DateRangeInput, type DateRangeValue } from '../../../src/components/ui/DatePicker';
import { FieldLabel } from '../../../src/components/ui/Field';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { Badge } from '../../../src/components/ui/Badge';
import { TokenButton } from '../../../src/components/ui/Token';
import { Button } from '../../../src/components/ui/Button';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { Pagination } from '../../../src/components/ui/Pagination';
import { formatDate } from '../data';
import { BoIcon } from './BoIcon';
import './controls.css';
import './table.css';
import './order-row.css';
import './menu.css';

/* ==========================================================================
   브라이트몰 Library 컴포넌트 중 메인 사이트 코드에 아직 없는 것 — BO에서 처음 씁니다.
   값은 모두 토큰(var(--…))으로 두어 BO 모드(Pad · Mobile · Size BO)를 그대로 따릅니다.
   ========================================================================== */

/**
 * Switch — Label Position=start
 *  Track: 폭 Control/Switch Track(BO 40) · 높이 Spacing/6 · Radius/Full — on: Core/Accent · off: Border/Emphasized
 *  Thumb: 켜짐 Spacing/5(20) 오른쪽 2 · 꺼짐 Spacing/4(16) 왼쪽 4, 흰색 — 라벨 Label · Text/Secondary · 간격 Spacing/2
 */
export function Switch({
  checked,
  onChange,
  label,
  hideLabel = false,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hideLabel?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className={`bo-switch ${disabled ? 'is-disabled' : ''}`}>
      <span className={hideLabel ? 'bo-sr' : 'bo-switch__label t-label'}>{label}</span>
      <input type="checkbox" role="switch" className="bo-switch__input" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className={`bo-switch__track ${checked ? 'is-on' : ''}`} aria-hidden>
        <span className="bo-switch__thumb" />
      </span>
    </label>
  );
}

/**
 * SegmentedControl · MD
 *  틀: Core/Background Muted · 안쪽 Spacing/half · 높이 Element/Medium · r10
 *  항목: 좌우 Spacing/3 · r8 · Label — 선택: Core/Background Surface + Elevation/Low · Text/Accent, 나머지 #595959
 *  value가 ''이면 아무 항목도 고르지 않은 상태입니다 (대시보드에서 조회 기간을 직접 골랐을 때)
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T | '';
  onChange: (v: T) => void;
  label: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (i + (e.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div className="bo-seg" role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => void (refs.current[i] = el)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value || (value === '' && i === 0) ? 0 : -1}
          className={`bo-seg__item t-label ${o.value === value ? 'is-selected' : ''}`}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Radio / RadioListItem · sm — 원 Control/Small(22 → BO 18) · 위아래 Spacing/1 · 간격 Spacing/2
 *  선택: Core/Accent 채우기 + Core/On Accent 점(Spacing/2) — 라벨 Label · 설명 Supporting · Text/Secondary
 */
export function RadioItem({
  name,
  checked,
  onChange,
  label,
  description,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: ReactNode;
  description?: ReactNode;
}) {
  return (
    <label className="bo-radio">
      <input type="radio" className="bo-radio__input" name={name} checked={checked} onChange={onChange} />
      <span className="bo-radio__dot" aria-hidden />
      <span className="bo-radio__text">
        <span className="t-label">{label}</span>
        {description && <span className="t-supporting bo-muted">{description}</span>}
      </span>
    </label>
  );
}

/**
 * Selector + 목록 팝오버 — Figma 새 제품 등록 3461:41876 · Popover 3461:41926
 *  칸: Selector(높이 Element/Large · md는 Element/Medium) — 열려 있거나 포커스면 focused(Core/Accent 테두리 + Input Ring/Focus)
 *  목록: 칸 바로 아래 8 · 칸과 같은 폭 · Core/Background Surface · Radius/Container · Elevation/Medium · 안쪽 Spacing/1 · 항목 간격 2
 *  항목: DropdownMenuItem(36) — Highlighted(Core/Background Muted)는 처음엔 지금 고른 값, 키보드 ↑ ↓와 마우스(호버 베리언트가 없어 Highlighted)로 옮깁니다.
 *  아래 공간이 모자라면 위로 엽니다. Enter · Space 고르기, Esc 닫기, 글자 입력으로 그 글자로 시작하는 항목으로 이동.
 */
export function Select({
  label,
  required,
  description,
  value,
  options,
  onChange,
  placeholder = '옵션을 선택하세요',
  size = 'lg',
  error,
  className = '',
  ariaLabel,
  quiet = false,
  listTitle,
}: {
  label?: string;
  required?: boolean;
  description?: ReactNode;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (v: string) => void;
  placeholder?: string;
  size?: 'lg' | 'md';
  error?: string | null;
  className?: string;
  ariaLabel?: string;
  /** 고른 값 글자를 Text/Secondary로 (BEST 집계 설정 · 제품 편집 기본 정보) */
  quiet?: boolean;
  /** 목록 맨 위 제목 줄 — Popover 3805:19720 "종류" */
  listTitle?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const selectedIndex = options.findIndex((o) => o.value === value);
  const current = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const show = () => {
    const r = trigger.current?.getBoundingClientRect();
    const need = Math.min(options.length * 38 + 8 + (listTitle ? 24 : 0), 320) + 8;
    setUp(!!r && window.innerHeight - r.bottom < need && r.top > window.innerHeight - r.bottom);
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };
  const pick = (i: number) => {
    const o = options[i];
    if (o) onChange(o.value);
    setOpen(false);
    trigger.current?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // 모달 Esc(닫기)까지 가지 않게
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(last, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setActive(e.key === 'Home' ? 0 : last);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(active);
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key.length === 1) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now };
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) setActive(i);
    }
  };

  return (
    <div className={`ds-field bo-select bo-select--${size} ${quiet ? 'bo-select--quiet' : ''} ${className}`.trim()}>
      {(label || description) && (
        <div className="bo-select__head">
          {label && (
            <FieldLabel id={`${id}-label`} required={required}>
              {label}
            </FieldLabel>
          )}
          {description && <p className="t-supporting bo-muted">{description}</p>}
        </div>
      )}
      <div className={`ds-field__status ${error ? 'is-error' : ''}`}>
        <div className="bo-select__box" ref={box}>
          <button
            ref={trigger}
            type="button"
            role="combobox"
            className={`bo-select__trigger t-body ${open ? 'is-open' : ''} ${current ? '' : 'is-placeholder'}`}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? `${id}-list` : undefined}
            aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
            aria-labelledby={label ? `${id}-label ${id}-value` : undefined}
            aria-label={label ? undefined : ariaLabel}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-msg` : undefined}
            aria-required={required || undefined}
            onClick={() => (open ? setOpen(false) : show())}
            onKeyDown={onKey}
          >
            <span className="bo-select__value" id={`${id}-value`}>
              {current?.label ?? placeholder}
            </span>
            <BoIcon name={error ? 'circle-alert' : 'chevron-down'} size={16} className="bo-select__icon" />
          </button>
          {open && (
            <div ref={list} id={`${id}-list`} role="listbox" aria-labelledby={label ? `${id}-label` : undefined} aria-label={label ? undefined : ariaLabel} className={`ds-dropdown bo-select__list ${up ? 'is-up' : ''}`}>
              {listTitle && (
                <p className="bo-menu__cap" aria-hidden>
                  {listTitle}
                </p>
              )}
              {options.map((o, i) => (
                <div
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={o.value === value}
                  className={`ds-dropdown-item t-label ${i === active ? 'is-highlighted' : ''}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => i !== active && setActive(i)}
                  onClick={() => pick(i)}
                >
                  <span className="ds-dropdown-item__label">{o.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {error && (
          <p className="ds-field__message t-supporting" id={`${id}-msg`}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/** 목록 사진 — Thumbnail(안쪽 테두리 Border/Default) · 표 32 · 고르기 목록과 순서 줄 40. 사진이 없으면 자리 아이콘 */
export function ListThumb({ src, size = 32 }: { src?: string | null; size?: 32 | 40 }) {
  return <Thumbnail bordered className={`bo-thumb-${size}`} src={src ?? undefined} variant={src ? 'image' : 'placeholder'} iconSize={16} alt="" />;
}

/**
 * DateInput + Date Picker Popover(248 · Calendar Mode=Range)
 *  높이 Element/Large(lg · 배너 노출 기간) · Element/Medium(md · 대시보드 조회 기간) · 날짜 모양 '2026. 12. 18'
 *  single이면 하루만 고릅니다(신제품 "일본 공급 시작일")
 */
export function DateInput({
  size = 'lg',
  className = '',
  ...input
}: { id?: string; value: DateRangeValue; onChange: (v: DateRangeValue) => void; placeholder: string; size?: 'lg' | 'md'; single?: boolean; className?: string }) {
  return <DateRangeInput className={`bo-date bo-date--${size} ${className}`.trim()} format={formatDate} {...input} />;
}

/** TextInput (startIcon=search) — 높이 Element/Large(lg) · Element/Medium(md) */
export function SearchInput({
  value,
  onChange,
  placeholder,
  size = 'lg',
  label,
  autoFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  size?: 'lg' | 'md';
  label: string;
  autoFocus?: boolean;
}) {
  return (
    <label className={`bo-search bo-search--${size}`}>
      <BoIcon name="search" size={16} />
      <input type="search" className="t-body" aria-label={label} placeholder={placeholder} value={value} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/**
 * FileInput · mode=dropzone — 점선(Border/Emphasized 4,4) · Radius/Element · 안쪽 Spacing/6 · Spacing/4
 *  끌어다 놓기와 클릭 둘 다 받습니다.
 */
export function DropZone({
  accept,
  multiple = true,
  onFiles,
  label,
  description,
  hint,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label?: ReactNode;
  description?: ReactNode;
  hint?: ReactNode;
}) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const files = [...e.dataTransfer.files];
    if (files.length) onFiles(files);
  };
  return (
    <div className="bo-drop">
      {(label || description) && (
        <div className="bo-drop__head">
          {label && (
            <label htmlFor={id} className="t-label bo-muted">
              {label}
            </label>
          )}
          {description && <p className="t-supporting bo-soft">{description}</p>}
        </div>
      )}
      <button
        type="button"
        className={`bo-drop__zone ${over ? 'is-over' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        <BoIcon name="arrow-up" size={20} />
        <span className="t-body bo-muted">{hint ?? '파일 선택'}</span>
      </button>
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        className="bo-sr"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          if (files.length) onFiles(files);
          e.target.value = '';
        }}
      />
    </div>
  );
}

/**
 * Modal — 딤(Core/Overlay) + 배경 블러 · 흰 판 r16 · 안쪽 24 · 간격 20
 *  Esc · 딤 클릭으로 닫힙니다. 열리면 첫 입력칸(없으면 판)에 포커스.
 */
export function Modal({
  title,
  onClose,
  onBack,
  width = 520,
  children,
  footer,
  className = '',
}: {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  width?: number;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = panel.current?.querySelector<HTMLElement>('input:not([type=radio]), select, textarea');
    (first ?? panel.current)?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = before;
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="bo-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} className={`bo-modal__panel ${className}`} style={{ width }} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className="bo-modal__head">
          {onBack && (
            <button type="button" className="bo-icon-btn" aria-label="이전" onClick={onBack}>
              <BoIcon name="chevron-left" size={20} />
            </button>
          )}
          <h2 id={titleId} className="bo-modal__title">
            {title}
          </h2>
          <button type="button" className="bo-icon-btn" aria-label="닫기" onClick={onClose}>
            <BoIcon name="x" size={20} />
          </button>
        </div>
        {children}
        {footer && <div className="bo-modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

/** 바깥을 누르거나 Esc를 누르면 닫히는 팝오버 · 메뉴 */
export function useDismiss(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose();
    const t = window.setTimeout(() => document.addEventListener('pointerdown', onDown), 0);
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
  return ref;
}

/**
 * 끌어서 순서 바꾸기 — 손잡이(grip)를 잡았을 때만 줄이 끌립니다(줄 안 입력칸은 그대로 쓸 수 있게).
 * 손잡이에 포커스한 뒤 ↑ · ↓ 키로도 옮길 수 있습니다.
 */
export function useReorder<T extends { id: string }>(items: T[], onChange: (next: T[]) => void, axis: 'y' | 'x' = 'y') {
  const [armed, setArmed] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<{ id: string; after: boolean } | null>(null);
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };
  const rowProps = (id: string) => ({
    draggable: armed === id,
    'data-dragging': dragging === id || undefined,
    'data-drop': over && over.id === id && dragging !== id ? (over.after ? 'after' : 'before') : undefined,
    onDragStart: (e: DragEvent) => {
      setDragging(id);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', id);
    },
    onDragOver: (e: DragEvent) => {
      if (!dragging) return;
      e.preventDefault();
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setOver({ id, after: axis === 'x' ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2 });
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      if (!dragging || !over) return;
      const from = items.findIndex((x) => x.id === dragging);
      let to = items.findIndex((x) => x.id === over.id) + (over.after ? 1 : 0);
      if (from < to) to -= 1;
      move(from, to);
    },
    onDragEnd: () => {
      setDragging(null);
      setOver(null);
      setArmed(null);
    },
  });
  const handleProps = (id: string, label: string) => ({
    'aria-label': `${label} 순서 옮기기 (${axis === 'x' ? '← →' : '↑ ↓'})`,
    onPointerDown: () => setArmed(id),
    onPointerUp: () => setArmed(null),
    onKeyDown: (e: KeyboardEvent) => {
      const [prev, next] = axis === 'x' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
      if (e.key !== prev && e.key !== next) return;
      e.preventDefault();
      const i = items.findIndex((x) => x.id === id);
      move(i, i + (e.key === prev ? -1 : 1));
      const btn = e.currentTarget as HTMLElement;
      requestAnimationFrame(() => btn.focus());
    },
  });
  return { rowProps, handleProps, move };
}

/** 손잡이 — icon/grip-vertical(16) */
export function Grip(props: ReturnType<ReturnType<typeof useReorder>['handleProps']>) {
  return (
    <button type="button" className="bo-grip" {...props}>
      <BoIcon name="grip-vertical" size={16} />
    </button>
  );
}

export function Toast({ text }: { text: string }) {
  return (
    <div className="bo-toast t-label" role="status">
      {text}
    </div>
  );
}

/**
 * 개수 토큰 — Token(MD) + Badge(Pill). 고르면 Token Color=Blue.
 * 제품 목록 상태 칩 · 대시보드 할 일 칩에서 씁니다. "전체"(info)는 고르지 않았을 때 Neutral 배지.
 */
export function StatusChip({
  label,
  count,
  active,
  tone,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  tone: 'info' | 'green' | 'blue' | 'yellow' | 'gray';
  onClick: () => void;
}) {
  return (
    <TokenButton tone={active ? 'blue' : 'default'} size="md" aria-pressed={active} onClick={onClick} endIcon={<Badge tone={tone === 'info' && !active ? 'gray' : tone}>{count}</Badge>}>
      {label}
    </TokenButton>
  );
}

/**
 * 목록 아래 [Pagination · 8 · "10개씩 보기"] — Figma 제품 목록 3397:53995(Ghost MD) · BEST 3562:34348(Ghost SM)
 *  "N개씩 보기"를 누르면 위로 목록이 열리고(오른쪽 끝 맞춤), 고르면 첫 페이지로 갑니다.
 */
export function PagerGroup({
  page,
  total,
  onPage,
  pageSize,
  onPageSize,
  label,
  buttonSize = 'md',
}: {
  page: number;
  total: number;
  onPage: (p: number) => void;
  pageSize: number;
  onPageSize: (n: number) => void;
  label: string;
  buttonSize?: 'sm' | 'md';
}) {
  const [open, setOpen] = useState(false);
  const close = useRef(() => setOpen(false)).current;
  const ref = useDismiss(open, close);
  return (
    <div className="bo-pager">
      <Pagination page={page} total={total} onChange={onPage} label={label} />
      <div className="bo-pop-anchor" ref={ref}>
        <Button variant="ghost" size={buttonSize} aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((v) => !v)}>
          {pageSize}개씩 보기
          <BoIcon name="chevron-down" size={16} />
        </Button>
        {open && (
          <DropdownMenu className="bo-menu bo-menu--up bo-menu--end" role="group" aria-label="한 페이지에 보기">
            {[10, 20, 50].map((n) => (
              <DropdownMenuItem
                key={n}
                highlighted={pageSize === n}
                onClick={() => {
                  onPageSize(n);
                  onPage(1);
                  setOpen(false);
                }}
              >
                {n}개씩 보기
              </DropdownMenuItem>
            ))}
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
