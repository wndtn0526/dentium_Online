import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './layout/Header';
import { CategoryDrawer } from './layout/CategoryDrawer';
import { Footer } from './layout/Footer';
import { PageScrollbar } from './layout/PageScrollbar';
import { StickyHeader } from './layout/StickyHeader';
import { BottomBar, BottomBarSpacer } from './layout/BottomBar';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CategoryPage } from './pages/CategoryPage';
import { SearchPage } from './pages/SearchPage';
import { EventsPage } from './pages/EventsPage';
import { PromotionPage } from './pages/PromotionPage';
import { promotionDetail } from './data/promotion';
import { MyPage } from './pages/MyPage';
import { SeminarDetailPage } from './pages/SeminarDetailPage';
import { SeminarApplyPage } from './pages/SeminarApplyPage';
import { SeminarDonePage } from './pages/SeminarDonePage';
import { seminarDetail } from './data/seminar';
import { productDetails } from './data/productDetail';
import { getCategory } from './data/catalog';
import { useRoute, type Route } from './router';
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

  // 태블릿 이하: 스크롤하면 한 줄 헤더, 위로 살짝 올리면 전체 헤더 (Figma 3049:20205)
  const tablet = useMediaQuery(MEDIA.tablet);
  const headerSlotRef = useRef<HTMLDivElement>(null);
  const headerMode = useHeaderScroll(tablet, headerSlotRef);

  return (
    <>
      <Header
        slotRef={headerSlotRef}
        pinned={headerMode === 'full'}
        menu={route.name !== 'mypage'}
        categoryOpen={categoryOpen}
        onCategoryClick={() => setCategoryOpen((v) => !v)}
      />
      {/* 화면 끝까지 흐르는 캐러셀 · 버튼 그림자가 가로 스크롤을 만들지 않게 페이지 영역을 가로로만 자릅니다. */}
      <div className="page-clip">
        <Page key={route.visit} route={route} />
      </div>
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

/** 라우트별 페이지 — 없는 상품 · 카테고리는 메인으로 */
function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'product': {
      const product = productDetails[route.slug];
      return product ? <ProductDetailPage product={product} params={route.params} /> : <HomePage />;
    }
    case 'category': {
      const node = getCategory(route.id);
      return node ? <CategoryPage key={node.id} node={node} /> : <HomePage />;
    }
    case 'search':
      return <SearchPage q={route.q} />;
    case 'events':
      return <EventsPage />;
    case 'promotion':
      // 목업: 프로모션 상세 시안은 bright Implant 하나뿐이라 어떤 id든 이 프로모션을 보여 줍니다.
      return <PromotionPage promo={promotionDetail} />;
    case 'mypage':
      return <MyPage />;
    case 'seminar': {
      // 목업: 세미나 시안은 Sinus X GBR 하나뿐이라 어떤 id든 이 세미나를 보여 줍니다.
      const seminar = seminarDetail;
      if (route.step === 'apply') return <SeminarApplyPage seminar={seminar} params={route.params} />;
      if (route.step === 'done') return <SeminarDonePage seminar={seminar} />;
      return <SeminarDetailPage seminar={seminar} params={route.params} />;
    }
    case 'home':
      return <HomePage to={route.to} />;
    default:
      return <HomePage />;
  }
}
