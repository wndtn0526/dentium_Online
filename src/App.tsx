import { useCallback, useEffect, useRef, useState } from 'react';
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
import { MEDIA, useMediaQuery } from './hooks/useMediaQuery';
import { useHeaderScroll } from './hooks/useHeaderScroll';

/** 개발용: URL 에 ?grid 를 붙이면 12컬럼 그리드 오버레이 */
const showGrid = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('grid');

export default function App() {
  const route = useRoute();
  const [categoryOpen, setCategoryOpen] = useState(false);
  const closeCategory = useCallback(() => setCategoryOpen(false), []);

  // 페이지를 옮기면 LNB를 닫습니다.
  useEffect(() => setCategoryOpen(false), [route]);

  const product = route.name === 'product' ? productDetails[route.slug] : undefined;

  // 태블릿 이하: 스크롤하면 한 줄 헤더, 위로 살짝 올리면 전체 헤더 (Figma 3049:20205)
  const tablet = useMediaQuery(MEDIA.tablet);
  const headerSlotRef = useRef<HTMLDivElement>(null);
  const headerMode = useHeaderScroll(tablet, headerSlotRef);

  return (
    <>
      <Header
        slotRef={headerSlotRef}
        pinned={headerMode === 'full'}
        categoryOpen={categoryOpen}
        onCategoryClick={() => setCategoryOpen((v) => !v)}
      />
      {product ? <ProductDetailPage product={product} /> : <HomePage />}
      <Footer />
      <BottomBarSpacer />
      <StickyHeader shown={headerMode === 'compact'} />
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
