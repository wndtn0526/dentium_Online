import { useEffect } from 'react';
import type { ProductDetail } from '../data/productDetail';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Divider } from '../components/ui/Divider';
import { ProductGallery } from '../sections/product/ProductGallery';
import { PurchaseHistory } from '../sections/product/PurchaseHistory';
import { ProductInfo } from '../sections/product/ProductInfo';
import { RelatedProducts } from '../sections/product/RelatedProducts';
import { popularProducts } from '../data/products';
import './ProductDetailPage.css';

/**
 * 상품 상세 — Figma 2946:33704
 *  데스크톱: 왼쪽 5컬럼(524) 이미지 · 구분선 · 구매내역 / 오른쪽(724) 상품 정보 — 두 영역 사이 32(거터 × 2)
 *  끝 구분선 아래 "같이 사면 좋은 제품" (Figma 샘플과 같은 인기 제품 1~6위)
 *  태블릿 · 모바일: 이미지 → 상품 정보 → 구매내역 순으로 한 줄씩 쌓습니다.
 */
export function ProductDetailPage({ product }: { product: ProductDetail }) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${product.name} | 브라이트몰`;
    return () => {
      document.title = prev;
    };
  }, [product.name]);

  return (
    <main className="pdp container">
      <Breadcrumbs items={product.breadcrumbs} className="pdp__crumbs" />
      <Divider />
      <div className="pdp__main">
        <div className="pdp__gallery">
          <ProductGallery images={product.images} />
        </div>
        <div className="pdp__info">
          <ProductInfo product={product} />
        </div>
        <div className="pdp__history">
          <Divider />
          <PurchaseHistory data={product.purchaseHistory} />
        </div>
      </div>
      <Divider className="pdp__end" />
      <RelatedProducts products={popularProducts.slice(0, 6)} />
    </main>
  );
}
