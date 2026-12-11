import { categoryShelves } from '../data/products';
import { ProductCard } from '../components/ui/ProductCard';
import { MoreLink } from '../components/ui/MoreLink';
import { CarouselRail } from '../components/ui/CarouselRail';
import './CategoryProducts.css';

/** 덴티움몰 카테고리별 상품 — 카테고리마다 롤링 레일 (카드 200 = 2컬럼 · 콘텐츠 안에 6개, 나머지는 우측으로 넘침) */
export function CategoryProducts() {
  return (
    <section className="shelves" aria-labelledby="shelves-title">
      {categoryShelves.map((shelf, i) => (
        <div key={shelf.id} className={`shelf ${i === 0 ? 'shelf--first' : ''}`}>
          <div className="container shelf__inner">
            {i === 0 && (
              <h2 id="shelves-title" className="t-h1 shelf__section-title">
                덴티움몰 카테고리별 상품
              </h2>
            )}
            <div className="shelf__group" aria-labelledby={`shelf-${shelf.id}`}>
              <div className="shelf__head">
                <h3 id={`shelf-${shelf.id}`} className="t-h1 shelf__title">
                  {shelf.title}
                </h3>
                <MoreLink />
              </div>
              {/* 다음 버튼: 썸네일(4 + 200) 세로 중앙 — 인기 제품과 같은 기준 */}
              <CarouselRail label={`${shelf.title} 상품`} buttonCenter={104}>
                {shelf.products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </CarouselRail>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
