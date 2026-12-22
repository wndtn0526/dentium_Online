import { categoryShelves } from '../data/products';
import { ProductCard } from '../components/ui/ProductCard';
import { MoreLink } from '../components/ui/MoreLink';
import { CarouselRail, RailNav, useRail } from '../components/ui/CarouselRail';
import type { CategoryShelf } from '../data/products';
import './CategoryProducts.css';

/** 카테고리별 상품 (임플란트 · 리제너레이션 · 외부상품 치과재료 · 기공 · 구강/피부케어 · 장비 · 의약품 · 생활/가전) — 카테고리마다 롤링 레일 (카드 200 = 2컬럼 · 콘텐츠 안에 6개, 나머지는 우측으로 넘침) */
export function CategoryProducts() {
  return (
    <section className="shelves" aria-labelledby="shelves-title">
      {categoryShelves.map((shelf, i) => (
        <Shelf key={shelf.id} shelf={shelf} first={i === 0} />
      ))}
    </section>
  );
}

/**
 * 카테고리 한 줄 — Figma에는 이동 버튼이 없지만(전체보기만) 6개를 넘는 상품을 넘길 수 있도록
 * 인기 제품과 같은 헤더 이전 / 다음을 전체보기 오른쪽에 둡니다.
 */
function Shelf({ shelf, first }: { shelf: CategoryShelf; first: boolean }) {
  const rail = useRail();
  return (
    <div className={`shelf ${first ? 'shelf--first' : ''}`}>
      <div className="container shelf__inner">
        {first && (
          <h2 id="shelves-title" className="t-h1 shelf__section-title">
            카테고리별 상품
          </h2>
        )}
        <div className="shelf__group" aria-labelledby={`shelf-${shelf.id}`}>
          <div className="shelf__head">
            <h3 id={`shelf-${shelf.id}`} className="t-h1 shelf__title">
              {shelf.title}
            </h3>
            <div className="section-actions">
              <MoreLink chevron={false} />
              <RailNav rail={rail} label={`${shelf.title} 상품`} />
            </div>
          </div>
          <CarouselRail label={`${shelf.title} 상품`} nav="none" rail={rail}>
            {shelf.products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </CarouselRail>
        </div>
      </div>
    </div>
  );
}
