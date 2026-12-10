import { useState } from 'react';
import { wingBanners, wingMenus } from '../data/wing';
import { Badge } from '../components/ui/Badge';
import './Wing.css';

/**
 * 좌측 윙 — 콘텐츠(1280) 왼쪽 끝 −16 · 288 × 342 · CT 배너 (Figma Overlay 1142:30940)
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
              <span className="t-large wing-banner__title">{banner.title}</span>
              <span className="t-supporting">{banner.desc}</span>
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
 * 우측 윙 — 콘텐츠(1280) 오른쪽 끝 +16 · Quick Menu (Figma wing 1142:30924 / 접힘 2858:8637)
 *  - 펼침 288 × 251: 제목 + 접기 버튼(>) · 구분선 · 아이콘 + 라벨
 *  - 접힘  54 × 251: 펼치기 버튼(<) · 구분선 · 아이콘만. 오른쪽 끝선을 기준으로 접힙니다.
 * 뷰포트 1888px 이상에서 노출
 */
export function WingQuickMenu() {
  const [collapsed, setCollapsed] = useState(false);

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
              onClick={() => setCollapsed((v) => !v)}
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
                  <img src={m.icon} alt="" width={16} height={16} />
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
