import { useEffect, useState } from 'react';

/**
 * 해시 라우터 — GitHub Pages(정적 호스팅)에서도 새로고침 없이 동작하도록 `#/` 경로를 씁니다.
 *  - #/product/<slug>[?soldout|?pkg=none] : 상품 상세 (쿼리는 Figma 시나리오 확인용 상태)
 *  - #/category/<id>                      : 상품 목록 (LNB · 브레드크럼 카테고리)
 *  - #/search/<검색어>                     : 통합검색 결과
 *  - #/events                              : 이벤트 전체보기
 *  - #/events/<id>                         : 프로모션 상세
 *  - #/mypage                              : 마이페이지 첫 화면 · 주문내역
 *  - #/seminar/<id>[?state=closed|full|applied] : 세미나 상세 (쿼리는 신청 버튼 상태 확인용)
 *  - #/seminar/<id>/apply[?pay=fail|full|closed] : 세미나 신청 · 결제 (쿼리는 결제 결과 시나리오)
 *  - #/seminar/<id>/done                    : 세미나 신청 완료
 *  - 그 외(해시 없음 · #/[?to=섹션 id])     : 메인 (to가 있으면 그 섹션으로 스크롤)
 * `#cart` 처럼 `#/` 로 시작하지 않는 해시는 페이지 이동이 아니므로 현재 페이지를 유지합니다.
 */
export type Route =
  | { name: 'home'; to?: string }
  | { name: 'product'; slug: string; params: URLSearchParams }
  | { name: 'category'; id: string }
  | { name: 'search'; q: string }
  | { name: 'events' }
  | { name: 'promotion'; id: string }
  | { name: 'mypage' }
  | { name: 'seminar'; id: string; step: SeminarStep; params: URLSearchParams };

export type SeminarStep = 'detail' | 'apply' | 'done';

const PRODUCT = '#/product/';
const CATEGORY = '#/category/';
const SEARCH = '#/search/';
const EVENTS = '#/events';
const MYPAGE = '#/mypage';
const SEMINAR = '#/seminar/';

export const productHref = (slug: string) => `${PRODUCT}${encodeURIComponent(slug)}`;
export const categoryHref = (id: string) => `${CATEGORY}${encodeURIComponent(id)}`;
export const searchHref = (q: string) => `${SEARCH}${encodeURIComponent(q.trim())}`;
export const eventsHref = EVENTS;
export const promotionHref = (id: string) => `${EVENTS}/${encodeURIComponent(id)}`;
/** 목업: 프로모션 상세 시안은 bright Implant 하나뿐이라 이벤트 링크를 모두 이 상세로 보냅니다. */
export const demoPromotionHref = promotionHref('ev-bright');
export const mypageHref = MYPAGE;
export const seminarHref = (id: string, step: SeminarStep = 'detail', query = '') =>
  `${SEMINAR}${encodeURIComponent(id)}${step === 'detail' ? '' : `/${step}`}${query ? `?${query}` : ''}`;

/** 세미나 목록 — 목록 페이지가 없어 메인의 "이 달의 세미나"로 이동합니다(?to=섹션 id). */
export const seminarListHref = '#/?to=seminar-title';

/** 목업: 세미나 시안은 Sinus X GBR 하나뿐이라 세미나 링크를 모두 이 상세로 보냅니다. */
export const demoSeminarId = 'sinus-gbr';

/** 목업: 상세 시안은 SuperLine Ⅱ Fixture 하나뿐이라 모든 상품 링크를 이 상세로 보냅니다. */
export const demoProductHref = productHref('superline-2-fixture');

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
  if (path.startsWith(`${EVENTS}/`)) {
    const id = decodeURIComponent(path.slice(EVENTS.length + 1));
    return id ? { name: 'promotion', id } : { name: 'events' };
  }
  if (path === MYPAGE) return { name: 'mypage' };
  if (path.startsWith(SEMINAR)) {
    const [rawId, rawStep] = path.slice(SEMINAR.length).split('/');
    const id = decodeURIComponent(rawId ?? '');
    const step: SeminarStep = rawStep === 'apply' ? 'apply' : rawStep === 'done' ? 'done' : 'detail';
    return id ? { name: 'seminar', id, step, params: new URLSearchParams(query) } : { name: 'home' };
  }
  if (hash === '' || hash.startsWith('#/')) {
    const to = new URLSearchParams(query).get('to');
    return to ? { name: 'home', to } : { name: 'home' };
  }
  return null;
}

