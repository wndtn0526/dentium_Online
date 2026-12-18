import type { Product } from '../../data/products';
import { ProductCard } from '../../components/ui/ProductCard';
import { SectionHeader } from '../../components/ui/SectionHeader';
import './RelatedProducts.css';

/**
 * 같이 사면 좋은 제품 — Figma 2921:26720
 *  제목(H1) 아래 24 · 상품 카드(Card · Padding=compact) 6개 · 카드 사이 4
 *  1280 콘텐츠에서 카드 210(썸네일 200). 태블릿 3개 · 모바일 2개씩 줄바꿈합니다.
 */
export function RelatedProducts({ products }: { products: Product[] }) {
  return (
    <section className="pdp-related" aria-labelledby="pdp-related-title">
      <SectionHeader id="pdp-related-title" title="같이 사면 좋은 제품" />
      <ul className="pdp-related__list">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
