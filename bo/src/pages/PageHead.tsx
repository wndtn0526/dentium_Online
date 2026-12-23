import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from '../../../src/components/ui/Breadcrumbs';
import { Divider } from '../../../src/components/ui/Divider';
import { href } from '../router';

type HeadPage = { id: string; label: string; to: string };

/**
 * 화면 머리 — Figma 3441:33228: 브레드크럼 · [제목 탭들 … 버튼] · 간격 24 · Divider
 * 제목이 곧 탭입니다. 지금 화면은 Text/Primary, 다른 화면은 Text/Disabled 링크(hover 베리언트 없음).
 * 브레드크럼이 없는 머리(홈 — 3509:52930)는 crumbs를 비워 둡니다.
 */
export function TitleHead({ crumbs, pages, current, actions }: { crumbs?: Crumb[]; pages: readonly HeadPage[]; current: string; actions?: ReactNode }) {
  return (
    <div className="bo-top">
      <div className="bo-head">
        {crumbs && <Breadcrumbs separator="chevron" items={crumbs} />}
        <div className="bo-head__row">
          <div className="bo-head__titles">
            {pages.map((p) =>
              p.id === current ? (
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
          {actions && <div className="bo-head__actions">{actions}</div>}
        </div>
      </div>
      <Divider />
    </div>
  );
}

const productPages = [
  { id: 'list', label: '제품 목록', to: href.products },
  { id: 'categories', label: '카테고리', to: href.categories() },
] as const;

/** 제품 관리 머리 — 제품 목록 · 카테고리 */
export function PageHead({ tab, actions }: { tab: 'list' | 'categories'; actions: ReactNode }) {
  return <TitleHead crumbs={[{ label: '홈', href: href.home }, { label: '제품 관리' }]} pages={productPages} current={tab} actions={actions} />;
}
