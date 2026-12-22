import { useState } from 'react';
import { wingBanners, wingMenus } from '../data/wing';
import { Badge } from '../components/ui/Badge';
import { useMediaQuery } from '../hooks/useMediaQuery';
import './Wing.css';

/** 콘텐츠(1280) 옆에 윙(288 + 여백 16)이 들어가는 화면 폭 — Wing.css와 같은 값 */
const WING_ROOM = '(min-width: 1888px)';

/**
 * 좌측 윙 — 화면 왼쪽 끝 +16 · 288 × 342 · CT 배너 (Figma Overlay 2946:40428)
 *  문구: Badge(Info) · 제목 Label(17) · 설명 H6(12) — 사이 2
 * 뷰포트 1888px 이상에서 노출
 */
export function WingBanner() {
  const [index, setIndex] = useState(0);
  const total = wingBanners.length;
  const banner = wingBanners[index];
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total);

  return (
    <aside className="wing wing--start" aria-label="이벤트 배너">
      <div className="wing__sticky">
        <div className="wing-banner">
          <img className="wing-banner__img" src={banner.image} alt="" loading="lazy" />
          <div className="wing-banner__scrim">
            <a href="#" className="wing-banner__text">
              <Badge tone="info">{banner.badge}</Badge>
              <span className="t-label wing-banner__title">{banner.title}</span>
              <span className="t-h6">{banner.desc}</span>
            </a>
            <div className="wing-banner__pager">
              <button type="button" aria-label="이전 배너" onClick={() => go(-1)}>
                <img src="assets/wing/chevron-left-white.svg" alt="" width={12} height={12} />
              </button>
              <span className="wing-banner__count t-h6">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <img className="wing-banner__divider" src="assets/wing/line.svg" alt="" />
                <span className="wing-banner__total">{String(total).padStart(2, '0')}</span>
              </span>
              <button type="button" aria-label="다음 배너" onClick={() => go(1)}>
                <img src="assets/wing/chevron-right-white.svg" alt="" width={12} height={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

/**
 * 우측 윙 — 화면 오른쪽 끝 −16 · Quick Menu (Figma wing 컴포넌트 2861:8670)
 *  - 펼침 288 × 299: 제목 + 접기 버튼(>) · 구분선 · 아이콘 + 라벨
 *  - 접힘  54 × 291: 펼치기 버튼(<) · 구분선 · 아이콘만. 오른쪽 끝선을 기준으로 접힙니다.
 * 데스크톱(1024px 이상)에서 노출. 콘텐츠 옆에 자리가 있으면(1888px 이상) 펼침, 없으면 접힘으로 시작하고,
 * 사용자가 누르면 그 화면 구간에서는 사용자가 고른 상태를 유지합니다.
 */
export function WingQuickMenu() {
  const roomy = useMediaQuery(WING_ROOM);
  const [choice, setChoice] = useState<{ roomy: boolean; collapsed: boolean } | null>(null);
  const collapsed = choice && choice.roomy === roomy ? choice.collapsed : !roomy;

  return (
    <aside className="wing wing--end" aria-label="퀵 메뉴">
      <div className="wing__sticky">
        <nav className={`wing-menu${collapsed ? ' is-collapsed' : ''}`} aria-label="Quick Menu">
          <div className="wing-menu__head">
            {!collapsed && <p className="t-label wing-menu__title">Quick Menu</p>}
            <button
              type="button"
              className="wing-menu__toggle"
              aria-expanded={!collapsed}
              aria-label={collapsed ? '퀵 메뉴 펼치기' : '퀵 메뉴 접기'}
              onClick={() => setChoice({ roomy, collapsed: !collapsed })}
            >
              <img
                src={collapsed ? 'assets/icons/chevron-left.svg' : 'assets/icons/chevron-right.svg'}
                alt=""
                width={16}
                height={16}
              />
            </button>
          </div>
          <span className="wing-menu__divider" aria-hidden />
          <ul className="wing-menu__list">
            {wingMenus.map((m) => (
              <li key={m.id}>
                <a href="#" className="wing-menu__item t-body">
                  <img src={m.icon} alt="" width={20} height={20} />
                  <span className={collapsed ? 'sr-only' : undefined}>{m.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
