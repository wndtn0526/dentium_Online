import { useCallback, useState } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { categoryPath } from '../data';
import { useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { ListThumb, SearchInput, Select, useDismiss } from '../ui/controls';
import { EmptyState } from '../ui/EmptyState';
import './productPicker.css';

/**
 * 제품 하나 고르기 — 버튼 바로 아래에 여는 창 560
 *  신제품 추가 40000068:22072(결과 없음 22110) · 제품 바꾸기 40000068:22409(결과 없음 22439)
 *  [분류 · 검색] → [제목 N개] → 줄 56(사진 40 · 이름 … 분류 경로). 줄을 누르면 바로 정해지고 닫힙니다.
 *  current(지금 연결된 제품)가 있으면 그 제품의 분류로 열고 배지를 붙입니다.
 *  검색을 시작하면 전체 분류에서 찾고, 그다음에 분류를 고르면 결과를 좁힙니다.
 */
export function ProductPickButton({ label, current, align = 'left', onPick }: { label: string; current?: string; align?: 'left' | 'right'; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const box = useDismiss(open, close);
  const back = () => {
    close();
    box.current?.querySelector('button')?.focus();
  };
  return (
    <div className="bo-pickone" ref={box}>
      <Button variant="secondary" size="md" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {label}
      </Button>
      {open && (
        <div className={`bo-pickone__panel bo-pickone__panel--${align}`} role="dialog" aria-label={label} onKeyDown={(e) => e.key === 'Escape' && back()}>
          <Finder
            current={current}
            onPick={(id) => {
              back();
              if (id !== current) onPick(id);
            }}
          />
        </div>
      )}
    </div>
  );
}

function Finder({ current, onPick }: { current?: string; onPick: (id: string) => void }) {
  const products = useStore((s) => s.products);
  const cats = useStore((s) => s.categories);
  const [cat, setCat] = useState(() => products.find((p) => p.id === current)?.categoryId ?? '');
  const [q, setQ] = useState('');
  const query = q.trim();
  const search = (v: string) => {
    if (!query && v.trim()) setCat('');
    setQ(v);
  };
  const inCat = (id: string) => !cat || id === cat || cats.find((c) => c.id === id)?.parentId === cat;
  const found = products.filter((p) => inCat(p.categoryId) && `${p.name} ${p.code}`.toLowerCase().includes(query.toLowerCase()));
  const roots = cats.filter((c) => !c.parentId);
  const options = [{ value: '', label: '전체 분류' }, ...roots.flatMap((r) => [r, ...cats.filter((c) => c.parentId === r.id)]).map((c) => ({ value: c.id, label: categoryPath(cats, c.id) }))];

  return (
    <>
      <div className="bo-pickone__head">
        <Select ariaLabel="분류" value={cat} options={options} onChange={setCat} />
        <SearchInput value={q} onChange={search} placeholder="제품명 · 품번으로 검색" label="제품 검색" autoFocus />
      </div>
      <p className="bo-pickone__count t-body">
        <span>{query ? `‘${query}’ 검색 결과` : cat ? categoryPath(cats, cat) : '전체 분류'}</span>
        <span className="bo-muted">{found.length}개</span>
      </p>
      {found.length ? (
        <ul className="bo-pickone__rows">
          {found.map((p) => (
            <li key={p.id}>
              <button type="button" className="bo-pickone__row" aria-current={p.id === current ? 'true' : undefined} onClick={() => onPick(p.id)}>
                <ListThumb size={40} src={p.photos[0]?.src} />
                <span className="bo-pickone__name t-body">{p.name}</span>
                {p.id === current ? <Badge tone="gray">지금 연결된 제품</Badge> : !cat && <span className="t-body bo-muted">{categoryPath(cats, p.categoryId)}</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<BoIcon name="search" size={24} strokeWidth={2.33} />} title={query ? `${query} 검색 결과가 없어요` : '이 분류에 제품이 없어요'} desc="제품을 추가하거나 다른 제품을 검색해 주세요" />
      )}
    </>
  );
}
