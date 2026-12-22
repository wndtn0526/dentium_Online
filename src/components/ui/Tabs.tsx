import { useRef, type KeyboardEvent } from 'react';
import { Badge } from './Badge';
import './Tabs.css';

/**
 * 브라이트몰 Library — Tabs / .Tab
 *  - Selected: 14 SemiBold · Text/Primary · 하단 Indicator(Core/Accent 2px) · Badge Info
 *  - Default : 14 Regular · Text/Secondary · Badge Gray
 *  - Hover   : Overlay Hover
 */
type Tab = { id: string; label: string; count?: number };

type Props = {
  tabs: readonly Tab[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  idPrefix: string;
  /** 개수 배지 — state: 선택 Info · 기본 Gray / neutral: 모두 Neutral (프로모션 상세 3248:14303) */
  countTone?: 'state' | 'neutral';
  /** TabList hasDivider — 아래 Border/Default 1px(안쪽)가 탭 목록 폭 전체에 깔립니다 */
  hasDivider?: boolean;
};

export function Tabs({ tabs, value, onChange, label, idPrefix, countTone = 'state', hasDivider = false }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + tabs.length) % tabs.length;
    refs.current[next]?.focus();
    onChange(tabs[next].id);
  };

  return (
    <div className={`ds-tabs ${hasDivider ? 'ds-tabs--divider' : ''}`.trim()} role="tablist" aria-label={label}>
      {tabs.map((tab, i) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            className={`ds-tab ${selected ? 'is-selected' : ''}`}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            <span className="ds-tab__content">
              <span className={selected ? 't-label' : 't-body'}>{tab.label}</span>
              {tab.count !== undefined && <Badge tone={selected && countTone === 'state' ? 'info' : 'gray'}>{tab.count}</Badge>}
            </span>
            {selected && <span className="ds-tab__indicator" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
