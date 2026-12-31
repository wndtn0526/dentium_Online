import { useState, type ReactNode } from 'react';
import { SideNavItem } from '../../src/components/ui/SideNav';
import { Breadcrumbs } from '../../src/components/ui/Breadcrumbs';
import { BoIcon, type BoIconName } from './ui/BoIcon';
import { Toast } from './ui/controls';
import { href, useRoute, type BoRoute } from './router';
import { useStore } from './store';
import { ProductListPage } from './pages/ProductListPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductEditPage } from './pages/ProductEditPage';
import { DashboardPage } from './pages/DashboardPage';
import { SitePage } from './site/SitePage';
import { QuoteListPage } from './inquiry/QuoteListPage';
import { QuoteDetailPage } from './inquiry/QuoteDetailPage';
import { QnaPage } from './inquiry/QnaPage';

/**
 * 메뉴 — Figma "일본법인BO_LNB"(3529:9144): 홈 · 제품 관리 · 사이트 관리 · 콘텐츠 · 통계 · 설정
 * 묶음의 하위 메뉴는 같은 페이지의 사이트맵(현행 BO 메뉴 · FO 초안 기준 추가)에서 가져왔습니다.
 * "내 계정"은 설정 아래에서 빠지고 위쪽 "내 프로필"로 옮겨졌습니다.
 */
type MenuItem = { key: string; label: string; icon: BoIconName; children?: { key: string; label: string; to?: string }[] };
export const MENU: MenuItem[] = [
  { key: 'dashboard', label: '홈', icon: 'house' },
  { key: 'products', label: '제품 관리', icon: 'package' },
  { key: 'site', label: '사이트 관리', icon: 'monitor' },
  { key: 'inquiry', label: '문의', icon: 'message-circle', children: [{ key: 'quotes', label: '견적 문의', to: href.quotes }, { key: 'qna', label: '제품 Q&A', to: href.qna() }] },
  { key: 'content', label: '콘텐츠', icon: 'file-text', children: [{ key: 'notice', label: '공지사항' }, { key: 'faq', label: 'FAQ' }, { key: 'guide', label: '직구 가이드' }] },
  { key: 'stats', label: '통계', icon: 'chart-column', children: [{ key: 'visits', label: '접속 통계' }, { key: 'keywords', label: '검색어' }] },
  { key: 'settings', label: '설정', icon: 'settings', children: [{ key: 'terms', label: '이용약관' }, { key: 'footer', label: '푸터 정보' }, { key: 'seo', label: 'SEO 관리' }, { key: 'pm', label: '담당 PM' }, { key: 'log', label: '작업 이력' }] },
];
/** LNB 위쪽 "내 메뉴" */
const MINE = [
  { key: 'profile', label: '내 프로필' },
  { key: 'search', label: '검색' },
];

const menuLabel = (key: string) => {
  const mine = MINE.find((m) => m.key === key);
  if (mine) return { label: mine.label, parent: null as string | null };
  for (const m of MENU) {
    if (m.key === key) return { label: m.label, parent: null as string | null };
    const c = m.children?.find((x) => x.key === key);
    if (c) return { label: c.label, parent: m.label };
  }
  return { label: key, parent: null };
};

/** LNB에서 고른 메뉴 — 묶음 안의 메뉴는 그 메뉴의 key */
const menuOf = (route: BoRoute): string => {
  switch (route.name) {
    case 'menu':
      return route.key;
    case 'quote':
      return 'quotes';
    case 'categories':
    case 'edit':
      return 'products';
    default:
      return route.name;
  }
};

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
        {route.name === 'site' && <SitePage tab={route.tab} excluded={route.excluded} />}
        {route.name === 'quotes' && <QuoteListPage />}
        {route.name === 'quote' && <QuoteDetailPage key={route.no} no={route.no} />}
        {route.name === 'qna' && <QnaPage id={route.id} />}
        {route.name === 'menu' && <MenuPlaceholder menuKey={route.key} />}
      </main>
      {toast && <Toast key={toast.id} text={toast.text} />}
    </div>
  );
}

/**
 * LNB — Figma 3529:9144 (260 · 오른쪽 Border/Default)
 *  회사(84) · 내 메뉴(내 프로필 · 검색, 아래 선) · 메뉴(스크롤) · 하단(사이트로 이동, 위 선)
 *  항목은 .SideNavItem md — 라벨 Label Text · Text/Secondary, 지금 메뉴는 Selected(Core/Accent Muted) + H4 · Text/Primary.
 *  묶음은 처음에 모두 펼쳐 두고(Figma 그대로), 누르면 접힙니다(펼침 chevron-down · 접힘 chevron-right).
 */
function SideNav({ route }: { route: BoRoute }) {
  const current = menuOf(route);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const item = (key: string, label: string, to: string, start?: ReactNode, selected = false, className = '') => (
    <SideNavItem
      label={label}
      labelStyle={selected ? 't-h4' : 't-label'}
      href={to}
      selected={selected}
      start={start}
      className={`bo-lnb__item ${className}`.trim()}
      key={key}
    />
  );
  return (
    <nav className={`bo-nav ${route.name === 'dashboard' && route.tab === 'feed' ? 'bo-nav--flat' : ''}`.trim()} aria-label="BO 메뉴">
      <div className="bo-nav__company">
        <span className="bo-nav__logo" aria-hidden>
          <BoIcon name="building" size={22} />
        </span>
        <span className="t-h4">덴티움 일본법인</span>
      </div>
      <div className="bo-nav__mine">
        {item(
          'profile',
          '내 프로필',
          href.menu('profile'),
          <span className="bo-avatar-tiny" aria-hidden>
            <img src="assets/bo/avatar.jpg" alt="" />
          </span>,
          current === 'profile',
          'bo-lnb__item--profile',
        )}
        {item('search', '검색', href.menu('search'), <BoIcon name="search" size={16} />, current === 'search')}
      </div>
      <ul className="bo-nav__list">
        {MENU.map((m) => {
          if (!m.children) {
            const to = m.key === 'products' ? href.products : m.key === 'dashboard' ? href.dashboard() : m.key === 'site' ? href.site() : href.menu(m.key);
            return <li key={m.key}>{item(m.key, m.label, to, <BoIcon name={m.icon} size={16} />, current === m.key)}</li>;
          }
          const open = !closed[m.key];
          return (
            <li key={m.key}>
              <SideNavItem
                label={m.label}
                labelStyle="t-label"
                className="bo-lnb__item"
                aria-expanded={open}
                start={<BoIcon name={m.icon} size={16} />}
                end={
                  <span className="bo-nav__expand" aria-hidden>
                    <BoIcon name={open ? 'chevron-down' : 'chevron-right'} size={16} />
                  </span>
                }
                onClick={() => setClosed((c) => ({ ...c, [m.key]: open }))}
              />
              {open && (
                <ul className="bo-nav__sub">
                  {m.children.map((c) => (
                    <li key={c.key}>{item(c.key, c.label, c.to ?? href.menu(c.key), undefined, current === c.key)}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      <div className="bo-nav__foot">{item('site-link', '사이트로 이동', '../', <BoIcon name="log-out" size={16} />)}</div>
    </nav>
  );
}

function MenuPlaceholder({ menuKey }: { menuKey: string }) {
  const { label, parent } = menuLabel(menuKey);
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
          <p className="t-body">이번 목업은 홈 · 제품 관리 · 사이트 관리 · 문의만 동작합니다.</p>
        </div>
      </div>
    </div>
  );
}
