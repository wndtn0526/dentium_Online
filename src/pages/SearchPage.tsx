import { useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Checkbox } from '../components/ui/Checkbox';
import { Divider } from '../components/ui/Divider';
import { Icon } from '../components/ui/Icon';
import { Pagination } from '../components/ui/Pagination';
import { ProductCard } from '../components/ui/ProductCard';
import { SideNavItem } from '../components/ui/SideNav';
import { SortMenu } from '../components/ui/SortMenu';
import { categoryPath, categoryRoots, getCategory, PAGE_SIZE, searchProducts, sortOptions, sortProducts, type CatalogProduct, type CatNode, type SortId } from '../data/catalog';
import { ListingAside } from './ListingAside';
import { scrollToId, useDocumentTitle, usePage } from './listing';
import './ListingPage.css';

/**
 * 통합검색 · 검색 결과 — Figma 2781:7307 · 사이드바 단계 이동 2919:6638 · 2919:6701 · 2937:26757 · 2937:26907
 *  - "처음 검색 시 1Depth에 걸리는 카테고리를 노출합니다. Depth를 선택하면 하위 Depth로 들어가집니다."
 *    전체(Selected) + 결과가 있는 1Depth · 개수 → 카테고리를 누르면 [‹ 상위](sm) · 선택한 카테고리(Selected) · 결과가 있는 하위 카테고리
 *  - "{N}개의 제품이 있어요." · 덴티움 제품만 보기(Checkbox, 기본 Checked) · 정렬 · 5열 목록 · 페이지
 */
export function SearchPage({ q }: { q: string }) {
  const [scope, setScope] = useState<string | null>(null);
  const [dentiumOnly, setDentiumOnly] = useState(true);
  const [sort, setSort] = useState<SortId>('recommended');
  // 검색어가 바뀌면 카테고리 선택을 처음으로
  const [scopeQ, setScopeQ] = useState(q);
  if (scopeQ !== q) {
    setScopeQ(q);
    setScope(null);
  }
  useDocumentTitle(`'${q}' 검색결과`);

  const matched = useMemo(() => searchProducts(q).filter((p) => !dentiumOnly || p.dentium), [q, dentiumOnly]);
  const inScope = scope ? matched.filter((p) => categoryPath(p.categoryId).some((n) => n.id === scope)) : matched;
  const sorted = sortProducts(inScope, sort);
  const [page, setPage] = usePage(`${q}:${scope}:${dentiumOnly}:${sort}`);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const count = (node: CatNode) => countIn(matched, node.id);
  const scopeNode = scope ? getCategory(scope) : undefined;
  const parentNode = scopeNode?.parentId ? getCategory(scopeNode.parentId) : undefined;
  // 1Depth를 건너뛰고 보여 준 경우, 2Depth에서 돌아가는 곳은 "전체"
  const parent = parentNode && !(parentNode.depth === 1 && countRoots(matched) === 1) ? parentNode : undefined;
  // 결과가 한 1Depth에만 있으면 그 1Depth 한 줄 대신 하위(2Depth)를 바로 보여 줍니다 (Figma 2781:7307 예시).
  const roots = categoryRoots.filter((n) => count(n) > 0);
  const children = (scopeNode ? scopeNode.children : roots.length === 1 ? roots[0].children : roots).filter((n) => count(n) > 0);

  const countBadge = (n: number) => <Badge tone="gray">{n.toLocaleString('ko-KR')}</Badge>;

  return (
    <main className="listing listing--search container">
      <h1 className="listing__title t-h2">
        <em className="listing__accent">‘{q}’</em> 검색결과
      </h1>
      <Divider />
      <div className="listing__body">
        <ListingAside title="카테고리" subtitle={`검색 결과 ${matched.length.toLocaleString('ko-KR')}개`} resetKey={`${q}:${scope}`}>
          {scopeNode ? (
            <>
              <li>
                <SideNavItem
                  size="sm"
                  start={<Icon name="chevron-left" />}
                  label={parent ? parent.label : '전체'}
                  aria-label={`${parent ? parent.label : '전체'}(으)로 돌아가기`}
                  onClick={() => setScope(parent ? parent.id : null)}
                />
              </li>
              <li>
                <SideNavItem label={scopeNode.label} selected end={countBadge(count(scopeNode))} aria-current="true" />
              </li>
            </>
          ) : (
            <li>
              <SideNavItem label="전체" selected end={countBadge(matched.length)} aria-current="true" />
            </li>
          )}
          {children.map((n) => (
            <li key={n.id}>
              <SideNavItem label={n.label} end={countBadge(count(n))} onClick={() => setScope(n.id)} />
            </li>
          ))}
        </ListingAside>

        <div className="listing__main">
          <section className="listing__section" aria-labelledby="listing-all">
            <div className="listing__bar">
              <h2 id="listing-all" className="listing__heading t-h2">
                {inScope.length.toLocaleString('ko-KR')}개의 제품이 있어요.
              </h2>
              <div className="listing__tools">
                <Checkbox checked={dentiumOnly} onChange={setDentiumOnly}>
                  덴티움 제품만 보기
                </Checkbox>
                <SortMenu options={sortOptions} value={sort} onChange={setSort} />
              </div>
            </div>
            {current.length > 0 ? (
              <ul className="listing__grid">
                {current.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} layout="grid" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="listing__empty t-body">
                ‘{q}’에 맞는 제품이 없어요.
                <br />
                다른 검색어를 입력하거나 {dentiumOnly ? '“덴티움 제품만 보기”를 해제해 보세요.' : '철자를 확인해 보세요.'}
              </p>
            )}
          </section>

          <div className="listing__pager">
            <Pagination
              page={page}
              total={pages}
              onChange={(p) => {
                setPage(p);
                scrollToId('listing-all');
              }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

const countRoots = (list: CatalogProduct[]) => categoryRoots.filter((n) => countIn(list, n.id) > 0).length;
const countIn = (list: CatalogProduct[], id: string) => list.filter((p) => categoryPath(p.categoryId).some((n) => n.id === id)).length;
