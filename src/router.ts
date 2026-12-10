import { useEffect, useState } from 'react';

/**
 * 해시 라우터 — GitHub Pages(정적 호스팅)에서도 새로고침 없이 동작하도록 `#/` 경로를 씁니다.
 *  - #/product/<slug> : 상품 상세
 *  - 그 외(해시 없음 · #/)  : 메인
 * `#cart` 처럼 `#/` 로 시작하지 않는 해시는 페이지 이동이 아니므로 현재 페이지를 유지합니다.
 */
export type Route = { name: 'home' } | { name: 'product'; slug: string };

const PRODUCT_PREFIX = '#/product/';

export const productHref = (slug: string) => `${PRODUCT_PREFIX}${encodeURIComponent(slug)}`;

function parse(hash: string): Route | null {
  if (hash.startsWith(PRODUCT_PREFIX)) {
    const slug = decodeURIComponent(hash.slice(PRODUCT_PREFIX.length));
    return slug ? { name: 'product', slug } : { name: 'home' };
  }
  if (hash === '' || hash.startsWith('#/')) return { name: 'home' };
  return null;
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash) ?? { name: 'home' });

  useEffect(() => {
    const onChange = () => {
      const next = parse(window.location.hash);
      if (!next) return;
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    // 아직 목적지가 없는 자리표시 링크(href="#")는 주소를 바꾸지 않게 막습니다.
    // (빈 해시는 "메인으로 돌아가기"로 해석되므로)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (a && a.getAttribute('href') === '#') e.preventDefault();
    };
    window.addEventListener('hashchange', onChange);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', onChange);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return route;
}
