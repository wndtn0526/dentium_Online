import { useState } from 'react';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { CarouselRail } from '../components/ui/CarouselRail';
import { Divider } from '../components/ui/Divider';
import { Icon } from '../components/ui/Icon';
import { Pagination } from '../components/ui/Pagination';
import { ProductCard } from '../components/ui/ProductCard';
import { SideNavItem } from '../components/ui/SideNav';
import { SortMenu } from '../components/ui/SortMenu';
import { byPopularity, categoryPath, nodeHref, PAGE_SIZE, productsIn, sortOptions, sortProducts, type CatNode, type SortId } from '../data/catalog';
import { ListingAside } from './ListingAside';
import { categoryCrumbs, scrollToId, useDocumentTitle, usePage } from './listing';
import './ListingPage.css';

/**
 * [FO] 상품목록 노출 페이지 — Figma 1270:27290 (1Depth) · 1272:28770 (3Depth 없는 2Depth) · 1278:31288 (3Depth)
 *  - 브레드크럼: 각 단계가 같은 단계 카테고리로 옮겨 가는 셀렉트 (1Depth 는 1Depth 전체)
 *  - 왼쪽(200): 1Depth 페이지는 1Depth 이름, 그 아래 페이지는 "Category" 제목. 1Depth 의 2Depth 를 나열하고,
 *    3Depth 가 있는 2Depth 는 펼침 표시(chevron) — 현재 위치의 2Depth 는 펼쳐서 3Depth 를 들여 씁니다.
 *    현재 카테고리(4Depth 면 그 위 단계)는 Selected(Primary/300)
 *  - 오른쪽(1056): "{카테고리} 원장님들이 가장 많이 찾았어요." 순위 캐러셀(1~10위) · "{N}개의 제품이 있습니다." · 정렬 · 5열 목록 · 페이지
 */
export function CategoryPage({ node }: { node: CatNode }) {
  const path = categoryPath(node.id);
  const d1 = path[0];
  // 사이드바에 보이는 단계(2 · 3Depth) 중 현재 위치
  const shown = [...path].reverse().find((n) => n.depth === 2 || n.depth === 3);
  const [sort, setSort] = useState<SortId>('recommended');
  const [page, setPage] = usePage(`${node.id}:${sort}`);
  useDocumentTitle(node.label);

  const all = productsIn(node.id);
  const ranked = byPopularity(all).slice(0, 10);
  const sorted = sortProducts(all, sort);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changePage = (p: number) => {
    setPage(p);
    scrollToId('listing-all');
  };

  const title = node.depth === 1 ? node.label : 'Category';

  return (
    <main className="listing container">
      <Breadcrumbs items={categoryCrumbs(node.id)} className="listing__crumbs" />
      <Divider />
      <div className="listing__body">
        <ListingAside title={title} subtitle="찾는 상품이 있으신가요?" resetKey={node.id}>
          {d1.children.map((d2) => {
            const hasD3 = d2.children.some((c) => c.depth === 3);
            const expanded = hasD3 && path.some((n) => n.id === d2.id);
            return (
              <li key={d2.id}>
                <SideNavItem
                  href={nodeHref(d2)}
                  label={d2.label}
                  tone="brand"
                  selected={shown?.id === d2.id}
                  end={hasD3 ? <Icon name={expanded ? 'chevron-up' : 'chevron-down'} /> : undefined}
                />
                {expanded && (
                  <ul>
                    {d2.children.map((d3) => (
                      <li key={d3.id}>
                        <SideNavItem href={nodeHref(d3)} label={d3.label} labelStyle="t-supporting" indent tone="brand" selected={shown?.id === d3.id} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ListingAside>

        <div className="listing__main">
          {ranked.length > 0 && (
            <section className="listing__section listing__rank" aria-labelledby="listing-rank-title">
              <h2 id="listing-rank-title" className="listing__heading t-h2">
                <em className="listing__accent">{node.label}</em> 원장님들이 가장 많이 찾았어요.
              </h2>
              <CarouselRail label={`${node.label} 많이 찾은 제품`} gap={4}>
                {ranked.map((p, i) => (
                  <ProductCard key={p.id} product={p} layout="grid" rank={i + 1} />
                ))}
              </CarouselRail>
            </section>
          )}

          <section className="listing__section" aria-labelledby="listing-all">
            <div className="listing__bar">
              <h2 id="listing-all" className="listing__heading t-h2">
                {all.length.toLocaleString('ko-KR')}개의 제품이 있습니다.
              </h2>
              <div className="listing__tools">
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
              <p className="listing__empty t-body">등록된 제품이 없어요.</p>
            )}
          </section>

          <div className="listing__pager">
            <Pagination page={page} total={pages} onChange={changePage} />
          </div>
        </div>
      </div>
    </main>
  );
}
