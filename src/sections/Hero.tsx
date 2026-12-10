import { useEffect, useRef, useState } from 'react';
import { heroBanners } from '../data/home';
import './Hero.css';

const SLIDE_W = 612;
const GAP = 12;
const UNIT = SLIDE_W + GAP;
const INTERVAL = 5000;

/**
 * 히어로 · 풀폭 캐러셀 — 612 × 306 배너 2장이 화면 중앙에 오도록 배치(1920 기준 track x = −282)
 * 무한 루프를 위해 배너 목록을 2벌 렌더링하고, 화면 밖에서 반대편으로 넘어가는 슬라이드는 transition 없이 이동합니다.
 */
export function Hero() {
  const total = heroBanners.length;
  const slides = [...heroBanners, ...heroBanners];
  const n = slides.length;
  // Figma 기준 화면은 02번째 배너가 중앙 좌측(기준 위치)에 놓인 상태
  const [cursor, setCursor] = useState(1); // 0 … n-1
  const [playing, setPlaying] = useState(true);
  const prevRel = useRef<number[]>([]);

  const index = cursor % total;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setCursor((c) => (c + 1) % n), INTERVAL);
    return () => window.clearTimeout(t);
  }, [playing, cursor, n]);

  const go = (dir: 1 | -1) => setCursor((c) => (c + dir + n) % n);

  const rels = slides.map((_, p) => ((p - cursor + 2 + n) % n) - 2); // −2 … n−3
  const jumps = rels.map((r, p) => prevRel.current[p] !== undefined && Math.abs(r - prevRel.current[p]) > 1);
  useEffect(() => {
    prevRel.current = rels;
  });

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="메인 배너">
      <div className="hero__stage">
        {slides.map((s, p) => (
          <a
            key={`${s.id}-${p}`}
            href="#"
            className="hero__slide"
            aria-hidden={rels[p] < 0 || rels[p] > 1}
            tabIndex={rels[p] === 0 || rels[p] === 1 ? 0 : -1}
            style={{
              transform: `translateX(${rels[p] * UNIT}px)`,
              transition: jumps[p] ? 'none' : undefined,
            }}
          >
            <img src={s.image} alt={s.alt} className={s.id === 'hb-1' ? 'hero__img hero__img--offset' : 'hero__img'} />
          </a>
        ))}
      </div>

      <div className="hero__controls container">
        <div className="hero__progress" aria-hidden>
          <span className="hero__progress-fill" style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>

        <div className="hero__control-group">
          <div className="hero__pager">
            <button type="button" aria-label="이전 배너" onClick={() => go(-1)}>
              <img src="assets/icons/chevron-left.svg" alt="" width={16} height={16} />
            </button>
            <p className="hero__count t-large" aria-live="polite">
              <span className="hero__current">{String(index + 1).padStart(2, '0')}</span>
              <img className="hero__divider" src="assets/hero/line.svg" alt="" />
              <span className="hero__total">
                <span className="sr-only">/ </span>
                {String(total).padStart(2, '0')}
              </span>
            </p>
            <button type="button" aria-label="다음 배너" onClick={() => go(1)}>
              <img src="assets/icons/chevron-right.svg" alt="" width={16} height={16} />
            </button>
          </div>
          <a className="hero__round" href="#events" aria-label="배너 전체보기">
            <img src="assets/icons/grid-2x2.svg" alt="" width={16} height={16} />
          </a>
          <button
            type="button"
            className="hero__round"
            aria-label={playing ? '자동 넘김 일시정지' : '자동 넘김 재생'}
            onClick={() => setPlaying((v) => !v)}
          >
            <img src={playing ? 'assets/icons/pause.svg' : 'assets/icons/play.svg'} alt="" width={16} height={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
