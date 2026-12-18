import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Button } from '../components/ui/Button';
import { headerMenus } from '../data/home';
import { useDismiss } from '../hooks/useDismiss';
import { demoSeminarId, mypageHref, navigate, seminarHref } from '../router';
import { SearchBar } from './SearchBar';
import { AlarmPopover } from './AlarmPopover';
import './Header.css';

type HeaderProps = {
  /** 헤더 자리 — 전체 헤더를 화면 위에 고정해도 본문이 올라오지 않도록 높이를 잡아 둡니다. */
  slotRef?: RefObject<HTMLDivElement | null>;
  /** 태블릿 이하에서 스크롤 중 위로 올렸을 때: 전체 헤더를 화면 위에 고정 */
  pinned?: boolean;
  categoryOpen: boolean;
  onCategoryClick: () => void;
  /** Header 영역(카테고리 · 메뉴 줄) — 마이페이지 Figma(MY-01~)는 GNB 영역만 있어 끕니다. */
  menu?: boolean;
};

/**
 * 헤더 = GNB 영역(112.5) + Header 영역(56)
 *  - Tablet(768–1023): GNB 92 = 로고 · 검색 · 아이콘 박스(64, 라벨) 한 줄
 *  - Foldable 펼침 · Mobile(767 이하): GNB 133 = [로고 · 아이콘 36(라벨 없음)] / 검색 두 줄
 * 태블릿 이하에서 스크롤 중 위로 올리면 전체 헤더가 화면 위에 고정됩니다(pinned) — useHeaderScroll
 * 로고 · 아이콘 박스 상태는 "메뉴 상태와 같은 속성" — Hover: Overlay Hover / Pressed: Overlay Pressed
 */
export function Header({ slotRef, pinned = false, categoryOpen, onCategoryClick, menu = true }: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);

  // 헤더 높이를 자리(slot)에 적어 둡니다 — 폭에 따라 168.5 / 148 / 189 …
  useLayoutEffect(() => {
    const header = headerRef.current;
    const slot = header?.parentElement;
    if (!header || !slot) return;
    const ro = new ResizeObserver(() => slot.style.setProperty('--site-header-h', `${header.getBoundingClientRect().height}px`));
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="site-header-slot" ref={slotRef}>
      <header ref={headerRef} className={`site-header ${pinned ? 'is-pinned' : ''}`}>
        <div className="gnb">
          <div className="gnb__inner container">
            <div className="gnb__left">
              <a className="gnb__logo" href="./" aria-label="덴티움몰 홈">
                <img src="assets/header/logo.svg" alt="Dentium" width={127.551} height={24.34} />
              </a>
              <SearchBar />
            </div>

            <HeaderUtils />
          </div>
        </div>

        {menu && (
          <div className="header-menu">
            <nav className="header-menu__inner container" aria-label="주요 메뉴">
              <Button
                icon={<img src="assets/header/icon-menu.svg" alt="" width={20} height={20} />}
                active={categoryOpen}
                aria-haspopup="dialog"
                aria-expanded={categoryOpen}
                aria-controls="category-drawer"
                onClick={onCategoryClick}
              >
                카테고리
              </Button>
              {headerMenus.map((m) => (
                // 목업: "세미나 신청"만 연결할 화면(세미나 상세)이 있습니다.
                <Button key={m} onClick={m === '세미나 신청' ? () => navigate(seminarHref(demoSeminarId)) : undefined}>
                  {m}
                </Button>
              ))}
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}

/** 알림 · 장바구니 · 마이페이지 아이콘 박스 — GNB와 헤더 · 스크롤 중이 함께 씁니다. */
export function HeaderUtils() {
  const alarmRef = useRef<HTMLDivElement>(null);
  const [alarmOpen, setAlarmOpen] = useState(false);
  const closeAlarm = useCallback(() => setAlarmOpen(false), []);
  useDismiss(alarmRef, alarmOpen, closeAlarm);

  return (
    <nav className="gnb__utils" aria-label="내 메뉴">
      <div className="gnb__alarm" ref={alarmRef}>
        <button
          type="button"
          className={`icon-box state-overlay ${alarmOpen ? 'is-active' : ''}`}
          aria-haspopup="dialog"
          aria-expanded={alarmOpen}
          onClick={() => setAlarmOpen((v) => !v)}
        >
          <img src="assets/icons/bell.svg" alt="" width={24} height={24} />
          <span className="icon-box__label t-h6">알림</span>
        </button>
        {alarmOpen && <AlarmPopover onClose={closeAlarm} />}
      </div>
      <a className="icon-box state-overlay" href="#cart">
        <img src="assets/icons/shopping-cart.svg" alt="" width={24} height={24} />
        <span className="icon-box__label t-h6">장바구니</span>
      </a>
      <a className="icon-box state-overlay" href={mypageHref}>
        <img src="assets/icons/user-round.svg" alt="" width={24} height={24} />
        <span className="icon-box__label t-h6">마이페이지</span>
      </a>
    </nav>
  );
}
