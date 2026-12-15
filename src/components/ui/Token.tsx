import type { ReactNode } from 'react';
import './Token.css';

/**
 * 브라이트몰 Library — Token
 *  Size : SM(h20) · MD(h24) — px8 · radius Inner · 12/20 Regular
 *  Color: Default(Core/Neutral) · Green · Orange · Blue · Red
 */
export type TokenTone = 'default' | 'green' | 'orange' | 'blue' | 'red';

type TokenProps = {
  tone?: TokenTone;
  size?: 'sm' | 'md';
  /** 끝에 붙는 아이콘 (예: chevron-down) */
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
