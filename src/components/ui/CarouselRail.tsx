import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { MEDIA, useMediaQuery } from '../../hooks/useMediaQuery';
import './CarouselRail.css';

/** 버튼 대신 손가락으로 밀어서 넘기는 조건: 태블릿 이하 또는 터치 기기 */
const SWIPE_QUERY = `${MEDIA.tablet}, ${MEDIA.touch}`;

/**
 * 우측으로 넘치는 카드 레일
 *  - 카드는 콘텐츠(1280) 우측 끝을 넘어 뷰포트 끝까지 노출
 *  - 콘텐츠 우측 끝부터: blur(50) + 흰색 그라데이션 오버레이
 *  - 다음 버튼(53 스퀘어클)은 콘텐츠 우측 끝선 중앙에 위치
 *  - 스크롤 후에는 좌측에도 같은 오버레이 + 이전 버튼(좌우 반전)
 * 태블릿 이하·터치 기기에서는 버튼과 오버레이 없이 화면 끝까지 가로 스크롤(카드 단위 스냅)합니다.
 */
type Props = {
  children: ReactNode;
  gap?: number;
  /** 버튼 세로 중심 위치(px). 기본: 레일 높이의 50% */
  buttonCenter?: number;
  label: string;
};

/** 블러 단계 수 — CarouselRail.css의 .rail__veil > span:nth-child(n)과 짝을 이룹니다. */
const VEIL_STEPS = 6;

function Veil({ side }: { side: 'start' | 'end' }) {
  return (
    <div className={`rail__veil rail__veil--${side}`} aria-hidden>
      {Array.from({ length: VEIL_STEPS }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export function CarouselRail({ children, gap = 16, buttonCenter, label }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [max, setMax] = useState(0);
  const swipe = useMediaQuery(SWIPE_QUERY);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const view = viewRef.current;
    if (!track || !view) return;
    const m = Math.max(0, track.scrollWidth - view.clientWidth);
    setMax(m);
    setOffset((o) => Math.min(o, m));
  }, []);

  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    if (viewRef.current) ro.observe(viewRef.current);
    return () => ro.disconnect();
  }, [measure]);

  /** 한 번에 이동할 거리: 콘텐츠 폭(1280)에서 첫 카드 단위로 맞춤 */
  const step = () => {
    const first = trackRef.current?.firstElementChild as HTMLElement | null;
    const unit = first ? first.offsetWidth + gap : 216;
    const view = viewRef.current?.clientWidth ?? 1280;
    return Math.max(unit, Math.floor((view + gap) / unit) * unit);
  };

  const go = (dir: 1 | -1) => setOffset((o) => Math.max(0, Math.min(max, o + dir * step())));

  const style = { '--rail-gap': `${gap}px`, ...(buttonCenter !== undefined && { '--rail-button-y': `${buttonCenter}px` }) } as CSSProperties;

  if (swipe) {
    return (
      <div className="rail rail--swipe" style={style} role="region" aria-roledescription="carousel" aria-label={label}>
        <div className="rail__view" ref={viewRef} tabIndex={0}>
          <div className="rail__track" ref={trackRef}>
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rail" style={style} role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="rail__view" ref={viewRef}>
        <div className="rail__track" ref={trackRef} style={{ transform: `translateX(${-offset}px)` }}>
          {children}
        </div>
      </div>

      {offset > 0 && <Veil side="start" />}
      <Veil side="end" />

      {offset > 0 && (
        <button type="button" className="rail__btn rail__btn--prev" aria-label="이전" onClick={() => go(-1)}>
          <img src="assets/popular/carousel-next.svg" alt="" />
        </button>
      )}
      {offset < max && (
        <button type="button" className="rail__btn rail__btn--next" aria-label="다음" onClick={() => go(1)}>
          <img src="assets/popular/carousel-next.svg" alt="" />
        </button>
      )}
    </div>
  );
}
