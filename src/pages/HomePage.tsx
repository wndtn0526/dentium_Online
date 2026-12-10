import { WingBanner, WingQuickMenu } from '../layout/Wing';
import { Hero } from '../sections/Hero';
import { QuickMenu } from '../sections/QuickMenu';
import { BannerGrid } from '../sections/BannerGrid';
import { StripFreeShipping } from '../sections/StripFreeShipping';
import { PopularProducts } from '../sections/PopularProducts';
import { ImplantBrands } from '../sections/ImplantBrands';
import { StripPackage } from '../sections/StripPackage';
import { MonthlySeminar } from '../sections/MonthlySeminar';
import { MondaySeminar } from '../sections/MondaySeminar';
import { CategoryProducts } from '../sections/CategoryProducts';
import { Stats } from '../sections/Stats';
import { CustomerCenter } from '../sections/CustomerCenter';

/** 메인 — Figma 1132:23132 */
export function HomePage() {
  return (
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
  );
}
