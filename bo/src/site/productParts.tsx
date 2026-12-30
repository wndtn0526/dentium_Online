import type { ReactNode } from 'react';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import type { Product } from '../data';
import { useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { useReorder } from '../ui/controls';
import './lines.css';

/* 주력 라인 · 신제품 · 기획전이 함께 쓰는 부품 */

/** 구역 — [라벨 · 12 설명 … 버튼] · 16 · 내용. tight면 내용까지 8 (기획전 '제품 및 혜택') */
export function Part({ title, desc, action, tight = false, children }: { title: string; desc: string; action?: ReactNode; tight?: boolean; children?: ReactNode }) {
  return (
    <section className={`bo-line__part ${tight ? 'bo-line__part--tight' : ''}`.trim()} aria-label={title}>
      <div className="bo-sheet__top">
        <div>
          <p className="t-label">{title}</p>
          <p className={`t-supporting ${tight ? 'bo-muted' : 'bo-soft'}`}>{desc}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** 이미지 한 장 — 비어 있으면 점선 '이미지 추가하기', 있으면 마우스를 올렸을 때 삭제 버튼(제품 사진과 같은 동작). 주력 라인 대표 이미지 344 · 신제품 키비주얼 280 */
export function ImageSlot({ label, src, onChange, className = '' }: { label: string; src: string | null; onChange: (src: string | null) => void; className?: string }) {
  if (src)
    return (
      <div className={`bo-photo bo-line__image ${className}`.trim()}>
        <Thumbnail className="bo-photo__img" src={src} alt={label} />
        <button type="button" className="bo-photo__remove" aria-label={`${label} 삭제`} onClick={() => onChange(null)}>
          <BoIcon name="x" size={16} />
        </button>
      </div>
    );
  return (
    <label className={`bo-tile bo-line__image t-body ${className}`.trim()}>
      이미지 추가하기
      <input
        type="file"
        accept="image/*"
        aria-label={label}
        className="bo-sr"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange(URL.createObjectURL(f));
          e.target.value = '';
        }}
      />
    </label>
  );
}

/** 제품 카드 줄 — 카드 194(사진 186 · 이름 · 카테고리). 순서와 삭제는 제품 사진과 같은 방식(끌기 · 마우스를 올리면 ×). onAdd가 있으면 끝에 점선 '+ 제품 추가' 187 */
export function ProductCards({ items, onChange, onAdd }: { items: Product[]; onChange: (next: Product[]) => void; onAdd?: () => void }) {
  const cats = useStore((s) => s.categories);
  const { rowProps, handleProps } = useReorder(items, onChange, 'x');
  const add = onAdd && (
    <button type="button" className="bo-tile bo-lprods__add t-body" onClick={onAdd}>
      + 제품 추가
    </button>
  );
  if (!items.length) return add ?? null;
  return (
    <ul className="bo-lprods">
      {items.map((p) => (
        <li key={p.id} className="bo-lprods__card" data-axis="x" {...rowProps(p.id)}>
          <div className="bo-photo bo-lprods__photo">
            <Thumbnail className="bo-photo__img" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} alt="" />
            <button type="button" className="bo-photo__drag" {...handleProps(p.id, p.name)} />
            <button type="button" className="bo-photo__remove" aria-label={`${p.name} 빼기`} onClick={() => onChange(items.filter((x) => x.id !== p.id))}>
              <BoIcon name="x" size={16} />
            </button>
          </div>
          <span className="t-label">{p.name}</span>
          <span className="t-label bo-muted">{cats.find((c) => c.id === p.categoryId)?.name.ko}</span>
        </li>
      ))}
      {add && <li className="bo-lprods__card">{add}</li>}
    </ul>
  );
}

/** id 순서대로 제품 찾기 — 지워진 제품은 뺍니다 */
export const productsOf = (ids: string[], products: Product[]) => ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
