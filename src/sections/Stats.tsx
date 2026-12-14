import { stats } from '../data/home';
import './Stats.css';

/** 임플란트 신뢰 지표 — Primary/900 배경 · 텍스트 6컬럼 + 카드 6컬럼 */
export function Stats() {
  return (
    <section className="stats" aria-labelledby="stats-title">
      <div className="container grid stats__inner">
        <div className="col-span-6 stats__text">
          <h2 id="stats-title" className="t-display2 stats__title">
            시간이 지날수록
            <br />
            가치를 더하는 <br className="stats__br-mobile" />
            <strong>덴티움 임플란트</strong>
          </h2>
          <p className="t-large-regular stats__desc">
            2002년 출시 이후 꾸준히 사용되어 온 IMPLANTIUM은 10년 장기 생존률{' '}
            <br />
            연구 논문이 SCI급 국제학술지 IJPRD에 게재되며{' '}
            <br />
            장기 임상 안정성을 인정받았습니다.
          </p>
        </div>
        <ul className="col-span-6 stats__cards">
          {stats.map((s) => (
            <li key={s.label} className="stats__card">
              <strong className="stats__value">{s.value}</strong>
              <span className="t-label stats__label">{s.label}</span>
              <span className="t-body stats__sub">{s.sub}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
