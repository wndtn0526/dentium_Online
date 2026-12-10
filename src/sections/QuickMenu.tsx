import { quickMenus } from '../data/home';
import './QuickMenu.css';

/** 퀵 메뉴 — 9개 · 아이콘 박스 60 (팔레트 Background) */
export function QuickMenu() {
  return (
    <nav className="quick-menu" aria-label="바로가기">
      <ul className="quick-menu__list">
        {quickMenus.map((m) => (
          <li key={m.id}>
            <a href="#" className="quick-menu__item">
              <span className={`quick-menu__icon quick-menu__icon--${m.tone}`}>
                <img src={m.icon} alt="" />
              </span>
              <span className="quick-menu__label t-label">{m.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
