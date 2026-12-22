import { useEffect, useId, useRef, useState, type ReactNode, type DragEvent, type KeyboardEvent } from 'react';
import { BoIcon } from './BoIcon';
import './controls.css';

/* ==========================================================================
   브라이트몰 Library 컴포넌트 중 메인 사이트 코드에 아직 없는 것 — BO에서 처음 씁니다.
   값은 모두 토큰(var(--…))으로 두어 BO 모드(Pad · Mobile · Size BO)를 그대로 따릅니다.
   ========================================================================== */

/**
 * Switch — Label Position=start
 *  Track: 폭 Control/Switch Track(48) · 높이 Spacing/6 · Radius/Full — on: Core/Accent · off: Border/Emphasized
 *  Thumb: on Spacing/5 · off Spacing/4, 흰색 — 라벨 Label · Text/Secondary · 간격 Spacing/2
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
 *  항목: 좌우 Spacing/3 · r8 · Label — 선택: Core/Background Surface + Elevation/Low · Text/Primary, 나머지 Text/Secondary
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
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
          tabIndex={o.value === value ? 0 : -1}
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
  compact = false,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label?: ReactNode;
  description?: ReactNode;
  hint?: ReactNode;
  compact?: boolean;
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
          {description && <p className="t-supporting bo-muted">{description}</p>}
        </div>
      )}
      <button
        type="button"
        className={`bo-drop__zone ${compact ? 'bo-drop__zone--compact' : ''} ${over ? 'is-over' : ''}`}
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
