import type { ReactNode } from 'react';
import './Badge.css';

/** 브라이트몰 Library — Badge (h20 · px8 · radius full · 12/20 Regular) */
export type BadgeTone = 'info' | 'warning' | 'success' | 'gray' | 'blue' | 'green' | 'yellow' | 'red';

export function Badge({ tone = 'gray', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`ds-badge ds-badge--${tone} t-supporting`}>{children}</span>;
}
