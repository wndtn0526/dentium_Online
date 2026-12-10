import { useEffect } from 'react';
import type { ProductDetail } from '../data/productDetail';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Divider } from '../components/ui/Divider';
import { ProductGallery } from '../sections/product/ProductGallery';
import { PurchaseHistory } from '../sections/product/PurchaseHistory';
import { ProductInfo } from '../sections/product/ProductInfo';
import './ProductDetailPage.css';

/**
 * 상품 상세 — Figma 2800:6687
 *  데스크톱: 왼쪽 6컬럼(632) 이미지 · 구매내역 / 오른쪽(616) 상품 정보 — 두 영역 사이 32(거터 × 2)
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
          <PurchaseHistory data={product.purchaseHistory} />
        </div>
      </div>
      <Divider className="pdp__end" />
    </main>
  );
}
