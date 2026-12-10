import './StripPackage.css';

/** 띠배너 · 패키지 결제 — 블루 그라데이션 + 텍스처(10%) */
export function StripPackage() {
  return (
    <section className="strip-package" aria-label="패키지 결제 안내">
      <div className="strip-package__texture" aria-hidden>
        <img src="assets/strip/package-texture.png" alt="" loading="lazy" />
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
        <a href="#" className="strip-package__cta t-large">
          패키지 상담 신청하기
        </a>
      </div>
    </section>
  );
}
