import { useRef, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { ProductCard } from '../components/ui/ProductCard';
import { Tabs } from '../components/ui/Tabs';
import { formatPeriod } from '../data/events';
import { promotionStatus, promotionTabs, type PromotionDetail } from '../data/promotion';
import { eventsHref } from '../router';
import { MEDIA, useMediaQuery } from '../hooks/useMediaQuery';
import { useDocumentTitle } from './listing';
import './PromotionPage.css';

/**
 * 프로모션 상세 — Figma 3248:14303
 *  - Body: 위 56 · 아래 120 / 본문 블록 간격 48
 *  - 상단(간격 48): 브레드크럼 · 히어로(정보 592 | 56 | 대표 이미지 632 × 316)
 *      정보(간격 24): 배지(진행 중 Green · D-n Red) + 제목 H1 + 소개 Body(간격 8) / 이벤트 기간(라벨 92 · 16) / 버튼(Primary LG + 공유 Secondary LG Icon Only, 간격 8)
 *  - 프로모션 상품(간격 24): 제목 H2 + 안내 Body(간격 8) · 탭(TabList lg, 개수 배지 Neutral) · 상품 카드 6개(200, 간격 16)
 *  - 이벤트 상세 이미지(1280 × 1280, 목업 자리)
 */
export function PromotionPage({ promo }: { promo: PromotionDetail }) {
  const { event } = promo;
  useDocumentTitle(event.title);
  const status = promotionStatus(event);
  const tabs = promotionTabs(promo.products);
  const [tab, setTab] = useState('all');
  // 데스크톱은 Figma 카드(200, 썸네일 200) 한 줄, 태블릿 이하는 칸 폭을 채우는 격자 카드
  const tablet = useMediaQuery(MEDIA.tablet);
  const [copied, setCopied] = useState(false);
  const productsRef = useRef<HTMLElement>(null);
  const list = tab === 'all' ? promo.products : promo.products.filter((p) => p.group === tab);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* 클립보드를 쓸 수 없는 환경 — 무시 */
    }
  };

  return (
    <main className="promo-page">
      <div className="container promo">
        <div className="promo__top">
          {/* Figma: 덴티움몰 / 이벤트(현재) */}
          <Breadcrumbs items={[{ label: '덴티움몰', href: '#/' }, { label: '이벤트', href: eventsHref }]} />
          <div className="promo-hero">
            <div className="promo-hero__info">
              <div className="promo-hero__head">
                <div className="promo-badges">
                  {status.ended ? (
                    <Badge tone="gray">종료</Badge>
                  ) : (
                    <>
                      <Badge tone="green">진행 중</Badge>
                      <Badge tone="red">{status.dday}</Badge>
                    </>
                  )}
                </div>
                <div className="promo-hero__title">
                  <h1 className="t-h1">{event.title}</h1>
                  <p className="t-body promo-muted promo-hero__summary">{promo.summary}</p>
                </div>
              </div>
              <dl className="promo-hero__period">
                <dt className="t-body promo-muted">이벤트 기간</dt>
                <dd className="t-body">{formatPeriod(event)}</dd>
              </dl>
              <div className="promo-hero__actions">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => {
                    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    productsRef.current?.focus({ preventScroll: true });
                  }}
                >
                  프로모션 상품 보기
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  iconOnly
                  icon={<Icon name={copied ? 'check' : 'share-2'} />}
                  aria-label={copied ? '링크를 복사했어요' : '이벤트 링크 공유'}
                  onClick={share}
                />
              </div>
            </div>
            <div className="promo-hero__image">
              <img src={event.image} alt={event.title} />
            </div>
          </div>
        </div>

        <section className="promo-products" ref={productsRef} tabIndex={-1} aria-labelledby="promo-products-title">
          <div className="promo-products__head">
            <h2 className="t-h2" id="promo-products-title">
              프로모션 상품
            </h2>
            <p className="t-body promo-muted">이벤트 기간 동안 할인된 가격으로 만나보세요.</p>
          </div>
          <div className="promo-products__tabs">
            <Tabs label="프로모션 상품 묶음" idPrefix="promo" tabs={tabs} value={tab} onChange={setTab} countTone="neutral" />
          </div>
          <ul className="promo-products__list" id="promo-panel" role="tabpanel" aria-labelledby={`promo-tab-${tab}`}>
            {list.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} layout={tablet ? 'grid' : 'vertical'} />
              </li>
            ))}
          </ul>
        </section>

        <div className="promo-placeholder">
          <span className="t-body">이벤트 상세 페이지</span>
        </div>
      </div>
    </main>
  );
}
