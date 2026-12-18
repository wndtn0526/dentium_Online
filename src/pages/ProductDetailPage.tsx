import { useEffect } from 'react';
import type { ProductDetail } from '../data/productDetail';
import { categoryCrumbs } from './listing';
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
 *  Figma 시나리오(2785:7553)는 주소 쿼리로 봅니다: ?soldout(품절, 이전 구매 제품) · ?soldout=new(품절, 구매 이력 없음) · ?pkg=none(패키지가 없음) · ?couponfail(쿠폰 첫 시도 실패)
 */
export function ProductDetailPage({ product, params }: { product: ProductDetail; params: URLSearchParams }) {
  // ?soldout=new: 품절 + 이전 구매 이력 없음(대체상품을 같은 카테고리의 관련 제품으로)
  const scenario = { soldOut: params.has('soldout'), noHistory: params.get('soldout') === 'new', noPackage: params.get('pkg') === 'none', couponFail: params.has('couponfail') };
  // 덴티움몰 / 임플란트 ▾ / SuperLine Ⅱ ▾ / Fixture — 마지막(현재 상품의 카테고리)은 셀렉트 없이 표시
  const crumbs = categoryCrumbs(product.categoryId);
  const last = crumbs[crumbs.length - 1];
  crumbs[crumbs.length - 1] = { label: last.label, href: last.href };
  useEffect(() => {
    const prev = document.title;
    document.title = `${product.name} | 브라이트몰`;
    return () => {
      document.title = prev;
    };
  }, [product.name]);

  return (
    <main className="pdp container">
      <Breadcrumbs items={crumbs} className="pdp__crumbs" />
      <Divider />
      <div className="pdp__main">
        <div className="pdp__gallery">
          <ProductGallery images={product.images} />
        </div>
        <div className="pdp__info">
          <ProductInfo key={params.toString()} product={product} scenario={scenario} />
        </div>
        <div className="pdp__history">
          <Divider />
          <PurchaseHistory product={product} />
        </div>
      </div>
      <Divider className="pdp__end" />
      <RelatedProducts products={popularProducts.slice(0, 6)} />
    </main>
  );
}
