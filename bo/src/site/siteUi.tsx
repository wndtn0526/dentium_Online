import { useId, useState, type ReactNode, type RefObject } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import type { DateRangeValue } from '../../../src/components/ui/DatePicker';
import { FieldLabel, TextField } from '../../../src/components/ui/Field';
import { LANGS, langLabel, type Lang } from '../data';
import { toast } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { DateInput, Grip, SegmentedControl, Switch, useReorder, ListThumb } from '../ui/controls';
import { liveState } from './siteData';

/* ==========================================================================
   사이트 관리 탭들이 함께 쓰는 틀 — Figma 배너 3509:48286 기준
   [목록 479 | Divider | 상세] · 목록 머리(제목 20 · 설명 14) · 상세 머리(제목 · 배지 / 설명 … 취소 · 저장)
   ========================================================================== */

/** 바꾸는 중인 사본 — 저장을 눌러야 반영, 취소는 되돌림. 고른 항목이 바뀌면 새로 엽니다. */
export function useDraft<T>(source: T, key: string) {
  const [draft, setDraft] = useState(source);
  const [openKey, setOpenKey] = useState(key);
  if (openKey !== key) {
    setOpenKey(key);
    setDraft(source);
  }
  const dirty = JSON.stringify(draft) !== JSON.stringify(source);
  return { draft, setDraft, dirty, reset: () => setDraft(source) };
}

/** 저장 전 사본 — 다른 줄 · 다른 탭에 다녀와도 남아 있습니다(새로고침하면 사라집니다). 고른 항목이 바뀌는 화면은 key를 주고 새로 엽니다. */
const kept = new Map<string, unknown>();
export function useKeptDraft<T>(key: string, source: T) {
  const [draft, set] = useState<T>(() => (kept.has(key) ? (kept.get(key) as T) : source));
  const done = () => void kept.delete(key);
  return {
    draft,
    setDraft: (next: T) => {
      kept.set(key, next);
      set(next);
    },
    dirty: JSON.stringify(draft) !== JSON.stringify(source),
    /** 저장한 뒤 */
    done,
    reset: () => {
      done();
      set(source);
    },
  };
}

