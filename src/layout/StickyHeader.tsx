import { useEffect, useState } from 'react';
import { MEDIA, useMediaQuery } from '../hooks/useMediaQuery';
import { HeaderUtils } from './Header';
import { SearchBar } from './SearchBar';
import './StickyHeader.css';

/**
 * 헤더 · 스크롤 중 (Figma 3049:22679 Tablet · 3049:24467 Mobile) — 높이 56, 화면 위에 고정
 * 태블릿 이하에서 본 헤더가 화면 위로 지나가면 나타납니다.
 *  - Tablet: 로고 128 · 검색(남는 폭) · 아이콘 36 × 3
 *  - Foldable 펼침 · Mobile(767 이하): 검색 · 아이콘 36 × 3 (로고 없음)
 */
export function StickyHeader() {
  const tablet = useMediaQuery(MEDIA.tablet);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!tablet) {
      setShown(false);
      return;
    }
    const header = document.querySelector('.site-header');
    if (!header) return;
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting));
    io.observe(header);
    return () => io.disconnect();
  }, [tablet]);

  if (!tablet) return null;

  return (
    <div className={`sticky-header ${shown ? 'is-shown' : ''}`} inert={!shown} aria-hidden={!shown}>
      <a className="sticky-header__logo" href="./" aria-label="덴티움몰 홈">
        <img src="assets/header/logo.svg" alt="Dentium" width={127.551} height={24.34} />
      </a>
      <SearchBar id="sticky-search" compact />
      <HeaderUtils />
    </div>
  );
}
