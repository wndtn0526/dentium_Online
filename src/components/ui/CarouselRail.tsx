import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { MEDIA, useMediaQuery } from '../../hooks/useMediaQuery';
import { Icon } from './Icon';
import './CarouselRail.css';

/** 버튼 대신 손가락으로 밀어서 넘기는 조건: 태블릿 이하 또는 터치 기기 */
const SWIPE_QUERY = `${MEDIA.tablet}, ${MEDIA.touch}`;

/**
 * 카드 레일 (Figma 메인 2946:37938)
 *  - 콘텐츠(1280) 끝선 밖의 카드도 화면 끝까지 그대로 보입니다 — 블러 · 그라데이션 없음
 *  - nav="edge": 다음 버튼(53 스퀘어클)은 콘텐츠 우측 끝선 중앙, 스크롤 후에는 좌측 끝선에 이전 버튼(좌우 반전) — 지난 세미나 등
 *  - nav="none": 레일 안에는 버튼이 없고, 섹션 헤더의 <RailNav>(36 스퀘어클 이전 / 다음)로 넘깁니다 — 인기 제품 · 브랜드 등
 * 태블릿 이하·터치 기기에서는 버튼 없이 화면 끝까지 가로 스크롤(카드 단위 스냅)합니다.
 */
export type RailController = {
  trackRef: RefObject<HTMLDivElement | null>;
  viewRef: RefObject<HTMLDivElement | null>;
  offset: number;
  max: number;
  swipe: boolean;
  gap: number;
  go: (dir: 1 | -1) => void;
};

/** 레일 상태 — 헤더 버튼처럼 레일 밖에서 넘길 때 섹션에서 만들어 <CarouselRail rail>과 <RailNav rail>에 함께 넘깁니다. */
export function useRail(gap = 16): RailController {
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

  useLayoutEffect(measure, [measure, swipe]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    if (viewRef.current) ro.observe(viewRef.current);
    return () => ro.disconnect();
  }, [measure, swipe]);

  /** 한 번에 이동할 거리: 콘텐츠 폭(1280)에서 첫 카드 단위로 맞춤 */
  const go = useCallback(
    (dir: 1 | -1) => {
      const first = trackRef.current?.firstElementChild as HTMLElement | null;
      const unit = first ? first.offsetWidth + gap : 216;
      const view = viewRef.current?.clientWidth ?? 1280;
      const step = Math.max(unit, Math.floor((view + gap) / unit) * unit);
      setOffset((o) => Math.max(0, Math.min(max, o + dir * step)));
    },
    [gap, max],
  );

  return { trackRef, viewRef, offset, max, swipe, gap, go };
}

type Props = {
  children: ReactNode;
  gap?: number;
  /** 버튼 세로 중심 위치(px, nav="edge"). 기본: 레일 높이의 50% */
  buttonCenter?: number;
  label: string;
  nav?: 'edge' | 'none';
  /** 섹션에서 만든 레일 상태(useRail). 없으면 레일이 직접 만듭니다. */
  rail?: RailController;
};

export function CarouselRail({ children, gap = 16, buttonCenter, label, nav = 'edge', rail }: Props) {
  const own = useRail(gap);
  const { trackRef, viewRef, offset, max, swipe, go } = rail ?? own;

  const style = { '--rail-gap-base': `${gap}px`, ...(buttonCenter !== undefined && { '--rail-button-y': `${buttonCenter}px` }) } as CSSProperties;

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

      {nav === 'edge' && offset > 0 && (
        <button type="button" className="rail__btn rail__btn--prev" aria-label="이전" onClick={() => go(-1)}>
          <img src="assets/popular/carousel-next.svg" alt="" />
        </button>
      )}
      {nav === 'edge' && offset < max && (
        <button type="button" className="rail__btn rail__btn--next" aria-label="다음" onClick={() => go(1)}>
          <img src="assets/popular/carousel-next.svg" alt="" />
        </button>
      )}
    </div>
  );
}

/** 36 스퀘어클 (Figma 3138:27351) — 흰 배경 · 안쪽 1px Border/Default */
const SQUIRCLE_36 =
  'M 0 18 C 0 3.177 3.177 0 18 0 C 32.823 0 36 3.177 36 18 C 36 32.823 32.823 36 18 36 C 3.177 36 0 32.823 0 18 Z';

/**
 * 섹션 헤더의 이전 / 다음 (Figma 3138:27349 · 3146:27625) — 36 스퀘어클 두 개, 간격 8
 * 첫 위치에서는 이전, 끝 위치에서는 다음이 비활성(아이콘 Text/Disabled). Figma에 호버 상태가 없어 호버 스타일은 없습니다.
 * 손가락으로 밀어 넘기는 화면(태블릿 이하 · 터치 기기)에서는 숨깁니다.
 */
export function RailNav({ rail, label }: { rail: RailController; label: string }) {
  if (rail.swipe) return null;
  const atStart = rail.offset <= 0;
  const atEnd = rail.offset >= rail.max;
  return (
    <div className="rail-nav" role="group" aria-label={`${label} 넘기기`}>
      <button type="button" className="rail-nav__btn rail-nav__btn--prev" aria-label="이전" disabled={atStart} onClick={() => rail.go(-1)}>
        <svg className="rail-nav__shape" viewBox="0 0 36 36" aria-hidden>
          <path d={SQUIRCLE_36} transform="translate(0.5 0.5) scale(0.97222)" />
        </svg>
        <Icon name="chevron-left" size={16} />
      </button>
      <button type="button" className="rail-nav__btn rail-nav__btn--next" aria-label="다음" disabled={atEnd} onClick={() => rail.go(1)}>
        <svg className="rail-nav__shape" viewBox="0 0 36 36" aria-hidden>
          <path d={SQUIRCLE_36} transform="translate(0.5 0.5) scale(0.97222)" />
        </svg>
        <Icon name="chevron-right" size={16} />
      </button>
    </div>
  );
}
