import type { ReactNode } from 'react';
import { Icon } from './Icon';
import './Checkbox.css';

/**
 * 브라이트몰 Library — Checkbox / CheckboxInput · Size=sm
 *  상자 22(24 칸 안) · radius 6 — Unchecked: Core/Background Surface + Border/Emphasized
 *  Checked: Core/Accent 채우기 · Core/On Accent 체크(16) — 라벨 Label · Text/Secondary · 간격 Spacing/2
 *  Disabled: Core/Background Muted + Border/Default
 */
export function Checkbox({ checked, onChange, children, disabled }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; disabled?: boolean }) {
  return (
    <label className={`ds-checkbox ${disabled ? 'is-disabled' : ''}`}>
      <input type="checkbox" className="ds-checkbox__input" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="ds-checkbox__box" aria-hidden>
        {checked && <Icon name="check" size={16} />}
      </span>
      <span className="ds-checkbox__label t-label">{children}</span>
    </label>
  );
}
