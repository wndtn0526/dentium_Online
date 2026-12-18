import { supportChannels } from '../data/home';
import './CustomerCenter.css';

/** 고객센터 안내 — 좌측 문구 + 6컬럼(7–12) 연락처 카드 */
export function CustomerCenter() {
  return (
    <section className="support" aria-labelledby="support-title">
      <div className="container grid support__inner">
        <div className="col-span-6 support__text">
          <h2 id="support-title" className="t-display3 support__title">
            궁금한 점은 고객센터로 <br className="support__br-mobile" />
            문의하세요
          </h2>
          <p className="t-body support__desc">로그인·회원가입 · 주문 관련 문의를 도와드립니다.</p>
        </div>
        <ul className="col-span-6 support__cards">
          {supportChannels.map((c) => (
            <li key={c.label}>
              <a href={c.href} className="support__card">
                <span className="t-label support__label">{c.label}</span>
                <span className="t-h2 support__value">{c.value}</span>
                <span className="support__note">{c.note}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
