import { useState } from 'react';
import { SideNavItem } from '../../src/components/ui/SideNav';
import { Breadcrumbs } from '../../src/components/ui/Breadcrumbs';
import { BoIcon } from './ui/BoIcon';
import { Toast } from './ui/controls';
import { href, useRoute, type BoRoute } from './router';
import { useStore } from './store';
import { ProductListPage } from './pages/ProductListPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductEditPage } from './pages/ProductEditPage';
import { DashboardPage } from './pages/DashboardPage';

/**
 * 메뉴 — Figma SideNav(대시보드 · 제품 관리 · 사이트 관리 · 콘텐츠 · 통계 · 설정)
 * 묶음의 하위 메뉴는 같은 페이지의 사이트맵(현행 BO 메뉴 · FO 초안 기준 추가)에서 가져왔습니다.
 */
type MenuItem = { key: string; label: string; children?: { key: string; label: string }[] };
export const MENU: MenuItem[] = [
  { key: 'dashboard', label: '대시보드' },
  { key: 'products', label: '제품 관리' },
  { key: 'site', label: '사이트 관리' },
  { key: 'content', label: '콘텐츠', children: [{ key: 'notice', label: '공지사항' }, { key: 'faq', label: 'FAQ' }, { key: 'guide', label: '직구 가이드' }] },
  { key: 'stats', label: '통계', children: [{ key: 'visits', label: '접속 통계' }, { key: 'keywords', label: '검색어' }] },
  {
    key: 'settings',
    label: '설정',
    children: [{ key: 'terms', label: '이용약관' }, { key: 'footer', label: '푸터 정보' }, { key: 'log', label: '작업 이력' }, { key: 'account', label: '내 계정' }],
  },
];
/** 사이트 관리는 메뉴 안 탭으로 나뉘는 화면 — 사이트맵 기준 */
const MENU_TABS: Record<string, string[]> = {
  site: ['배너', 'BEST', '신제품', '기획전', '술식별 큐레이션', '이달의 라인', '추천 제품'],
};

const menuLabel = (key: string) => {
  for (const m of MENU) {
    if (m.key === key) return { label: m.label, parent: null as string | null };
    const c = m.children?.find((x) => x.key === key);
    if (c) return { label: c.label, parent: m.label };
  }
  return { label: key, parent: null };
};

const groupOf = (route: BoRoute) =>
  route.name === 'dashboard' ? 'dashboard' : route.name === 'menu' ? (MENU.find((m) => m.children?.some((c) => c.key === route.key))?.key ?? route.key) : 'products';

export default function App() {
  const route = useRoute();
  const toast = useStore((s) => s.toast);
  return (
    <div className="bo-app">
      <SideNav route={route} />
      <main className="bo-main">
        {route.name === 'dashboard' && <DashboardPage tab={route.tab} />}
        {route.name === 'products' && <ProductListPage />}
        {route.name === 'categories' && <CategoryPage selectedId={route.id} />}
        {route.name === 'edit' && <ProductEditPage key={route.id} id={route.id} />}
        {route.name === 'menu' && <MenuPlaceholder menuKey={route.key} />}
      </main>
      {toast && <Toast key={toast.id} text={toast.text} />}
    </div>
  );
}

function SideNav({ route }: { route: BoRoute }) {
  const current = groupOf(route);
  const [open, setOpen] = useState<Record<string, boolean>>(() => ({ [current]: true }));
  const sub = route.name === 'menu' ? route.key : null;
  return (
    <nav className="bo-nav" aria-label="BO 메뉴">
      <div className="bo-nav__items">
        <div className="bo-nav__profile">
          <span className="bo-avatar">
            <img src="assets/bo/avatar.jpg" alt="" />
          </span>
          <span>
            <p className="bo-nav__name">김프로</p>
            <p className="bo-nav__role t-supporting">온라인 팀 MD</p>
          </span>
        </div>
        <div className="bo-nav__menu">
          <p className="bo-nav__head t-supporting">메뉴</p>
          <ul className="bo-nav__list">
            {MENU.map((m) =>
              m.children ? (
                <li key={m.key}>
                  <SideNavItem
                    label={m.label}
                    labelStyle="t-label"
                    tone="brand"
                    aria-expanded={!!open[m.key]}
                    start={
                      <span className={`bo-nav__chev ${open[m.key] ? 'is-open' : ''}`} aria-hidden>
                        <BoIcon name="chevron-up" size={20} />
                      </span>
                    }
                    onClick={() => setOpen((o) => ({ ...o, [m.key]: !o[m.key] }))}
                  />
                  {open[m.key] && (
                    <ul className="bo-nav__sub">
                      {m.children.map((c) => (
                        <li key={c.key}>
                          <SideNavItem label={c.label} labelStyle="t-label" tone="brand" href={href.menu(c.key)} selected={sub === c.key} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={m.key}>
                  <SideNavItem
                    label={m.label}
                    labelStyle="t-label"
                    tone="brand"
                    href={m.key === 'products' ? href.products : m.key === 'dashboard' ? href.dashboard() : href.menu(m.key)}
                    selected={current === m.key}
                  />
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
      <div className="bo-nav__foot">
        <SideNavItem label="사이트로 이동" labelStyle="t-body" href="../" start={<BoIcon name="log-out" size={20} strokeWidth={1.6} />} />
      </div>
    </nav>
  );
}

function MenuPlaceholder({ menuKey }: { menuKey: string }) {
  const { label, parent } = menuLabel(menuKey);
  const tabs = MENU_TABS[menuKey];
  return (
    <div className="bo-page">
      <div className="bo-head">
        <Breadcrumbs items={[{ label: '홈', href: href.home }, ...(parent ? [{ label: parent }] : []), { label }]} />
        <div className="bo-head__row">
          <h1 className="bo-head__title t-h1">{label}</h1>
        </div>
      </div>
      <div className="bo-empty">
        <div>
          <p className="t-h3">아직 Figma 시안이 없는 메뉴예요</p>
          <p className="t-body">이번 목업은 제품 관리(제품 목록 · 카테고리 · 제품 편집)만 동작합니다.</p>
          {tabs && <p className="t-supporting">메뉴 안 탭: {tabs.join(' · ')}</p>}
        </div>
      </div>
    </div>
  );
}
