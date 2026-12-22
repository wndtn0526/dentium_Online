import './StripPackage.css';

/**
 * 띠배너 · 패키지 결제 — 모든 폭에서 높이 96 · #0074e2 → Secondary Blue/700 그라데이션
 *  - Desktop (Figma 3056:11531): H1 한 줄 · 오른쪽 패키지 할인 쿠폰 이미지
 *  - Tablet · Foldable · Mobile (Figma 3003:8728 · 3005:24815 · 3005:22833 · 3003:10664):
 *    두 줄 문구(Tablet H2 + H3 · 그 아래 H3 + H4) · 오른쪽 선물상자 + 쿠폰 이미지(Mobile 375는 쿠폰만)
 */
export function StripPackage() {
  return (
    <section className="strip-package" aria-label="패키지 결제 안내">
      <a href="#" className="strip-package__inner container">
        <h2 className="t-h1 strip-package__headline">
          <span className="strip-package__line strip-package__line--1">덴티움몰에서 패키지 결제하고</span>{' '}
          <span className="strip-package__line strip-package__line--2">임플란트 패키지 가격 혜택을 누려보세요.</span>
        </h2>
        <img className="strip-package__gift" src="assets/strip/gift-box.png" alt="" loading="lazy" />
        <img className="strip-package__coupon" src="assets/strip/package-coupon.png" alt="" loading="lazy" />
      </a>
    </section>
  );
}
