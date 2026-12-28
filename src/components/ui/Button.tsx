import type { ComponentPropsWithRef, ReactNode } from 'react';
import './Button.css';

/**
 * XDS Button — 브라이트몰 Library "Button" (183:266)
 *  Variant : Ghost · Secondary · Primary · Destructive(Status/Error Muted · 글자 Status/Error)
 *  Size    : LG(44) · MD(38) · SM(34) — Size 변수 Element/Large · Medium · Small
 *  Label   : Label(17 SemiBold). 화면에서 다른 텍스트 스타일을 덮어쓴 경우 textStyle로 지정합니다(예: 규격 버튼 H5).
 *  State   : Rest / Hover / Pressed / Disabled / Focused — CSS 의사 클래스와 props 로 표현합니다.
 *   - Hover    → 기본 채우기 위에 Core/Overlay Hover
 *   - Pressed  → 기본 채우기 위에 Core/Overlay Pressed (누르고 있는 동안만, 떼면 Rest)
 *   - Disabled → 불투명도 50%
 *   - Focused  → 2px Core/Accent 테두리. 규격 선택처럼 "선택됨" 표시에 씁니다(selected).
 */
type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'ghost' | 'secondary' | 'primary' | 'destructive';
  size?: 'lg' | 'md' | 'sm';
  /** 라벨 텍스트 스타일 클래스 — 기본 t-label */
  textStyle?: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  /** 외부 상태(예: 패널 열림)에 의해 Pressed 모양을 유지해야 할 때 */
  active?: boolean;
  /** Focused 베리언트 — 선택된 옵션 */
  selected?: boolean;
};

export function Button({
  variant = 'ghost',
  size = 'lg',
  icon,
  iconOnly = false,
  active = false,
  selected = false,
  textStyle = 't-label',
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
    selected ? 'is-selected' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {icon && <span className="xds-button__icon">{icon}</span>}
      {!iconOnly && <span className={`xds-button__label ${textStyle}`}>{children}</span>}
    </button>
  );
}
