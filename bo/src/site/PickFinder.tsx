import { useState, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Checkbox } from '../../../src/components/ui/Checkbox';
import { SideNavItem } from '../../../src/components/ui/SideNav';
import { categoryPath } from '../data';
import { useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { EmptyState } from '../ui/EmptyState';
import { ListThumb, SearchInput } from '../ui/controls';
import { ColHead } from './siteUi';

/** thumb가 있으면 사진 40, 없으면(사용설명서) 파일 아이콘 16 */
export type FindItem = { id: string; categoryId: string; name: string; keywords?: string; thumb?: string | null };

/**
 * 찾아서 고르기 — Figma 추천 제품 3636:67458(처음 · 결과 없음) · 3601:51111(분류 선택) · 3636:68051(검색), 사용설명서 3636:68705 · 3639:93242(검색)
 *  머리(좌우 40 · 24): 제목 · 설명 → 검색 → Divider → [분류 트리 260 | Divider | 결과]
 *  처음에는 목록을 펼치지 않습니다. 분류를 고르거나 검색해야 결과가 나오고, 체크하면 오른쪽 순서 목록 끝에 들어갑니다.
 *  inModal(제품 추가 창 40000068:22804): 첫 분류를 펼쳐 고른 상태로 열리고, 결과 머리는 [전체 N개](하위 분류는 그 이름), 줄마다 선과 분류 경로가 붙습니다.
 *  검색은 분류와 상관없이 전체에서 찾습니다(제품은 이름 아래에 분류 경로를 붙입니다). 정한 개수를 채우면 나머지 줄은 고를 수 없습니다.
 */
export function PickFinder({
  title,
  desc,
  items,
  picked,
  onToggle,
  max = Infinity,
  inModal = false,
}: {
  title: string;
  desc?: ReactNode;
  items: FindItem[];
  picked: string[];
  onToggle: (id: string, on: boolean) => void;
  max?: number;
  /** 제목이 따로 있는 창 안 */
  inModal?: boolean;
}) {
  const cats = useStore((s) => s.categories);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(inModal ? (cats.find((c) => !c.parentId)?.id ?? null) : null);
  const [opened, setOpened] = useState<string[]>(sel ? [sel] : []);

  const query = q.trim().toLowerCase();
  const inSel = (id: string) => id === sel || cats.find((c) => c.id === id)?.parentId === sel;
  const found = query ? items.filter((x) => `${x.name} ${x.keywords ?? ''}`.toLowerCase().includes(query)) : sel ? items.filter((x) => inSel(x.categoryId)) : [];
  const full = picked.length >= max;
  const selCat = cats.find((c) => c.id === sel);
  const heading = query ? `‘${q.trim()}’ 검색 결과` : inModal ? (selCat?.parentId ? selCat.name.ko : '전체') : categoryPath(cats, sel ?? '');

  /** 1단계는 처음 누르면 펼치면서 고르고, 고른 상태에서 다시 누르면 접습니다 */
  const pickCategory = (id: string, hasKids: boolean) => {
    setQ('');
    setSel(id);
    if (hasKids) setOpened((v) => (!v.includes(id) ? [...v, id] : sel === id ? v.filter((x) => x !== id) : v));
  };

  return (
    <section className="bo-find" aria-label={title}>
      <div className="bo-find__head">
        {!inModal && <ColHead title={title} desc={desc} />}
        <SearchInput value={q} onChange={setQ} placeholder="제품명 · 품번으로 검색" label={`${title} 검색`} />
      </div>
      <div className="bo-find__body">
        <ul className="bo-find__tree" aria-label="분류">
          {cats
            .filter((c) => !c.parentId)
            .flatMap((root) => {
              const kids = cats.filter((c) => c.parentId === root.id);
              const open = opened.includes(root.id);
              return [root, ...(open ? kids : [])].map((c) => {
                const isRoot = c.id === root.id;
                return (
                  <li key={c.id}>
                    <SideNavItem
                      label={c.name.ko || '이름 없음'}
                      labelStyle="t-label"
                      className="bo-find__cat"
                      selected={c.id === sel}
                      aria-current={c.id === sel ? 'true' : undefined}
                      aria-expanded={isRoot && kids.length ? open : undefined}
                      start={isRoot ? <BoIcon name={open && kids.length ? 'chevron-down' : 'chevron-right'} size={16} /> : <span className="bo-find__indent" aria-hidden />}
                      onClick={() => pickCategory(c.id, isRoot && kids.length > 0)}
                    />
                  </li>
                );
              });
            })}
        </ul>
        <div className="bo-find__result">
          {found.length ? (
            <>
              {inModal ? (
                <h3 className="bo-addm__count">
                  <span className="t-label">{heading}</span>
                  <span className="bo-soft">{found.length}개</span>
                </h3>
              ) : (
                <h3 className="bo-find__title t-h3">
                  <span>{heading}</span>
                  <Badge tone="info">{found.length}개</Badge>
                </h3>
              )}
              <ul className={`bo-find__rows ${inModal ? 'bo-addm__rows' : ''}`.trim()}>
                {found.map((x) => {
                  const on = picked.includes(x.id);
                  const off = full && !on;
                  return (
                    <li key={x.id} className="bo-find__row" title={off ? `${max}개까지 고를 수 있어요` : undefined}>
                      <Checkbox checked={on} disabled={off} onChange={(v) => onToggle(x.id, v)}>
                        {x.thumb === undefined ? (
                          <BoIcon name="file-text" size={16} className="bo-find__file" />
                        ) : (
                          <ListThumb size={40} src={x.thumb} />
                        )}
                        <span className="bo-find__text">
                          <span className="bo-find__name">{x.name}</span>
                          {(query || inModal) && x.thumb !== undefined && <span className={`t-supporting ${inModal ? 'bo-soft' : 'bo-muted'}`}>{categoryPath(cats, x.categoryId)}</span>}
                        </span>
                      </Checkbox>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <EmptyState compact icon={<BoIcon name="search" size={28} strokeWidth={1.67} />} title="결과가 없습니다" desc="검색어를 조정해 더 많은 결과를 확인해 보세요." />
          )}
        </div>
      </div>
    </section>
  );
}
