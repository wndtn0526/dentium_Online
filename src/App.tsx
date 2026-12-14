import { useCallback, useEffect, useState } from 'react';
import { Header } from './layout/Header';
import { CategoryDrawer } from './layout/CategoryDrawer';
import { Footer } from './layout/Footer';
import { PageScrollbar } from './layout/PageScrollbar';
import { StickyHeader } from './layout/StickyHeader';
import { BottomBar, BottomBarSpacer } from './layout/BottomBar';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { productDetails } from './data/productDetail';
import { useRoute } from './router';

/** 개발용: URL 에 ?grid 를 붙이면 12컬럼 그리드 오버레이 */
const showGrid = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('grid');

export default function App() {
  const route = useRoute();
  const [categoryOpen, setCategoryOpen] = useState(false);
  const closeCategory = useCallback(() => setCategoryOpen(false), []);

  // 페이지를 옮기면 LNB를 닫습니다.
  useEffect(() => setCategoryOpen(false), [route]);

  const product = route.name === 'product' ? productDetails[route.slug] : undefined;

  return (
    <>
      <Header categoryOpen={categoryOpen} onCategoryClick={() => setCategoryOpen((v) => !v)} />
      {product ? <ProductDetailPage product={product} /> : <HomePage />}
      <Footer />
      <BottomBarSpacer />
      <StickyHeader />
      <BottomBar current={route.name === 'home' ? 'home' : undefined} />
      <PageScrollbar />
      <CategoryDrawer open={categoryOpen} onClose={closeCategory} />

      {showGrid && (
        <div className="grid-overlay" aria-hidden>
          <div className="container grid">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
