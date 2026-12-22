import { mdPicks, newArrivals, popularProducts, type Product } from '../data/products';
import { ProductCard } from '../components/ui/ProductCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { CarouselRail, RailNav, useRail } from '../components/ui/CarouselRail';
import { MoreLink } from '../components/ui/MoreLink';
import './PopularProducts.css';

/**
 * 상품 롤링 섹션 — 제목(H1) · 설명 · 전체보기(화살표 없음) + 이전 / 다음(간격 16) / 우측 넘침 캐러셀 (Figma 2946:39169 · 3105:11692 · 3105:11848)
 *  tone: wash(Background/Wash on Web) · surface(흰 배경) — 섹션마다 번갈아 칠합니다.
 *  ranked: 좌상단 순위 배지
 */
function ProductShowcase({
  id,
  title,
  description,
  products,
  ranked = false,
  tone,
}: {
  id: string;
  title: string;
  description: string;
  products: Product[];
  ranked?: boolean;
  tone: 'wash' | 'surface';
}) {
  const rail = useRail();
  return (
    <section className={`popular popular--${tone}`} aria-labelledby={`${id}-title`}>
      <div className="container popular__inner">
        <SectionHeader
          id={`${id}-title`}
          title={title}
          description={description}
          action={
            <div className="section-actions">
              <MoreLink chevron={false} />
              <RailNav rail={rail} label={title} />
            </div>
          }
        />
        <CarouselRail label={title} nav="none" rail={rail}>
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} rank={ranked ? i + 1 : undefined} />
          ))}
        </CarouselRail>
      </div>
    </section>
  );
}

/** 덴티움몰 인기 제품 — Wash 배경 · 순위 배지 */
export function PopularProducts() {
  return <ProductShowcase id="popular" title="인기 제품" description="원장님들이 가장 많이 찾은 제품이에요." products={popularProducts} ranked tone="wash" />;
}

/** MD 추천 제품 — 흰 배경 · 순위 배지 (Figma 3105:11692) */
export function MdPicks() {
  return <ProductShowcase id="md-picks" title="MD 추천" description="MD가 추천하는 제품이에요." products={mdPicks} ranked tone="surface" />;
}

/** 덴티움몰 신상품 — Wash 배경 · 배지 없음 (Figma 3105:11848) */
export function NewArrivals() {
  return <ProductShowcase id="new-arrivals" title="신상품" description="덴티움몰에서 판매하는 신상품이에요." products={newArrivals} tone="wash" />;
}
