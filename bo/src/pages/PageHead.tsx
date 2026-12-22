import type { ReactNode } from 'react';
import { Breadcrumbs } from '../../../src/components/ui/Breadcrumbs';
import { Divider } from '../../../src/components/ui/Divider';
import { href } from '../router';

/**
 * 제품 관리 머리 — Figma 3364:3011 · 3397:60669 (Frame 36)
 *  브레드크럼(홈 / 제품 관리) · 간격 8 · [제목 "제품 목록"  "카테고리" (H1, 간격 16) … 버튼] · 간격 24 · Divider subtle
 *  제목이 곧 탭입니다. 지금 화면은 Text/Primary(h1), 다른 화면은 Text/Disabled 링크.
 */
const pages = [
  { id: 'list', label: '제품 목록', to: href.products },
  { id: 'categories', label: '카테고리', to: href.categories() },
] as const;

export function PageHead({ tab, actions }: { tab: 'list' | 'categories'; actions: ReactNode }) {
  return (
    <div className="bo-top">
      <div className="bo-head">
        <Breadcrumbs items={[{ label: '홈', href: href.products }, { label: '제품 관리' }]} />
        <div className="bo-head__row">
          <div className="bo-head__titles">
            {pages.map((p) =>
              p.id === tab ? (
                <h1 key={p.id} className="bo-head__title t-h1">
                  {p.label}
                </h1>
              ) : (
                <a key={p.id} href={p.to} className="bo-head__title bo-head__title--other t-h1">
                  {p.label}
                </a>
              ),
            )}
          </div>
          <div className="bo-head__actions">{actions}</div>
        </div>
      </div>
      <Divider />
    </div>
  );
}
