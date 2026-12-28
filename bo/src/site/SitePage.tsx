import { useRef } from 'react';
import { Breadcrumbs } from '../../../src/components/ui/Breadcrumbs';
import { Button } from '../../../src/components/ui/Button';
import { Tabs } from '../../../src/components/ui/Tabs';
import { href, go } from '../router';
import { BoIcon } from '../ui/BoIcon';
import { SITE_TABS, useSite, type SiteTab } from './siteData';
import { BannerTab } from './BannerTab';
import { BestTab, ExcludedPanel } from './BestTab';
import { LinesTab } from './LinesTab';
import { ManualsTab, PicksTab } from './PicksTab';
import './site.css';

/**
 * 사이트 관리 — Figma 3465:8227
 *  content body 위 48 · 오른쪽 48 · 왼쪽 0(LNB에 붙음)
 *  머리(왼쪽 40): 브레드크럼(홈 › 사이트 관리) · 제목 — 간격 24 — Tabs / TabList(lg · hasDivider · 왼쪽 40 · 탭 간격 2)
 *  디자인 시안: 배너 3509:48286 · BEST 3562:34348(제외한 제품 3601:49561) · 추천 제품 3601:51111 · 사용설명서 3636:68705 · 주력 라인 3639:96498(머리 오른쪽에도 '저장하기')
 *  신제품 · 기획전 · 안내 문구는 확정된 디자인이 없어 비워 둡니다(와이어프레임은 옮기지 않음).
 */
export function SitePage({ tab, excluded }: { tab: SiteTab; excluded: boolean }) {
  const excludedCount = useSite((s) => s.excluded.length);
  const saveLine = useRef<() => void>(() => {});
  return (
    <div className="bo-site">
      <div className="bo-site__top">
        <div className="bo-head bo-site__head">
          <Breadcrumbs separator="chevron" items={[{ label: '홈', href: href.home }, { label: '사이트 관리' }]} />
          <div className="bo-head__row">
            {excluded ? (
              <h1 className="bo-head__title t-h1">
                <a className="bo-site__back" href={href.site('best')} aria-label="BEST로 돌아가기">
                  <BoIcon name="chevron-left" size={24} strokeWidth={2.33} />
                </a>
                제외한 제품 {excludedCount}개
              </h1>
            ) : (
              <h1 className="bo-head__title t-h1">사이트 관리</h1>
            )}
            {tab === 'lines' && (
              <Button variant="primary" size="md" onClick={() => saveLine.current()}>
                저장하기
              </Button>
            )}
          </div>
        </div>
        <div className="bo-tabs bo-site__tabs">
          <Tabs tabs={SITE_TABS} value={tab} onChange={(id) => go(href.site(id as SiteTab))} label="사이트 관리 메뉴" idPrefix="site" />
        </div>
      </div>
      <div className="bo-site__panel" role="tabpanel" id="site-panel" aria-labelledby={`site-tab-${tab}`}>
        {tab === 'banner' && <BannerTab />}
        {tab === 'best' && (excluded ? <ExcludedPanel /> : <BestTab />)}
        {tab === 'picks' && <PicksTab />}
        {tab === 'manuals' && <ManualsTab />}
        {tab === 'lines' && <LinesTab saveRef={saveLine} />}
      </div>
    </div>
  );
}
