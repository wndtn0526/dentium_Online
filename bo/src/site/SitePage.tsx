import { Breadcrumbs } from '../../../src/components/ui/Breadcrumbs';
import { Tabs } from '../../../src/components/ui/Tabs';
import { href, go } from '../router';
import { toast } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Switch } from '../ui/controls';
import { setSite, SITE_TABS, useSite, type SiteSection, type SiteTab } from './siteData';
import { BannerTab } from './BannerTab';
import { BestTab, ExcludedPanel } from './BestTab';
import { LinesTab } from './LinesTab';
import { NewTab } from './NewTab';
import { NoticesTab } from './NoticesTab';
import { ManualsTab, PicksTab } from './PicksTab';
import { PromosTab } from './PromosTab';
import './site.css';

/**
 * 사이트 관리 — Figma 3465:8227
 *  content body 위 48 · 오른쪽 48 · 왼쪽 0(LNB에 붙음)
 *  머리(왼쪽 40): 브레드크럼(홈 › 사이트 관리) · 제목 — 간격 24 — Tabs / TabList(lg · hasDivider · 왼쪽 40 · 탭 간격 2)
 *  머리 오른쪽 '사이트에 표시' — 구역 전체를 켜고 끕니다(바로 반영). 배너 · BEST에는 없습니다.
 *  배너 3509:48286 · BEST 3562:34348(제외한 제품 3601:49561) · 추천 제품 3601:51111 · 사용설명서 3636:68705
 *  주력 라인 3639:96498 · 신제품 3819:28571 · 기획전 40000075:23758 · 안내 문구 40000075:38790
 */
const SECTION_NAME: Record<SiteSection, string> = {
  picks: '이번 주 추천 제품을', manuals: '사용설명서를', lines: '주력 라인을', new: '신제품을', promos: '기획전을', notices: '안내 문구를',
};

export function SitePage({ tab, excluded }: { tab: SiteTab; excluded: boolean }) {
  const excludedCount = useSite((s) => s.excluded.length);
  const shown = useSite((s) => s.shown);
  const section = tab === 'banner' || tab === 'best' ? null : tab;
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
            {section && (
              <Switch
                label="사이트에 표시"
                checked={shown[section]}
                onChange={(v) => {
                  setSite((s) => ({ shown: { ...s.shown, [section]: v } }));
                  toast(`${SECTION_NAME[section]} 사이트${v ? '에 다시 보여요' : '에서 숨겼어요'}`);
                }}
              />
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
        {tab === 'lines' && <LinesTab />}
        {tab === 'new' && <NewTab />}
        {tab === 'promos' && <PromosTab />}
        {tab === 'notices' && <NoticesTab />}
      </div>
    </div>
  );
}
