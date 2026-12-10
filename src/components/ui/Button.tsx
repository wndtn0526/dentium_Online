import type { ComponentPropsWithRef, ReactNode } from 'react';
import './Button.css';

/**
 * XDS Button — 브라이트몰 Library "Button" (183:266)
 * 메인 페이지에서는 Ghost 변형만 사용합니다.
 * 상태(Default / Hover / Pressed)는 CSS 의사 클래스로 표현합니다.
 *  - Hover   → Core/Overlay Hover   (185:280)
 *  - Pressed → Core/Overlay Pressed (185:282) — 누르고 있는 동안만 유지, 떼면 Default
 */
type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'ghost';
  size?: 'md';
  icon?: ReactNode;
  iconOnly?: boolean;
  /** 외부 상태(예: 패널 열림)에 의해 Pressed 모양을 유지해야 할 때 */
  active?: boolean;
};

export function Button({
  variant = 'ghost',
  size = 'md',
  icon,
  iconOnly = false,
  active = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = [
    'xds-button',
    `xds-button--${variant}`,
    `xds-button--${size}`,
    iconOnly ? 'xds-button--icon-only' : '',
    active ? 'is-active' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {icon && <span className="xds-button__icon">{icon}</span>}
      {!iconOnly && <span className="xds-button__label t-label">{children}</span>}
    </button>
  );
}
