import { useEffect, useState } from 'react';
import type { Crumb } from '../components/ui/Breadcrumbs';
import { categoryPath, nodeHref, siblings } from '../data/catalog';

/** 덴티움몰 / 1Depth ▾ / 2Depth ▾ / … — 각 단계는 같은 단계 카테고리로 옮겨 가는 셀렉트 */
export function categoryCrumbs(categoryId: string, lastLabel?: string): Crumb[] {
  const path = categoryPath(categoryId);
  return [
    { label: '덴티움몰', href: './' },
    ...path.map((node, i) => ({
      label: i === path.length - 1 && lastLabel ? lastLabel : node.label,
      href: nodeHref(node),
      options: siblings(node).map((s) => ({ label: s.label, href: nodeHref(s), selected: s.id === node.id })),
    })),
  ];
}

/** 페이지 제목(document.title) */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} | 브라이트몰`;
    return () => {
      document.title = prev;
    };
  }, [title]);
}

/** 목록이 바뀌면 1쪽으로 */
export function usePage(resetKey: string) {
  const [state, setState] = useState({ key: resetKey, page: 1 });
  const page = state.key === resetKey ? state.page : 1;
  const setPage = (p: number) => {
    setState({ key: resetKey, page: p });
  };
  return [page, setPage] as const;
}

/** 쪽을 넘기면 목록 머리로 스크롤 */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 96;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}
