import { productHref } from '../router';
import './BottomBar.css';

type Tab = 'seminar' | 'reorder' | 'home' | 'wish' | 'recent';

type BottomBarProps = {
  /** 선택 = 현재 페이지 (Figma 하단바 베리언트 "선택") */
  current?: Tab;
};

const TABS: { id: Exclude<Tab, 'recent'>; label: string; href: string; icon: string }[] = [
  { id: 'seminar', label: '세미나', href: '#seminar', icon: 'assets/bottom-bar/graduation-cap.svg' },
  { id: 'reorder', label: '재주문', href: '#reorder', icon: 'assets/bottom-bar/repeat.svg' },
  { id: 'home', label: '홈', href: './', icon: 'assets/bottom-bar/house.svg' },
  { id: 'wish', label: '찜', href: '#wish', icon: 'assets/bottom-bar/heart.svg' },
];

/**
 * 하단바 (Figma 3049:20773) — 모바일 · 폴더블 · 태블릿 하단 고정 플랫 탭 바
 * 탭 높이 60(위 여백 10) + Safe Area(아이폰 홈 인디케이터 자리), 탭 5개가 화면 폭을 똑같이 나눕니다.
 * 카테고리 · 알림 · 장바구니 · 마이페이지는 헤더에 있어서 넣지 않습니다.
 * 최근 본은 마지막으로 본 상품 썸네일을 보여 줍니다.
 */
export function BottomBar({ current }: BottomBarProps) {
  return (
    <nav className="bottom-bar" aria-label="하단 메뉴">
      <ul className="bottom-bar__tabs">
        {TABS.map((t) => {
          const selected = current === t.id;
          return (
            <li key={t.id}>
              <a
                className={`bottom-bar__tab ${selected ? 'is-selected' : ''}`}
                href={t.href}
                aria-current={selected ? 'page' : undefined}
              >
                <span className="bottom-bar__icon" style={{ maskImage: `url(${t.icon})`, WebkitMaskImage: `url(${t.icon})` }} aria-hidden />
                <span className={selected ? 't-h5' : 't-supporting'}>{t.label}</span>
              </a>
            </li>
          );
        })}
        <li>
          <a
            className={`bottom-bar__tab ${current === 'recent' ? 'is-selected' : ''}`}
            href={productHref('superline-2-fixture')}
            aria-current={current === 'recent' ? 'page' : undefined}
          >
            <img className="bottom-bar__thumb" src="assets/bottom-bar/recent-thumb.jpg" alt="" width={24} height={24} />
            <span className={current === 'recent' ? 't-h5' : 't-supporting'}>최근 본</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}

/** 하단바 자리 — 페이지 맨 끝(푸터 아래)에 둡니다. */
export function BottomBarSpacer() {
  return <div className="bottom-bar-spacer" aria-hidden />;
}
