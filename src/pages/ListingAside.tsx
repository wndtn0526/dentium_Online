import { useState, type ReactNode } from 'react';
import { Divider } from '../components/ui/Divider';
import { Icon } from '../components/ui/Icon';
import { SideNavHeader } from '../components/ui/SideNav';
import { MEDIA, useMediaQuery } from '../hooks/useMediaQuery';

/**
 * 목록 왼쪽 사이드바(Children 200) — SideNavSection 머리 · Divider · 항목
 * 태블릿 이하에서는 목록 위 접이식 상자: 머리를 누르면 항목이 펼쳐집니다.
 */
export function ListingAside({ title, subtitle, children, resetKey }: { title: ReactNode; subtitle: ReactNode; children: ReactNode; resetKey: string }) {
  const tablet = useMediaQuery(MEDIA.tablet);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const open = openKey === resetKey; // 다른 카테고리로 옮기면 다시 접힘

  return (
    <aside className={`listing__aside ${open ? 'is-open' : ''}`} aria-labelledby="listing-aside-title">
      {tablet ? (
        <button
          type="button"
          className="listing__aside-head"
          aria-expanded={open}
          aria-controls="listing-aside-list"
          onClick={() => setOpenKey(open ? null : resetKey)}
        >
          <SideNavHeader id="listing-aside-title" title={title} subtitle={subtitle} />
          <Icon name={open ? 'chevron-up' : 'chevron-down'} className="listing__aside-chevron" />
        </button>
      ) : (
        <SideNavHeader id="listing-aside-title" title={title} subtitle={subtitle} />
      )}
      <Divider className="listing__aside-divider" />
      <ul id="listing-aside-list" className="listing__aside-list">
        {children}
      </ul>
    </aside>
  );
}
