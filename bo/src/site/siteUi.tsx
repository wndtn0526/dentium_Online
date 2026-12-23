import { useEffect, useId, useState, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { DateRangeInput, type DateRangeValue } from '../../../src/components/ui/DatePicker';
import { FieldLabel } from '../../../src/components/ui/Field';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { LANGS, langLabel, type Lang, type Product } from '../data';
import { href } from '../router';
import { BoIcon } from '../ui/BoIcon';
import { Grip, Modal, SearchInput, SegmentedControl, Switch, useReorder } from '../ui/controls';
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
      <div className="bo-dhead__actions">
        {extra}
        <span className="bo-dhead__buttons">
          {onCancel && (
            <Button variant="secondary" size="md" onClick={onCancel}>
              취소
            </Button>
          )}
          <Button variant="primary" size="md" onClick={onSave}>
            저장
          </Button>
        </span>
      </div>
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

/** FileInput · mode=input · size=lg — 라벨 · [↑ 파일 선택 / 파일 이름] (이미지 파일) */
export function ImageInput({ label, required, fileName, onFile, className = '' }: { label: string; required?: boolean; fileName?: string; onFile: (url: string, name: string) => void; className?: string }) {
  const id = useId();
  return (
    <div className={`ds-field bo-field-lg ${className}`.trim()}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <label className="ds-field__control bo-file-input t-body">
        <BoIcon name="arrow-up" size={16} />
        <span className={fileName ? 'bo-file-input__name' : 'bo-file-input__placeholder'}>{fileName || '파일 선택'}</span>
        <input
          id={id}
          type="file"
          accept="image/*"
          className="bo-sr"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(URL.createObjectURL(f), f.name);
            e.target.value = '';
          }}
        />
      </label>
    </div>
  );
}

/** DateInput · lg — 라벨 · 설명 · [시작 → 끝 📅] (피커 248 · Calendar Mode=Range) */
export function PeriodField({
  label,
  required,
  description,
  value,
  onChange,
  className = '',
}: {
  label: string;
  required?: boolean;
  description?: string;
  value: DateRangeValue;
  onChange: (v: DateRangeValue) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`ds-field bo-period ${className}`.trim()}>
      <div className="bo-period__label">
        <FieldLabel htmlFor={id} required={required}>
          {label}
        </FieldLabel>
        {description && <span className="t-supporting bo-muted">{description}</span>}
      </div>
      <DateRangeInput id={id} value={value} onChange={onChange} placeholder="날짜를 선택해 주세요" />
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

/** 제품 찾기 — 검색 · [사진 · 이름 · 카테고리 … 추가 / 추가됨] (공개 중인 제품만) */
export function ProductFinder({
  products,
  categoryName,
  added,
  onAdd,
  full,
  title = '제품 찾기',
  desc = '공개 중인 제품만 나옵니다',
}: {
  products: Product[];
  categoryName: (p: Product) => string;
  added: string[];
  onAdd: (id: string) => void;
  full?: string | null;
  title?: string;
  desc?: string;
}) {
  const [q, setQ] = useState('');
  const list = products.filter((p) => p.status === 'public' && (p.name + p.code).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <section className="bo-finder" aria-label={title}>
      <ColHead title={title} desc={desc} />
      <div className="bo-finder__search">
        <SearchInput value={q} onChange={setQ} placeholder="제품명 또는 품번" label="제품 검색" />
      </div>
      <ul className="bo-finder__list">
        {list.map((p) => {
          const on = added.includes(p.id);
          return (
            <li key={p.id} className="bo-finder__row">
              <Thumbnail className="bo-thumb-32" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} alt="" />
              <span className="bo-finder__name t-label">{p.name}</span>
              <span className="t-supporting bo-muted bo-finder__cat">{categoryName(p)}</span>
              {on ? (
                <span className="t-supporting bo-muted bo-finder__done">추가됨</span>
              ) : (
                <Button variant="secondary" size="sm" disabled={!!full} title={full ?? undefined} onClick={() => onAdd(p.id)}>
                  추가
                </Button>
              )}
            </li>
          );
        })}
        {!list.length && <li className="bo-finder__none t-body bo-muted">찾는 제품이 없어요</li>}
      </ul>
    </section>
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
  /** 줄 사이 묶음 이름 — at번째 줄 앞에 넣습니다 (추천 제품 "첫 화면 (1 ~ 5)") */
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
            <li key={`sec-${sec.at}`} className="bo-olist__group t-label bo-muted" aria-hidden>
              {sec.label}
            </li>
          ),
          <li key={it.id} className="bo-order-row bo-olist__row" {...rowProps(it.id)}>
            <span className="bo-order-row__main">
              <Grip {...handleProps(it.id, r.name)} />
              <span className="bo-order-row__index t-body">{start + i + 1}</span>
              {r.icon}
              {r.thumb !== undefined && <Thumbnail className="bo-thumb-32" src={r.thumb ?? undefined} variant={r.thumb ? 'image' : 'placeholder'} iconSize={16} alt="" />}
              {r.link ? (
                <a className="bo-order-row__name t-label" href={r.link}>
                  {r.name}
                </a>
              ) : (
                <span className="bo-order-row__name t-label">{r.name}</span>
              )}
              {r.sub && <span className="t-supporting bo-muted bo-olist__sub">{r.sub}</span>}
            </span>
            <span className="bo-order-row__end">
              <button type="button" className="bo-text-btn t-body" disabled={start + i === 0} onClick={() => onChange([it, ...items.filter((x) => x.id !== it.id)])}>
                맨 위로 이동
              </button>
              <button type="button" className="bo-text-btn t-body" onClick={() => onChange(items.filter((x) => x.id !== it.id))}>
                {removeLabel}
              </button>
            </span>
          </li>,
        ];
      })}
    </ol>
  );
}

