import { useCallback, useRef, useState } from 'react';
import { Button } from '../components/ui/Button';
import { headerMenus } from '../data/home';
import { useDismiss } from '../hooks/useDismiss';
import { SearchBar } from './SearchBar';
import { AlarmPopover } from './AlarmPopover';
import './Header.css';

type HeaderProps = {
  /** 상품 상세 등 서브 페이지의 GNB(112 = 위 32 · 아래 16) */
  compact?: boolean;
  categoryOpen: boolean;
  onCategoryClick: () => void;
};

/**
 * 헤더 = GNB 영역(메인 136 · 서브 112) + Header 영역(56)
 * 로고 · 아이콘 박스 상태는 "메뉴 상태와 같은 속성" — Hover: Overlay Hover / Pressed: Overlay Pressed
 */
export function Header({ compact = false, categoryOpen, onCategoryClick }: HeaderProps) {
  const alarmRef = useRef<HTMLDivElement>(null);
  const [alarmOpen, setAlarmOpen] = useState(false);
  const closeAlarm = useCallback(() => setAlarmOpen(false), []);
  useDismiss(alarmRef, alarmOpen, closeAlarm);

  return (
    <header className="site-header">
      <div className={`gnb${compact ? ' gnb--compact' : ''}`}>
        <div className="gnb__inner container">
          <div className="gnb__left">
            <a className="gnb__logo" href="./" aria-label="덴티움몰 홈">
              <img src="assets/header/logo.svg" alt="Dentium" width={127.551} height={24.34} />
            </a>
            <SearchBar />
          </div>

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
                <span className="t-supporting">알림</span>
              </button>
              {alarmOpen && <AlarmPopover onClose={closeAlarm} />}
            </div>
            <a className="icon-box state-overlay" href="#cart">
              <img src="assets/icons/shopping-cart.svg" alt="" width={24} height={24} />
              <span className="t-supporting">장바구니</span>
            </a>
            <a className="icon-box state-overlay" href="#mypage">
              <img src="assets/icons/user-round.svg" alt="" width={24} height={24} />
              <span className="t-supporting">마이페이지</span>
            </a>
          </nav>
        </div>
      </div>

      <div className="header-menu">
        <nav className="header-menu__inner container" aria-label="주요 메뉴">
          <Button
            icon={<img src="assets/header/icon-menu.svg" alt="" width={16} height={16} />}
            active={categoryOpen}
            aria-haspopup="dialog"
            aria-expanded={categoryOpen}
            aria-controls="category-drawer"
            onClick={onCategoryClick}
          >
            카테고리
          </Button>
          {headerMenus.map((m) => (
            <Button key={m}>{m}</Button>
          ))}
        </nav>
      </div>
    </header>
  );
}
