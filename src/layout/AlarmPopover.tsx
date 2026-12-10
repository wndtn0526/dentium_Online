import { alarms } from '../data/header';
import { Token } from '../components/ui/Token';
import { Divider } from '../components/ui/Divider';
import './AlarmPopover.css';

/** 알림 팝오버 — Figma "Alarm" (1255:12688) · 383px · Elevation/Medium */
export function AlarmPopover({ onClose }: { onClose: () => void }) {
  return (
    <div className="alarm" role="dialog" aria-label="내 알림">
      <div className="alarm__head">
        <p className="t-label">내 알림</p>
        <button type="button" className="alarm__close" aria-label="알림 닫기" onClick={onClose}>
          <img src="assets/icons/close.svg" alt="" width={16} height={16} />
        </button>
      </div>
      <Divider />
      <ul className="alarm__list">
        {alarms.map((a) => (
          <li key={a.id}>
            <a href="#" className="alarm__row">
              <span className="alarm__title">
                <Token tone={a.kind === '공지사항' ? 'blue' : 'orange'}>{a.kind}</Token>
                <span className="t-label">{a.title}</span>
              </span>
              <span className="alarm__date t-supporting">{a.date}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
