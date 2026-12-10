import type { ReactNode } from 'react';
import './Token.css';

/** 브라이트몰 Library — Token (h20 · px8 · radius Inner) */
export type TokenTone = 'orange' | 'blue';

export function Token({ tone = 'orange', children }: { tone?: TokenTone; children: ReactNode }) {
  return <span className={`ds-token ds-token--${tone} t-supporting`}>{children}</span>;
}
