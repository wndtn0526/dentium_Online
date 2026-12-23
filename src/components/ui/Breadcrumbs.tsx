import { useCallback, useRef, useState } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { Icon } from './Icon';
import { MenuPanel, SideNavItem } from './SideNav';
import './Breadcrumbs.css';

/**
 * 브라이트몰 Library — Breadcrumbs / BreadcrumbItem
 *  - Link    : Body (17 Regular) · Text/Accent
 *  - Current : Label (17 SemiBold) · Text/Primary (마지막 항목)
 *  - 구분자 Slash "/" : Text/Secondary · 첫 항목에는 없음
 *  - Menu Chevron(20) : 같은 단계의 다른 카테고리로 옮겨 가는 셀렉트 (Figma "브래드크럼 패널 셀렉트 노출 기준")
 *    1Depth 는 1Depth 전체, 2Depth 부터는 같은 부모 아래의 카테고리를 panelContent(204)에 나열하고 현재 항목은 Selected.
 *  Hovered 베리언트는 Rest와 모양이 같아 별도 스타일이 없습니다.
 *  separator="chevron": 구분자를 icon/chevron-right(16 · Icon/Secondary)로 — 일본법인 BO(Variant=Default, Icons=false)에서 씁니다.
 */
export type CrumbOption = { label: string; href: string; selected?: boolean };
export type Crumb = { label: string; href?: string; menu?: boolean; options?: CrumbOption[] };

export function Breadcrumbs({ items, className = '', separator = 'slash' }: { items: Crumb[]; className?: string; separator?: 'slash' | 'chevron' }) {
  const last = items.length - 1;
  return (
    <nav className={`ds-breadcrumbs ${className}`.trim()} aria-label="현재 위치">
      <ol className="ds-breadcrumbs__items">
        {items.map((c, i) => (
          <li key={`${i}-${c.label}`} className="ds-breadcrumbs__item">
            {i > 0 &&
              (separator === 'chevron' ? (
                <span className="ds-breadcrumbs__sep ds-breadcrumbs__sep--chevron" aria-hidden>
                  <Icon name="chevron-right" size={16} />
                </span>
              ) : (
                <span className="ds-breadcrumbs__sep t-body" aria-hidden>
                  /
                </span>
              ))}
            <CrumbLink crumb={c} current={i === last} />
          </li>
        ))}
      </ol>
    </nav>
  );
}

function CrumbLink({ crumb, current }: { crumb: Crumb; current: boolean }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);

  const textClass = `ds-breadcrumbs__link ${current ? 'ds-breadcrumbs__link--current t-label' : 't-body'}`;

  if (crumb.options && crumb.options.length > 0) {
    return (
      <span className="ds-breadcrumbs__select" ref={rootRef}>
        <button
          type="button"
          className={textClass}
          aria-haspopup="true"
          aria-expanded={open}
          aria-current={current ? 'page' : undefined}
          onClick={() => setOpen((v) => !v)}
        >
          {crumb.label}
          <Icon name={open ? 'chevron-up' : 'chevron-down'} />
        </button>
        {open && (
          <MenuPanel className="ds-breadcrumbs__panel">
            <ul aria-label={`${crumb.label} 같은 단계 카테고리`}>
              {crumb.options.map((o) => (
                <li key={o.href + o.label}>
                  <SideNavItem href={o.href} label={o.label} labelStyle="t-supporting" tone="brand" selected={o.selected} onClick={close} />
                </li>
              ))}
            </ul>
          </MenuPanel>
        )}
      </span>
    );
  }

  const chevron = crumb.menu && <Icon name="chevron-down" />;
  return current ? (
    <span className={textClass} aria-current="page">
      {crumb.label}
      {chevron}
    </span>
  ) : (
    <a className={textClass} href={crumb.href ?? '#'}>
      {crumb.label}
      {chevron}
    </a>
  );
}
