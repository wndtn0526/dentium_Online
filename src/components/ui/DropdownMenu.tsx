import type { ComponentPropsWithoutRef } from 'react';
import './DropdownMenu.css';

/**
 * 브라이트몰 Library — DropdownMenu / DropdownMenuItem (필터 동작 기준 3167:27785)
 *  - 메뉴: Core/Background Surface · Radius/Container · Elevation/Low · 패딩 Spacing/1 · 항목 간격 2
 *  - 항목: 패딩 Spacing/2 · Radius/Element · Label(17 SemiBold) · Text/Primary (높이 44)
 *    State Rest / Highlighted(Core/Background Muted — 지금 고른 값) / Disabled(불투명도 50%)
 *    호버 베리언트는 정의되어 있지 않아 호버 스타일을 넣지 않습니다.
 *  - 구분선: 위아래 4 · Border/Default 1
 */
export function DropdownMenu({ className = '', ...rest }: ComponentPropsWithoutRef<'div'>) {
  return <div className={`ds-dropdown ${className}`.trim()} {...rest} />;
}

export function DropdownMenuItem({
  highlighted = false,
  className = '',
  children,
  ...rest
}: ComponentPropsWithoutRef<'button'> & { highlighted?: boolean }) {
  return (
    <button type="button" className={`ds-dropdown-item t-label ${highlighted ? 'is-highlighted' : ''} ${className}`.trim()} {...rest}>
      <span className="ds-dropdown-item__label">{children}</span>
    </button>
  );
}

export function DropdownMenuDivider() {
  return <div className="ds-dropdown__divider" role="separator" />;
}
