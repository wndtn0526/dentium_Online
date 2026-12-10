import './StripFreeShipping.css';

/** 띠배너 · 무료배송 — Yellow/Border 배경 · 160 */
export function StripFreeShipping() {
  return (
    <section className="strip-shipping" aria-label="무료배송 이벤트">
      <a href="#" className="strip-shipping__inner container">
        <h2 className="strip-shipping__title t-h1">
          덴티움몰 외부상품 판매 개시 기념
          <br />
          연말기념 전 상품 무료배송 이벤트
        </h2>
        <p className="strip-shipping__desc t-large">2026. 11. 01 ~ 2026. 12. 31 기간 동안 모든 상품을 배송비 없이 받아보세요.</p>
      </a>
    </section>
  );
}
