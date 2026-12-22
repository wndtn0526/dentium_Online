import { useEffect, useState } from 'react';

export type BoRoute =
  | { name: 'products' }
  | { name: 'categories'; id: string | null }
  | { name: 'edit'; id: string }
  | { name: 'menu'; key: string };

export function parse(hash: string): BoRoute {
  const path = hash.replace(/^#/, '').split('?')[0] || '/';
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'products') {
    if (parts[1] === 'categories') return { name: 'categories', id: parts[2] ?? null };
    if (parts[1]) return { name: 'edit', id: parts[1] };
    return { name: 'products' };
  }
  if (parts[0] === 'm' && parts[1]) return { name: 'menu', key: parts[1] };
  return { name: 'products' };
}

export const href = {
  products: '#/products',
  categories: (id?: string) => (id ? `#/products/categories/${encodeURIComponent(id)}` : '#/products/categories'),
  edit: (id: string) => `#/products/${encodeURIComponent(id)}`,
  menu: (key: string) => `#/m/${encodeURIComponent(key)}`,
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
