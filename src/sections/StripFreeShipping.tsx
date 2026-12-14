import './StripFreeShipping.css';

/**
 * 띠배너 · 무료배송 (Figma 2987:9104 · Tablet 3003:8728 · Mobile 3003:10664) — 높이 96
 * Primary/500 → #598620 그라데이션 · 흰 문구 2줄 · 오른쪽 선물상자 이미지
 */
export function StripFreeShipping() {
  return (
    <section className="strip-shipping" aria-label="덴티움몰 안내">
      <a href="#" className="strip-shipping__inner container">
        <h2 className="strip-shipping__text">
          <span className="strip-shipping__lead">치과 운영에 필요한 모든 것,</span>
          <span className="strip-shipping__title">
            <strong>덴티움몰</strong>에서 더 다양하고 편리하게 만나보세요.
          </span>
        </h2>
        <img className="strip-shipping__gift" src="assets/strip/gift-box.png" alt="" loading="lazy" />
      </a>
    </section>
  );
}
