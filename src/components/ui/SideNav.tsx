import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './SideNav.css';

/**
 * 브라이트몰 Library — Navigation / .SideNavItem (2996:7291) · .SideNavSection
 *  Size  : md(h Element/Medium · px Spacing/2) · sm(h Element/Small · px Spacing/1)
 *  State : Default / Hover(Core/Overlay Hover) / Selected(Core/Accent Muted · Text/Accent) / Disabled(Text/Disabled)
 *  tone="brand" — 상품 목록 Figma(1278:31288 등)에서 Selected 채우기를 Primary/300으로 덮어쓴 경우
 *  tone="blue"  — 마이페이지 사이드 메뉴(1012:12624)에서 현재 메뉴 채우기를 Blue/Background로 덮어쓴 경우(글자 Text/Primary)
 */
type ItemProps = {
  label: ReactNode;
  /** 라벨 텍스트 스타일 — 기본 H5 */
  labelStyle?: string;
  size?: 'md' | 'sm';
  selected?: boolean;
  tone?: 'default' | 'brand' | 'blue';
  /** 3Depth 들여쓰기(20) */
  indent?: boolean;
  start?: ReactNode;
  end?: ReactNode;
  href?: string;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>;

export function SideNavItem({
  label,
  labelStyle = 't-h5',
  size = 'md',
  selected = false,
  tone = 'default',
  indent = false,
  start,
  end,
  href,
  className = '',
  disabled,
  ...rest
}: ItemProps) {
  const classes = ['ds-snav', `ds-snav--${size}`, tone !== 'default' ? `ds-snav--${tone}` : '', selected ? 'is-selected' : '', className]
    .filter(Boolean)
    .join(' ');
  const body = (
    <>
      {start}
      {indent && <span className="ds-snav__indent" aria-hidden />}
      <span className={`ds-snav__label ${labelStyle}`}>{label}</span>
      {end && <span className="ds-snav__end">{end}</span>}
    </>
  );
  if (href && !disabled) {
    return (
      <a href={href} className={classes} aria-current={selected ? 'page' : undefined} onClick={rest.onClick as never}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" className={classes} disabled={disabled} {...rest}>
      {body}
    </button>
  );
}

/** .SideNavSection 머리 — 제목(Label · Core/Accent) + 부제(Supporting · Text/Secondary) */
export function SideNavHeader({ title, subtitle, id }: { title: ReactNode; subtitle: ReactNode; id?: string }) {
  return (
    <div className="ds-snav-section">
      <p className="ds-snav-section__title t-label" id={id}>
        {title}
      </p>
      <p className="ds-snav-section__subtitle t-supporting">{subtitle}</p>
    </div>
  );
}

/** panelContent — 셀렉트 · 정렬 메뉴 (패딩 10 · radius 14 · Border/Default · Elevation) */
export function MenuPanel({ children, className = '', elevation = 'medium', ...rest }: ComponentPropsWithoutRef<'div'> & { elevation?: 'medium' | 'high' }) {
  return (
    <div className={`ds-menu ds-menu--${elevation} ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}
