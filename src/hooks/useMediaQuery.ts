import { useCallback, useSyncExternalStore } from 'react';

/** 브레이크포인트 — tokens.css의 그리드 @media와 같은 값 */
export const MEDIA = {
  /** 태블릿 이하 (12 · 4컬럼, Pad · Mobile 모드) */
  tablet: '(max-width: 1023px)',
  /** 헤더를 두 줄(로고 · 아이콘 / 검색)로 쌓는 폭 — 폴더블 펼침(626) 이하 */
  narrow: '(max-width: 767px)',
  /** 모바일 (4컬럼) — 폴더블 접음(466) · 모바일(375) */
  mobile: '(max-width: 599px)',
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
