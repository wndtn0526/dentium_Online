import { useCallback, useSyncExternalStore } from 'react';

/** 브레이크포인트 — tokens.css의 그리드 @media와 같은 값 */
export const MEDIA = {
  /** 태블릿 이하 (8 · 4컬럼) */
  tablet: '(max-width: 1023px)',
  /** 모바일 (4컬럼) */
  mobile: '(max-width: 767px)',
  /** 마우스 등 호버 가능한 정밀 포인터가 없는 기기(터치) */
  touch: '(hover: none), (pointer: coarse)',
} as const;

/** CSS 미디어 쿼리 일치 여부를 구독합니다. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
