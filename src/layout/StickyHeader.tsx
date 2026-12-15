import { useRef, useState } from 'react';
import { MEDIA, useMediaQuery } from '../hooks/useMediaQuery';
import { HeaderUtils } from './Header';
import { SearchBar, type SearchBarHandle } from './SearchBar';
import './StickyHeader.css';

type StickyHeaderProps = {
  /** 전체 헤더가 화면 위로 지나간 뒤 아래로 스크롤하는 중 — useHeaderScroll의 compact */
  shown: boolean;
};

/**
 * 헤더 · 스크롤 중 (Figma 3081:14444, 메모 3049:20205) — 높이 56, 화면 위에 고정
 * 태블릿 이하에서 전체 헤더가 화면 위로 지나가면 나타나고, 위로 살짝 올리면 전체 헤더에 자리를 넘깁니다.
 *  - 상태=기본   : [로고] · 검색창(남는 폭, 높이 40) · 알림 · 장바구니 · 마이페이지(36)
 *                  로고는 폴더블 펼침(626) · 태블릿에서만 켭니다 (Logo=true).
 *  - 상태=검색 입력 · 입력 중 (모바일 · 폴더블 접음, 599 이하): 검색창을 누르면 아이콘을 숨기고
 *    뒤로(‹) + 검색창만 남겨 화면 폭 가득 넓힙니다. 뒤로를 누르면 검색어를 지우고 기본으로 돌아갑니다.
 *    폭이 넉넉한 폴더블 펼침 · 태블릿은 넓히지 않고 그 자리에서 입력합니다.
 */
export function StickyHeader({ shown }: StickyHeaderProps) {
  const tablet = useMediaQuery(MEDIA.tablet);
  const mobile = useMediaQuery(MEDIA.mobile);
  const searchRef = useRef<SearchBarHandle>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  if (!tablet) return null;

  const searching = mobile && searchOpen;
  const className = ['sticky-header', shown && 'is-shown', searching && 'is-searching'].filter(Boolean).join(' ');

  return (
    <div className={className} inert={!shown} aria-hidden={!shown}>
      <button
        type="button"
        className="sticky-header__back"
        aria-label="검색 닫기"
        hidden={!searching}
        // 검색 패널의 바깥 클릭 닫기(useDismiss)가 먼저 돌면 이 버튼이 사라져 클릭이 닿지 않습니다.
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => searchRef.current?.reset()}
      >
        <img src="assets/icons/chevron-left-24.svg" alt="" width={24} height={24} />
      </button>
      <a className="sticky-header__logo" href="./" aria-label="덴티움몰 홈">
        <img src="assets/header/logo.svg" alt="Dentium" width={127.551} height={24.34} />
      </a>
      <SearchBar id="sticky-search" compact ref={searchRef} onOpenChange={setSearchOpen} />
      <HeaderUtils />
    </div>
  );
}
