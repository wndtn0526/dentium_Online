import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Token.css';

/**
 * 브라이트몰 Library — Token
 *  Size : SM(h24) · MD(h28 = Spacing/6) — px Spacing/2 · gap Spacing/1 · radius Inner · Supporting(14 Regular)
 *  Color: Default(Core/Neutral) · Green · Orange · Yellow · Blue · Red
 *  State: Default · Disabled 만 정의되어 있어 눌러 쓰는 토큰(마이페이지 필터)에도 호버 모양은 두지 않습니다.
 */
export type TokenTone = 'default' | 'green' | 'orange' | 'yellow' | 'blue' | 'red';

type TokenProps = {
  tone?: TokenTone;
  size?: 'sm' | 'md';
  /** 끝에 붙는 내용 (예: 값 + chevron-down) */
  endIcon?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function Token({ tone = 'orange', size = 'sm', endIcon, className = '', children }: TokenProps) {
  return (
    <span className={`ds-token ds-token--${tone} ds-token--${size} t-supporting ${className}`.trim()}>
      {children}
      {endIcon}
    </span>
  );
}

/** 눌러서 메뉴를 여는 토큰 — 모양은 Token과 같고 요소만 button 입니다. */
export function TokenButton({
  tone = 'default',
  size = 'md',
  endIcon,
  className = '',
  children,
  ...rest
}: TokenProps & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>) {
  return (
    <button type="button" className={`ds-token ds-token--${tone} ds-token--${size} t-supporting ${className}`.trim()} {...rest}>
      {children}
      {endIcon}
    </button>
  );
}
