import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * 헤더 스크롤 상태 (Figma 3049:20205 메모 — Pad · Mobile 공용)
 *  - top     : 페이지 맨 위. 전체 헤더가 제자리에 있습니다.
 *  - compact : 전체 헤더가 화면 위로 지나간 뒤 아래로 스크롤하는 중 → "헤더 · 스크롤 중" 한 줄(56)만 고정
 *  - full    : 스크롤 중에 위로 살짝(REVEAL_UP) 올리면 → 전체 헤더가 위에서 다시 내려와 고정
 *
 * 열려 있는 검색 · 알림 패널([aria-expanded="true"])이 있으면 상태를 바꾸지 않습니다.
 * 바꾸면 입력 중인 검색창이나 펼친 알림이 사라지기 때문입니다.
 */
export type HeaderMode = 'top' | 'compact' | 'full';

/** 위로 이만큼(px) 올리면 전체 헤더를 다시 내립니다. */
const REVEAL_UP = 12;
/** 아래로 이만큼(px) 내리면 전체 헤더를 다시 올립니다. */
const HIDE_DOWN = 4;

export function useHeaderScroll(enabled: boolean, slotRef: RefObject<HTMLElement | null>): HeaderMode {
  const [mode, setMode] = useState<HeaderMode>('top');
  const modeRef = useRef<HeaderMode>('top');

  useEffect(() => {
    const apply = (next: HeaderMode) => {
      if (modeRef.current === next) return;
      modeRef.current = next;
      setMode(next);
    };

    if (!enabled) {
      apply('top');
      return;
    }

    let lastY = window.scrollY;
    let up = 0;
    let frame = 0;

    const busy = () => {
      const sel =
        modeRef.current === 'compact'
          ? '.sticky-header [aria-expanded="true"]'
          : '.site-header [aria-expanded="true"]:not([aria-controls="category-drawer"])';
      return document.querySelector(sel) !== null;
    };

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      lastY = y;
      // 위로 올린 거리를 모읍니다 — 아래로 내리면 0부터 다시 (움직임 없는 프레임은 그대로 둠)
      if (dy < 0) up -= dy;
      else if (dy > 0) up = 0;
      if (busy()) return;

      const headerH = slotRef.current?.offsetHeight ?? 0;
      const current = modeRef.current;

      if (y <= 0) return apply('top');
      if (current === 'full') {
        // 다시 내리면: 전체 헤더가 아직 일부 보이는 높이면 제자리로, 아니면 한 줄 헤더로
        if (dy >= HIDE_DOWN) apply(y > headerH ? 'compact' : 'top');
        return;
      }
      if (y <= headerH) return apply('top');
      apply(up >= REVEAL_UP ? 'full' : 'compact');
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled, slotRef]);

  return mode;
}
