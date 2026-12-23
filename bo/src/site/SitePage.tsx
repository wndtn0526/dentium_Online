import { Breadcrumbs } from '../../../src/components/ui/Breadcrumbs';
import { Tabs } from '../../../src/components/ui/Tabs';
import { href, go } from '../router';
import { SITE_TABS, type SiteTab } from './siteData';
import { BannerTab } from './BannerTab';
import { BestTab, ExcludedPage } from './BestTab';
import { ManualsTab, PicksTab } from './PicksTab';
import { LinesTab } from './LinesTab';
import { NewTab } from './NewTab';
import { PromosTab } from './PromosTab';
import { NoticesTab } from './NoticesTab';
import './site.css';

/**
 * 사이트 관리 — Figma 3465:8227
 *  content body 위 48 · 오른쪽 48 · 왼쪽 0(LNB에 붙음)
 *  머리(왼쪽 40): 브레드크럼(홈 › 사이트 관리) · 제목 "사이트 관리" — 간격 24 — Tabs / TabList(lg · hasDivider · 왼쪽 40 · 탭 간격 2)
 *  배너 · BEST는 디자인 시안(3509:48286 · 3562:34348), 나머지 탭은 와이어프레임을 DS 컴포넌트로 옮겼습니다.
 */
export function SitePage({ tab, excluded }: { tab: SiteTab; excluded: boolean }) {
  if (excluded) return <ExcludedPage />;
  return (
    <div className="bo-site">
      <div className="bo-site__top">
        <div className="bo-head bo-site__head">
          <Breadcrumbs separator="chevron" items={[{ label: '홈', href: href.home }, { label: '사이트 관리' }]} />
          <div className="bo-head__row">
            <h1 className="bo-head__title t-h1">사이트 관리</h1>
          </div>
        </div>
        <div className="bo-site__tabs">
          <Tabs tabs={SITE_TABS} value={tab} onChange={(id) => go(href.site(id as SiteTab))} label="사이트 관리 메뉴" idPrefix="site" />
        </div>
      </div>
      <div className="bo-site__panel" role="tabpanel" id="site-panel" aria-labelledby={`site-tab-${tab}`}>
        {tab === 'banner' && <BannerTab />}
        {tab === 'best' && <BestTab />}
        {tab === 'picks' && <PicksTab />}
        {tab === 'manuals' && <ManualsTab />}
        {tab === 'lines' && <LinesTab />}
        {tab === 'new' && <NewTab />}
        {tab === 'promos' && <PromosTab />}
        {tab === 'notices' && <NoticesTab />}
      </div>
    </div>
  );
}
