import type { ReactNode } from 'react';
import { Breadcrumbs } from '../../../src/components/ui/Breadcrumbs';
import { Tabs } from '../../../src/components/ui/Tabs';
import { go, href } from '../router';

/**
 * 제품 관리 머리 — 브레드크럼(홈 / 제품 관리) · 제목 H1 + 버튼 · 탭(제품 목록 | 카테고리, TabList lg · 구분선)
 * 메뉴 안 탭이라 탭을 누르면 주소가 바뀝니다.
 */
export function PageHead({ tab, actions }: { tab: 'list' | 'categories'; actions: ReactNode }) {
  return (
    <div className="bo-head">
      <Breadcrumbs items={[{ label: '홈', href: href.products }, { label: '제품 관리' }]} />
      <div className="bo-head__row">
        <h1 className="bo-head__title t-h1">제품 관리</h1>
        <div className="bo-head__actions">{actions}</div>
      </div>
      <div className="bo-head__tabs">
        <Tabs
          label="제품 관리"
          idPrefix="bo-products"
          hasDivider
          tabs={[
            { id: 'list', label: '제품 목록' },
            { id: 'categories', label: '카테고리' },
          ]}
          value={tab}
          onChange={(id) => go(id === 'list' ? href.products : href.categories())}
        />
      </div>
    </div>
  );
}
