import { popularProducts } from '../data/products';
import { ProductCard } from '../components/ui/ProductCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { CarouselRail } from '../components/ui/CarouselRail';
import './PopularProducts.css';

/** 덴티움몰 인기 제품 — Wash 배경 · 순위 배지 · 우측 넘침 캐러셀 */
export function PopularProducts() {
  return (
    <section className="popular" aria-labelledby="popular-title">
      <div className="container popular__inner">
        <SectionHeader id="popular-title" title="덴티움몰 인기 제품" description="원장님들이 가장 많이 찾은 제품이에요." />
        {/* 다음 버튼: 썸네일(4 + 200) 세로 중앙 */}
        <CarouselRail label="인기 제품" buttonCenter={104}>
          {popularProducts.map((p, i) => (
            <ProductCard key={p.id} product={p} rank={i + 1} />
          ))}
        </CarouselRail>
      </div>
    </section>
  );
}
