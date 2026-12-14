import './StripPackage.css';

/**
 * 띠배너 · 패키지 결제
 *  - Desktop (Figma 3056:11531): 높이 96 · #0074e2 → Secondary Blue/700 · H1 한 줄 · 오른쪽 패키지 할인 쿠폰 이미지
 *  - Tablet · Mobile (Figma 3003:8799 · 3003:10735): 두 줄 제목 + 설명 + "패키지 상담 신청하기" 버튼 · 텍스처(Linear Burn 10%)
 *    태블릿 · 모바일 프레임은 아직 이전 디자인이라 그 디자인을 그대로 따릅니다.
 */
export function StripPackage() {
  return (
    <section className="strip-package" aria-label="패키지 결제 안내">
      <a href="#" className="strip-package__wide container">
        <h2 className="t-h1 strip-package__headline">덴티움몰에서 패키지 결제하고 임플란트 패키지 가격 혜택을 누려보세요.</h2>
        <img className="strip-package__coupon" src="assets/strip/package-coupon.png" alt="" loading="lazy" />
      </a>

      <div className="strip-package__compact">
        <div className="strip-package__texture" aria-hidden>
          <img src="assets/strip/package-texture.jpg" alt="" loading="lazy" />
        </div>
        <div className="strip-package__inner container">
          <div className="strip-package__text">
            <h2 className="t-h1 strip-package__title">
              덴티움몰 패키지 결제하면
              <br />
              덴티움 임플란트를 패키지 단가로
            </h2>
            <p className="t-large strip-package__desc">선수금으로 결제하면 주문할 때마다 패키지 단가가 적용돼요.</p>
          </div>
          <a href="#" className="strip-package__cta t-h3">
            패키지 상담 신청하기
          </a>
        </div>
      </div>
    </section>
  );
}