/** visit — 지금 보고 있는 주소의 링크를 다시 누를 때마다 1씩 늘어, 페이지를 처음 상태로 다시 엽니다. */
export type VisitedRoute = Route & { visit: number };

export function useRoute(): VisitedRoute {
  const [route, setRoute] = useState<VisitedRoute>(() => ({ ...(parse(window.location.hash) ?? { name: 'home' }), visit: 0 }));

  useEffect(() => {
    const onChange = () => {
      const hash = window.location.hash;
      const next = parse(hash);
      if (!next) return;
      // 브라우저 뒤로 · 앞으로 가기로 떠나려 할 때도 이동 막기에 먼저 묻습니다.
      // 막으면 주소를 보고 있던 페이지로 되돌려 두고(페이지는 그대로), 페이지가 확인 모달을 띄웁니다.
      const forced = skipGuard;
      skipGuard = false;
      if (!forced && guard && hash !== shownHash && guard(hash)) {
        window.history.pushState(null, '', shownHash || '#/');
        return;
      }
      shownHash = hash;
      setRoute((r) => ({ ...next, visit: r.visit }));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a');
      const href = a?.getAttribute('href');
      if (!a || !href) return;
      // 아직 목적지가 없는 자리표시 링크(href="#")는 주소를 바꾸지 않게 막습니다.
      // (빈 해시는 "메인으로 돌아가기"로 해석되므로)
      if (href === '#') {
        e.preventDefault();
        return;
      }
      // 보고 있는 페이지와 같은 주소(예: 상세 페이지의 "같이 사면 좋은 제품")는 해시가 바뀌지 않아 이동이 없으므로,
      // 새 페이지를 연 것처럼 맨 위에서 처음 상태로 다시 엽니다. 새 탭 · 새 창 열기는 브라우저에 맡깁니다.
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
      if (href !== window.location.hash) return;
      const next = parse(href);
      if (!next) return;
      e.preventDefault();
      setRoute((r) => ({ ...next, visit: r.visit + 1 }));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    // 이동 막기(작성 중인 신청서 등) — 다른 페이지로 가는 링크를 누르면 페이지가 확인을 먼저 받습니다.
    const onGuardClick = (e: MouseEvent) => {
      if (!guard || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      const raw = a?.getAttribute('href');
      // 로고(./)는 메인(#/)으로 가는 링크로 봅니다.
      const href = raw === './' ? '#/' : raw;
      if (!a || !href || href === '#' || !href.startsWith('#') || a.target) return;
      if (parse(href) && guard(href)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('hashchange', onChange);
    document.addEventListener('click', onClick);
    window.addEventListener('click', onGuardClick, true);
    return () => {
      window.removeEventListener('hashchange', onChange);
      document.removeEventListener('click', onClick);
      window.removeEventListener('click', onGuardClick, true);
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

/**
 * 이동 막기 — 함수가 true를 돌려주면 그 이동을 멈춥니다(페이지가 확인 모달을 띄운 뒤 force로 다시 이동).
 * 한 번에 하나만 둡니다. 해제는 null.
 */
let guard: ((href: string) => boolean) | null = null;
export const setNavigationGuard = (fn: ((href: string) => boolean) | null) => {
  guard = fn;
};
/** 화면에 보이는 페이지의 주소 — 이동을 막을 때 되돌아갈 곳 */
let shownHash = typeof window === 'undefined' ? '' : window.location.hash;
/** force 이동 — 바로 다음 주소 변경은 이동 막기를 건너뜁니다. */
let skipGuard = false;

/** 페이지 이동 — force면 이동 막기를 건너뜁니다. replace면 방문 기록을 남기지 않고 지금 주소를 바꿉니다. */
export const navigate = (href: string, { force = false, replace = false }: { force?: boolean; replace?: boolean } = {}) => {
  if (!force && guard && guard(href)) return;
  const hash = href.startsWith('#') ? href : `#${href}`;
  if (hash === window.location.hash) return;
  skipGuard = force;
  if (replace) window.location.replace(hash);
  else window.location.hash = hash.slice(1);
};
