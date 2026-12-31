import { useEffect, useState } from 'react';
import { isSiteTab, type SiteTab } from './site/siteData';

export type DashTab = 'feed' | 'stats';
export type BoRoute =
  | { name: 'dashboard'; tab: DashTab }
  | { name: 'products' }
  | { name: 'categories'; id: string | null }
  | { name: 'edit'; id: string }
  | { name: 'site'; tab: SiteTab; excluded: boolean }
  | { name: 'quotes' }
  | { name: 'quote'; no: number }
  | { name: 'qna'; id: string | null }
  | { name: 'menu'; key: string };

export function parse(hash: string): BoRoute {
  const path = hash.replace(/^#/, '').split('?')[0] || '/';
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'products') {
    if (parts[1] === 'categories') return { name: 'categories', id: parts[2] ?? null };
    if (parts[1]) return { name: 'edit', id: parts[1] };
    return { name: 'products' };
  }
  if (parts[0] === 'site' || (parts[0] === 'm' && parts[1] === 'site')) {
    const tab = parts[0] === 'site' && isSiteTab(parts[1]) ? parts[1] : 'banner';
    return { name: 'site', tab, excluded: tab === 'best' && parts[2] === 'excluded' };
  }
  if (parts[0] === 'inquiry' || (parts[0] === 'm' && (parts[1] === 'quotes' || parts[1] === 'qna'))) {
    if (parts[1] === 'qna') return { name: 'qna', id: parts[2] ?? null };
    return parts[2] ? { name: 'quote', no: Number(parts[2]) } : { name: 'quotes' };
  }
  if (parts[0] === 'm' && parts[1] && parts[1] !== 'dashboard') return { name: 'menu', key: parts[1] };
  // 첫 화면(#/) · 그 밖의 주소는 대시보드
  return { name: 'dashboard', tab: parts[0] === 'dashboard' && parts[1] === 'stats' ? 'stats' : 'feed' };
}

export const href = {
  home: '#/',
  dashboard: (tab: DashTab = 'feed') => (tab === 'stats' ? '#/dashboard/stats' : '#/dashboard'),
  products: '#/products',
  categories: (id?: string) => (id ? `#/products/categories/${encodeURIComponent(id)}` : '#/products/categories'),
  edit: (id: string) => `#/products/${encodeURIComponent(id)}`,
  quotes: '#/inquiry/quotes',
  quote: (no: number) => `#/inquiry/quotes/${no}`,
  qna: (id?: string) => (id ? `#/inquiry/qna/${encodeURIComponent(id)}` : '#/inquiry/qna'),
  menu: (key: string) => `#/m/${encodeURIComponent(key)}`,
  site: (tab: SiteTab = 'banner') => `#/site/${tab}`,
  excluded: '#/site/best/excluded',
};

export const go = (to: string, { replace = false } = {}) => {
  if (replace) window.location.replace(to);
  else window.location.hash = to.slice(1);
};

export function useRoute(): BoRoute {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
