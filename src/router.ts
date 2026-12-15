import { useEffect, useState } from 'react';

/**
 * 해시 라우터 — GitHub Pages(정적 호스팅)에서도 새로고침 없이 동작하도록 `#/` 경로를 씁니다.
 *  - #/product/<slug>[?soldout|?pkg=none] : 상품 상세 (쿼리는 Figma 시나리오 확인용 상태)
 *  - #/category/<id>                      : 상품 목록 (LNB · 브레드크럼 카테고리)
 *  - #/search/<검색어>                     : 통합검색 결과
 *  - #/events                              : 이벤트 전체보기
 *  - 그 외(해시 없음 · #/)                  : 메인
 * `#cart` 처럼 `#/` 로 시작하지 않는 해시는 페이지 이동이 아니므로 현재 페이지를 유지합니다.
 */
export type Route =
  | { name: 'home' }
  | { name: 'product'; slug: string; params: URLSearchParams }
  | { name: 'category'; id: string }
  | { name: 'search'; q: string }
  | { name: 'events' };

const PRODUCT = '#/product/';
const CATEGORY = '#/category/';
const SEARCH = '#/search/';
const EVENTS = '#/events';

export const productHref = (slug: string) => `${PRODUCT}${encodeURIComponent(slug)}`;
export const categoryHref = (id: string) => `${CATEGORY}${encodeURIComponent(id)}`;
export const searchHref = (q: string) => `${SEARCH}${encodeURIComponent(q.trim())}`;
export const eventsHref = EVENTS;

function parse(hash: string): Route | null {
  const [path, query = ''] = hash.split('?');
  if (path.startsWith(PRODUCT)) {
    const slug = decodeURIComponent(path.slice(PRODUCT.length));
    return slug ? { name: 'product', slug, params: new URLSearchParams(query) } : { name: 'home' };
  }
  if (path.startsWith(CATEGORY)) {
    const id = decodeURIComponent(path.slice(CATEGORY.length));
    return id ? { name: 'category', id } : { name: 'home' };
  }
  if (path.startsWith(SEARCH)) {
    return { name: 'search', q: decodeURIComponent(path.slice(SEARCH.length)) };
  }
  if (path === EVENTS) return { name: 'events' };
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

/** 현재 주소가 통합검색이면 그 검색어 — 헤더 검색창에 검색어를 남겨 둘 때 씁니다. */
export function useSearchQuery(): string | null {
  const read = () => {
    const r = parse(window.location.hash);
    return r && r.name === 'search' ? r.q : null;
  };
  const [q, setQ] = useState<string | null>(read);
  useEffect(() => {
    const onChange = () => setQ(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return q;
}

/** 페이지 이동 */
export const navigate = (href: string) => {
  window.location.hash = href.startsWith('#') ? href.slice(1) : href;
};
