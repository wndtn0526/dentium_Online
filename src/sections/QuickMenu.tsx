import { quickMenus } from '../data/home';
import { eventsHref } from '../router';
import './QuickMenu.css';

/**
 * 아이콘 SVG(Figma icon/*)는 비트맵을 0.3px 사각형 수천 개로 옮긴 형태라, 브라우저가 사각형마다 따로 안티앨리어싱하면
 * 사각형 사이에 머리카락 같은 틈이 비쳐 아이콘이 거칠게 보입니다. 같은 이미지를 3장 겹치면 틈의 투명도가 25% → 약 1.6%로 줄어
 * Figma 렌더와 거의 같아집니다(원본 파일은 수정하지 않음). 아이콘을 PNG나 일반 벡터로 다시 내보내면 1장으로 충분합니다.
 */
const SEAM_LAYERS = 3;

/** 퀵 메뉴 — 9개 · 아이콘 박스 80 안에 60 × 60 컬러 아이콘 */
export function QuickMenu() {
  return (
    <nav className="quick-menu" aria-label="바로가기">
      <ul className="quick-menu__list">
        {quickMenus.map((m) => (
          <li key={m.id}>
            <a href={m.id === 'event' ? eventsHref : '#'} className="quick-menu__item">
              <span className="quick-menu__icon">
                {Array.from({ length: SEAM_LAYERS }, (_, i) => (
                  <img key={i} src={m.icon} alt="" width={60} height={60} />
                ))}
              </span>
              <span className="quick-menu__label t-label">{m.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
