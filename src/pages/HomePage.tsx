import { WingBanner, WingQuickMenu } from '../layout/Wing';
import { Hero } from '../sections/Hero';
import { QuickMenu } from '../sections/QuickMenu';
import { BannerGrid } from '../sections/BannerGrid';
import { MdPicks, NewArrivals, PopularProducts } from '../sections/PopularProducts';
import { ImplantBrands } from '../sections/ImplantBrands';
import { StripPackage } from '../sections/StripPackage';
import { MonthlySeminar } from '../sections/MonthlySeminar';
import { MondaySeminar } from '../sections/MondaySeminar';
import { CategoryProducts } from '../sections/CategoryProducts';
import { Stats } from '../sections/Stats';
import { CustomerCenter } from '../sections/CustomerCenter';

/**
 * 메인 — Figma 2946:37938
 *  히어로 · 퀵메뉴 · 배너 그리드 → 인기 제품 · MD 추천 · 신상품 → 패키지 띠배너 → 10번의 공정(브랜드)
 *  → 카테고리별 상품 → 이 달의 세미나 · 먼데이 세미나 → 통계 · 고객센터
 */
export function HomePage() {
  return (
    <main className="page-main">
      <WingBanner />
      <WingQuickMenu />
      <Hero />
      <QuickMenu />
      <BannerGrid />
      <PopularProducts />
      <MdPicks />
      <NewArrivals />
      <StripPackage />
      <ImplantBrands />
      <CategoryProducts />
      <MonthlySeminar />
      <MondaySeminar />
      <Stats />
      <CustomerCenter />
    </main>
  );
}