/** 저장할 때 빠진 필수값 — 저장을 눌렀을 때부터 칸마다 표시하고, 첫 칸으로 옮겨 줍니다 */
export type Problem = { key: string; text: string };
export const problemsOf = (...list: [ok: boolean, key: string, text: string][]): Problem[] => list.filter(([ok]) => !ok).map(([, key, text]) => ({ key, text }));
export function useRequired(problems: Problem[], box: RefObject<HTMLElement | null>, onFail?: () => void) {
  const [tried, setTried] = useState(false);
  return {
    err: (key: string) => (tried ? problems.find((x) => x.key === key)?.text : undefined),
    check: () => {
      setTried(problems.length > 0);
      if (!problems.length) return true;
      onFail?.();
      toast(problems[0].text);
      window.setTimeout(() => box.current?.querySelector('.is-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
      return false;
    },
    clear: () => setTried(false),
  };
}

export function Split({ list, detail, className = '' }: { list: ReactNode; detail: ReactNode; className?: string }) {
  return (
    <div className={`bo-split ${className}`.trim()}>
      <div className="bo-split__list">{list}</div>
      <span className="bo-split__vr" aria-hidden />
      <div className="bo-split__detail">{detail}</div>
    </div>
  );
}

/** 목록 머리 — Frame 185: [제목 t-h2 · 설명 t-body] … 오른쪽 버튼 */
export function ColHead({ id, title, desc, action }: { id?: string; title: ReactNode; desc?: ReactNode; action?: ReactNode }) {
  return (
    <div className="bo-colhead">
      <div className="bo-colhead__text">
        <h2 id={id} className="t-h2">
          {title}
        </h2>
        {desc && <p className="t-body bo-muted">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

/** 머리 오른쪽 — [추가 동작 · 16 · 취소 · 8 · 저장] */
export function SaveButtons({ extra, onCancel, onSave, saveLabel = '저장' }: { extra?: ReactNode; onCancel?: () => void; onSave: () => void; saveLabel?: string }) {
  return (
    <div className="bo-dhead__actions">
      {extra}
      <span className="bo-dhead__buttons">
        {onCancel && (
          <Button variant="secondary" size="md" onClick={onCancel}>
            취소
          </Button>
        )}
        <Button variant="primary" size="md" onClick={onSave}>
          {saveLabel}
        </Button>
      </span>
    </div>
  );
}

/** [취소 · 저장하기] — 바뀐 내용이 있을 때만 되돌리고 저장합니다. check가 false면(필수값 빠짐) 저장하지 않습니다. */
export function DraftButtons({ dirty, onReset, onSave, check }: { dirty: boolean; onReset: () => void; onSave: () => void; check?: () => boolean }) {
  return (
    <SaveButtons
      saveLabel="저장하기"
      onCancel={() => {
        onReset();
        if (dirty) toast('바꾼 내용을 되돌렸어요');
      }}
      onSave={() => {
        if (check && !check()) return;
        if (dirty) onSave();
        else toast('바뀐 내용이 없어요');
      }}
    />
  );
}

/** 상세 머리 — Frame 184: [제목 · 배지 / 설명] … [추가 동작 · 취소 · 저장] */
export function DetailHead({
  eyebrow,
  title,
  badge,
  desc,
  extra,
  onCancel,
  onSave,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  badge?: ReactNode;
  desc?: ReactNode;
  extra?: ReactNode;
  onCancel?: () => void;
  onSave: () => void;
}) {
  return (
    <div className="bo-dhead">
      <div className="bo-dhead__text">
        {eyebrow && <span className="t-supporting bo-muted">{eyebrow}</span>}
        <div className="bo-dhead__title">
          <h2 className="t-h2">{title}</h2>
          {badge}
        </div>
        {desc && <p className="t-body bo-muted">{desc}</p>}
      </div>
      <SaveButtons extra={extra} onCancel={onCancel} onSave={onSave} />
    </div>
  );
}

/** 언어 고르기 — SegmentedControl MD (日本語 · English · 한국어) + 오른쪽 설명 */
export function LangSeg({ value, onChange, note }: { value: Lang; onChange: (l: Lang) => void; note?: ReactNode; filled?: (l: Lang) => boolean }) {
  return (
    <div className="bo-langseg">
      <SegmentedControl
        label="입력 언어"
        value={value}
        onChange={onChange}
        options={LANGS.map((l) => ({ value: l, label: langLabel[l] }))}
      />
      {note && <p className="t-supporting bo-muted">{note}</p>}
    </div>
  );
}

/** 노출 상태 배지 — 노출 중(Green) · 예약 · 종료 · 숨김(Neutral) */
export function LiveBadge({ visible, from = '', to = '', today }: { visible: boolean; from?: string; to?: string; today: string }) {
  const s = liveState(visible, from, to, today);
  const label = { live: '노출 중', scheduled: '예약', ended: '종료', off: '숨김' }[s];
  return <Badge tone={s === 'live' ? 'green' : 'gray'}>{label}</Badge>;
}

/** 라벨 · 설명 묶음 — 라벨 바로 아래 Supporting 설명, 입력칸까지 4 */
function LabelDesc({ id, label, required, description, soft }: { id: string; label: string; required?: boolean; description?: string; soft?: boolean }) {
  return (
    <div className="bo-label-desc">
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      {description && <span className={`t-supporting ${soft ? 'bo-soft' : 'bo-muted'}`}>{description}</span>}
    </div>
  );
}

/** 칸 묶음의 오류 표시 — Field(status=error)와 같은 모양: 안쪽 칸 테두리 · 연한 빨강 배경 · 아래 문구 */
export function FieldError({ error, children }: { error?: string | null; children: ReactNode }) {
  return (
    <div className={`ds-field__status ${error ? 'is-error' : ''}`.trim()}>
      {children}
      {error && <p className="ds-field__message t-supporting">{error}</p>}
    </div>
  );
}

/** TextInput · lg — 라벨 아래 설명이 있는 한 줄 입력 */
export function DescField({
  label,
  required,
  description,
  className = '',
  ...input
}: { label: string; required?: boolean; description: string; className?: string; value: string; onValueChange: (v: string) => void; placeholder?: string; error?: string }) {
  const id = useId();
  return (
    <div className={`ds-field bo-field-lg ${className}`.trim()}>
      <LabelDesc id={id} label={label} required={required} description={description} soft />
      <TextField id={id} aria-required={required || undefined} {...input} />
    </div>
  );
}

/** FileInput · mode=input — 라벨 · 설명 · [↑ 파일 선택 / 파일 이름] (배너 이미지 lg · 주력 라인 자료 md) */
export function FileInput({
  label,
  required,
  description,
  soft,
  fileName,
  onFile,
  accept = 'image/*',
  size = 'lg',
  error,
  className = '',
}: {
  label: string;
  required?: boolean;
  description?: string;
  /** 설명 글자를 옅게(.bo-soft) */
  soft?: boolean;
  fileName?: string;
  onFile: (url: string, name: string) => void;
  accept?: string;
  size?: 'lg' | 'md';
  error?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`ds-field bo-field-${size} ${className}`.trim()}>
      <LabelDesc id={id} label={label} required={required} description={description} soft={soft} />
      <FieldError error={error}>
        <label className="ds-field__control bo-file-input t-body">
          <BoIcon name="arrow-up" size={16} />
          <span className={fileName ? 'bo-file-input__name' : 'bo-file-input__placeholder'}>{fileName || '파일 선택'}</span>
          <input
            id={id}
            type="file"
            accept={accept}
            className="bo-sr"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(URL.createObjectURL(f), f.name);
              e.target.value = '';
            }}
          />
        </label>
      </FieldError>
    </div>
  );
}

/** DateInput · lg — 라벨 · 설명 · [시작 → 끝 📅] (피커 248 · Calendar Mode=Range). single이면 하루만 */
export function PeriodField({
  label,
  required,
  description,
  value,
  onChange,
  single,
  error,
  className = '',
}: {
  label: string;
  required?: boolean;
  description?: string;
  value: DateRangeValue;
  onChange: (v: DateRangeValue) => void;
  single?: boolean;
  error?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`ds-field ${className}`.trim()}>
      <LabelDesc id={id} label={label} required={required} description={description} />
      <FieldError error={error}>
        <DateInput id={id} value={value} onChange={onChange} single={single} placeholder="날짜를 선택해 주세요" />
      </FieldError>
    </div>
  );
}

/** 이미지 자리 — 이미지가 없으면 Core/Background Muted 판에 이름 · 권장 크기 */
export function ImageBox({ src, label, size, className = '', action }: { src?: string | null; label: string; size?: string; className?: string; action?: ReactNode }) {
  return (
    <div className={`bo-imgbox ${src ? 'has-image' : ''} ${className}`.trim()}>
      {src ? (
        <img src={src} alt={label} />
      ) : (
        <span className="bo-imgbox__empty t-body">
          <span>{label}</span>
          {size && <span>{size}</span>}
        </span>
      )}
      {action && <span className="bo-imgbox__action">{action}</span>}
    </div>
  );
}

/** 목록 한 줄 — 손잡이 · [이름 / 설명] · 스위치 · 배지. 누르면 오른쪽에 엽니다. */
export function PickRow({
  selected,
  onSelect,
  grip,
  thumb,
  title,
  sub,
  switchLabel,
  checked,
  onToggle,
  badge,
  badgeSlot = false,
}: {
  /** 목록의 일부 줄에만 배지가 있을 때 빈 칸을 남겨 스위치 자리를 맞춥니다 */
  badgeSlot?: boolean;
  selected: boolean;
  onSelect: () => void;
  grip?: ReactNode;
  thumb?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  switchLabel?: string;
  checked?: boolean;
  onToggle?: (v: boolean) => void;
  badge?: ReactNode;
}) {
  return (
    <div className={`bo-pickrow ${selected ? 'is-selected' : ''}`}>
      {grip}
      <button type="button" className="bo-pickrow__main" aria-current={selected ? 'true' : undefined} onClick={onSelect}>
        {thumb}
        <span className="bo-pickrow__text">
          <span className="t-label bo-pickrow__title">{title}</span>
          {sub && <span className="t-supporting bo-muted">{sub}</span>}
        </span>
      </button>
      {onToggle && switchLabel && <Switch label={switchLabel} hideLabel checked={!!checked} onChange={onToggle} />}
      {(badge || badgeSlot) && <span className="bo-pickrow__badge">{badge}</span>}
    </div>
  );
}

/** 순서 목록 — 손잡이 · 번호 · 사진 · 이름 · 설명 … 맨 위로 이동 · 빼기 (드래그 · ↑↓ 키) */
export function OrderList<T extends { id: string }>({
  items,
  onChange,
  render,
  label,
  start = 0,
  removeLabel = '빼기',
  sections = [],
}: {
  items: T[];
  onChange: (next: T[]) => void;
  render: (item: T) => { thumb?: string | null; icon?: ReactNode; name: string; sub?: ReactNode; link?: string };
  label: string;
  start?: number;
  removeLabel?: string;
  /** 줄 사이 묶음 이름 — at번째 줄 앞에 넣습니다 (추천 제품 "첫 화면 (1~5)") */
  sections?: { at: number; label: string }[];
}) {
  const { rowProps, handleProps } = useReorder(items, onChange);
  return (
    <ol className="bo-olist" aria-label={label}>
      {items.map((it, i) => {
        const r = render(it);
        const sec = sections.find((x) => x.at === i);
        return [
          sec && (
            <li key={`sec-${sec.at}`} className="bo-olist__group t-h4 bo-muted" aria-hidden>
              {sec.label}
            </li>
          ),
          <li key={it.id} className="bo-order-row bo-olist__row" {...rowProps(it.id)}>
            <span className="bo-order-row__main">
              <Grip {...handleProps(it.id, r.name)} />
              <span className="bo-order-row__index t-body">{start + i + 1}</span>
              {r.icon}
              {r.thumb !== undefined && <ListThumb size={40} src={r.thumb} />}
              <span className="bo-olist__text">
                {r.link ? (
                  <a className="bo-order-row__name t-body" href={r.link}>
                    {r.name}
                  </a>
                ) : (
                  <span className="bo-order-row__name t-body">{r.name}</span>
                )}
                {r.sub && <span className="t-supporting bo-muted">{r.sub}</span>}
              </span>
            </span>
            <span className="bo-order-row__end">
              <button type="button" className="bo-text-btn t-body" disabled={start + i === 0} onClick={() => onChange([it, ...items.filter((x) => x.id !== it.id)])}>
                맨 위로 이동
              </button>
              <Button variant="ghost" size="sm" onClick={() => onChange(items.filter((x) => x.id !== it.id))}>
                {removeLabel}
              </Button>
            </span>
          </li>,
        ];
      })}
    </ol>
  );
}

export const plusIcon = <BoIcon name="plus" size={16} />;