/** 상세 안 소제목 — 제목 t-h3 · 설명 · 오른쪽 버튼 */
export function SubHead({ title, desc, action }: { title: ReactNode; desc?: ReactNode; action?: ReactNode }) {
  return (
    <div className="bo-subhead">
      <div className="bo-subhead__text">
        <h3 className="t-h3">{title}</h3>
        {desc && <p className="t-supporting bo-muted">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export const plusIcon = <BoIcon name="plus" size={16} />;
export const editHref = (id: string) => href.edit(id);

/** 페이지를 벗어날 때 저장하지 않은 내용이 있으면 브라우저가 묻게 합니다 */
export function useLeaveGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const on = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', on);
    return () => window.removeEventListener('beforeunload', on);
  }, [dirty]);
}

/** 제품 추가 창 — 공개 중인 제품을 찾아 여러 개 넣고 "완료"로 닫습니다 */
export function ProductPickModal({ products, added, onAdd, onClose, title = '제품 추가' }: { products: Product[]; added: string[]; onAdd: (id: string) => void; onClose: () => void; title?: string }) {
  const [q, setQ] = useState('');
  const list = products.filter((p) => p.status === 'public' && (p.name + p.code).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Modal
      title={title}
      onClose={onClose}
      width={480}
      footer={
        <Button variant="primary" size="lg" onClick={onClose}>
          완료
        </Button>
      }
    >
      <SearchInput value={q} onChange={setQ} placeholder="제품명 또는 품번" label="제품 검색" autoFocus />
      <ul className="bo-finder__list bo-pick-modal__list">
        {list.map((p) => (
          <li key={p.id} className="bo-finder__row">
            <Thumbnail className="bo-thumb-32" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} alt="" />
            <span className="bo-finder__name t-label">{p.name}</span>
            {added.includes(p.id) ? (
              <span className="t-supporting bo-muted bo-finder__done">추가됨</span>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => onAdd(p.id)}>
                추가
              </Button>
            )}
          </li>
        ))}
        {!list.length && <li className="bo-finder__none t-body bo-muted">찾는 제품이 없어요</li>}
      </ul>
    </Modal>
  );
}

/** 구성 제품 카드 — 가로로 끌어서 순서(← → 키) · × 빼기 · 점선 "제품 추가" 카드. 앞의 highlight개는 메인 표시 배지 */
export function ProductCards({
  ids,
  onChange,
  products,
  highlight = 0,
  highlightLabel = '메인',
  tag,
}: {
  ids: string[];
  onChange: (ids: string[]) => void;
  products: Product[];
  highlight?: number;
  highlightLabel?: string;
  tag?: ReactNode;
}) {
  const [picking, setPicking] = useState(false);
  const items = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const { rowProps, handleProps } = useReorder(items, (next) => onChange(next.map((p) => p.id)), 'x');
  return (
    <>
      <ol className="bo-pcards">
        {items.map((p, i) => (
          <li key={p.id} className="bo-pcard" {...rowProps(p.id)}>
            <span className="bo-pcard__top">
              <Grip {...handleProps(p.id, p.name)} />
              {i < highlight && <Badge tone="blue">{highlightLabel}</Badge>}
              <button type="button" className="bo-icon-btn bo-pcard__x" aria-label={`${p.name} 빼기`} onClick={() => onChange(ids.filter((x) => x !== p.id))}>
                <BoIcon name="x" size={16} />
              </button>
            </span>
            <Thumbnail className="bo-pcard__thumb" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} alt="" />
            <span className="bo-pcard__name t-label">{p.name}</span>
            {tag && <span className="bo-pcard__tag">{tag}</span>}
          </li>
        ))}
        <li>
          <button type="button" className="bo-pcard bo-pcard--add t-label" onClick={() => setPicking(true)}>
            <BoIcon name="plus" size={16} />
            제품 추가
          </button>
        </li>
      </ol>
      {picking && <ProductPickModal products={products} added={ids} onAdd={(id) => onChange([...ids, id])} onClose={() => setPicking(false)} />}
    </>
  );
}

/** BO 목록에 보일 이름 — 한국어가 없으면 日本語 · English 순 */
export const koOr = (t: Record<Lang, string>) => t.ko || t.ja || t.en;
