import { useCallback, useState } from 'react';
import { Header } from './layout/Header';
import { CategoryDrawer } from './layout/CategoryDrawer';
import { WingBanner, WingQuickMenu } from './layout/Wing';
import { Footer } from './layout/Footer';
import { PageScrollbar } from './layout/PageScrollbar';
import { Hero } from './sections/Hero';
import { QuickMenu } from './sections/QuickMenu';
import { BannerGrid } from './sections/BannerGrid';
import { StripFreeShipping } from './sections/StripFreeShipping';
import { PopularProducts } from './sections/PopularProducts';
import { ImplantBrands } from './sections/ImplantBrands';
import { StripPackage } from './sections/StripPackage';
import { MonthlySeminar } from './sections/MonthlySeminar';
import { MondaySeminar } from './sections/MondaySeminar';
import { CategoryProducts } from './sections/CategoryProducts';
import { Stats } from './sections/Stats';
import { CustomerCenter } from './sections/CustomerCenter';

/** 개발용: URL 에 ?grid 를 붙이면 12컬럼 그리드 오버레이 */
const showGrid = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('grid');

export default function App() {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const closeCategory = useCallback(() => setCategoryOpen(false), []);

  return (
    <>
      <Header categoryOpen={categoryOpen} onCategoryClick={() => setCategoryOpen((v) => !v)} />
      <main className="page-main">
        <WingBanner />
        <WingQuickMenu />
        <Hero />
        <QuickMenu />
        <BannerGrid />
        <StripFreeShipping />
        <PopularProducts />
        <ImplantBrands />
        <StripPackage />
        <MonthlySeminar />
        <MondaySeminar />
        <CategoryProducts />
        <Stats />
        <CustomerCenter />
      </main>
      <Footer />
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
