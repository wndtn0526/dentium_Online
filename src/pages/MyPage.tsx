import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { DateRangeInput, type DateRangeValue } from '../components/ui/DatePicker';
import { Divider } from '../components/ui/Divider';
import { Icon } from '../components/ui/Icon';
import { MenuPanel, SideNavItem } from '../components/ui/SideNav';
import { SortMenu } from '../components/ui/SortMenu';
import { Thumbnail } from '../components/ui/Thumbnail';
import { Token, TokenButton } from '../components/ui/Token';
import {
  dotDate,
  filterOrders,
  member,
  myNav,
  orderSortOptions,
  orderStatuses,
  orders,
  payments,
  periodOptions,
  periodRange,
  statusOf,
  won,
  type Order,
  type OrderSort,
  type OrderStatus,
  type Payment,
  type PeriodId,
} from '../data/mypage';
import { useDismiss } from '../hooks/useDismiss';
import { demoProductHref, mypageHref } from '../router';
import { useDocumentTitle } from './listing';
import './MyPage.css';

/**
 * 마이페이지 첫 화면 · 주문내역 — Figma MY-01 (1012:12624)
 *  - Body: Background/Wash On Web · 위아래 16 · 1280 안에 사이드 3컬럼(308) + 본문 9컬럼(956), 간격 16
 *  - 카드: Core/Background Surface · Border/Default 1 · Radius/Container
 *  - 사이드: 회원 카드(인사말 · Selector sm · 보유 선수금) · Divider strong(좌우 16) · SideNavSection 3개(제목 H5 · Text/Disabled) · 로그아웃(Footer Zone)
 *  - 본문: 주문 현황 카드 · 기간 필터 카드 · 주문 목록 카드(GroupHeader + TableCell Balanced 행)
 */
export function MyPage() {
  useDocumentTitle('주문내역');
  const [period, setPeriod] = useState<PeriodId | null>('1m');
  const [range, setRange] = useState<DateRangeValue>(() => periodRange('1m'));
  const [draft, setDraft] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');
  const [payment, setPayment] = useState<Payment | 'all'>('all');
  const [sort, setSort] = useState<OrderSort>('latest');

  const list = filterOrders({ from: range.from, to: range.to, q, status, payment, sort });
  const counts = Object.fromEntries(orderStatuses.map((s) => [s.id, orders.filter((o) => o.status === s.id).length])) as Record<OrderStatus, number>;

  return (
    <main className="mypage">
      <div className="container mypage__layout">
        <MySideMenu />

        <div className="mypage__main">
          {/* 주문 현황 */}
          <section className="mypage-card mypage-status" aria-labelledby="mypage-title">
            <h1 className="mypage__heading t-h3" id="mypage-title">
              주문내역
            </h1>
            <div className="mypage-status__row">
              {orderStatuses.map((s, i) => (
                <StatusStep key={s.id} before={i === 0 ? null : i === orderStatuses.length - 1 ? 'divider' : 'chevron'}>
                  <button
                    type="button"
                    className="mypage-status__item"
                    aria-pressed={status === s.id}
                    aria-label={`${s.label} ${counts[s.id]}건 — 목록에서 ${s.label}만 보기`}
                    onClick={() => setStatus((cur) => (cur === s.id ? 'all' : s.id))}
                  >
                    <span className={`mypage-status__count t-h1 ${counts[s.id] === 0 ? 'is-zero' : ''}`}>{counts[s.id]}</span>
                    <span className="mypage-status__label t-body">{s.label}</span>
                  </button>
                </StatusStep>
              ))}
            </div>
          </section>

          {/* 기간 · 검색 */}
          <section className="mypage-card mypage-filter" aria-label="주문 검색">
            <div className="mypage-filter__periods" role="group" aria-label="조회 기간">
              {periodOptions.map((p) => (
                <Button
                  key={p.id}
                  variant="secondary"
                  size="md"
                  selected={period === p.id}
                  aria-pressed={period === p.id}
                  onClick={() => {
                    setPeriod(p.id);
                    setRange(periodRange(p.id));
                  }}
                >
                  {p.label}
                </Button>
              ))}
            </div>
            <DateRangeInput
              value={range}
              onChange={(v) => {
                setRange(v);
                setPeriod(null);
              }}
            />
            <form
              className="mypage-filter__search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                setQ(draft);
              }}
            >
              <label className="power-search">
                <Icon name="search" className="power-search__icon" />
                <span className="sr-only">주문번호 및 제품명</span>
                <input type="search" className="t-body" placeholder="주문번호 및 제품명" value={draft} onChange={(e) => setDraft(e.target.value)} />
              </label>
              <Button variant="primary" size="md" type="submit">
                검색하기
              </Button>
            </form>
          </section>

          {/* 주문 목록 */}
          <section className="mypage-card mypage-orders" aria-labelledby="mypage-orders-count">
            <h2 className="mypage__heading mypage-orders__count t-h3" id="mypage-orders-count" aria-live="polite">
              총 {list.length}건
            </h2>
            <div className="mypage-orders__body">
              <div className="mypage-orders__tools">
                <div className="mypage-orders__filters">
                  <FilterToken
                    label="상태"
                    options={orderStatuses.map((s) => ({ id: s.id, label: s.label }))}
                    value={status}
                    onChange={setStatus}
                  />
                  <FilterToken label="결제방식" options={payments} value={payment} onChange={setPayment} />
                </div>
                <SortMenu variant="ghost" size="sm" options={orderSortOptions} value={sort} onChange={setSort} />
              </div>
              {list.length > 0 ? (
                <div className="mypage-orders__groups">
                  {list.map((o) => (
                    <OrderGroup key={o.no} order={o} />
                  ))}
                </div>
              ) : (
                <p className="mypage-orders__empty t-body">조건에 맞는 주문이 없어요.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

/** 사이드 메뉴 — 회원 카드 · 메뉴 · 로그아웃 */
function MySideMenu() {
  const [pkg, setPkg] = useState(member.packages[0]);
  return (
    <aside className="mypage-card mypage-side" aria-label="마이페이지">
      <div className="mypage-side__top">
        <div className="mypage-member">
          <div className="mypage-member__head">
            <p className="mypage-member__hello">
              <span className="t-h5">안녕하세요!</span>
              <span className="t-h3">{member.name} 님</span>
            </p>
            {/* Selector · size sm — 라이브러리 최신 값(Element/Small · Spacing/1 · 2 · Body)을 따릅니다. */}
            <label className="ds-selector">
              <span className="ds-selector__label t-h5">보유 패키지</span>
              <span className="ds-selector__trigger">
                <select className="t-body" value={pkg} onChange={(e) => setPkg(e.target.value)}>
                  {member.packages.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
                <Icon name="chevron-down" className="ds-selector__chevron" />
              </span>
            </label>
          </div>
          <div className="mypage-member__prepaid">
            <Badge tone="gray">보유 선수금</Badge>
            <p className="mypage-member__amount t-h4">{member.prepaid}</p>
          </div>
        </div>
        <Divider tone="emphasized" className="mypage-side__divider" />
        <nav className="mypage-side__nav" aria-label="마이페이지 메뉴">
          {myNav.map((sec, i) => (
            <div className="mypage-side__section" key={sec.title}>
              <p className="ds-snav-section mypage-side__title t-h5" id={`mypage-nav-${i}`}>
                {sec.title}
              </p>
              <ul aria-labelledby={`mypage-nav-${i}`}>
                {sec.items.map((item) => {
                  const current = item === '주문내역';
                  return (
                    <li key={item}>
                      <SideNavItem
                        label={item}
                        labelStyle="t-body"
                        tone="blue"
                        selected={current}
                        href={current ? mypageHref : '#'}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mypage-side__footer">
        <SideNavItem label="로그아웃" labelStyle="t-body" start={<Icon name="log-out" strokeWidth={1.6} />} href="#" />
      </div>
    </aside>
  );
}

/** 주문 현황 한 칸 — 앞에 화살표(단계) 또는 구분선(취소완료) */
function StatusStep({ before, children }: { before: 'chevron' | 'divider' | null; children: ReactNode }) {
  return (
    <>
      {before === 'chevron' && <Icon name="chevron-right" className="mypage-status__arrow" />}
      {before === 'divider' && <span className="mypage-status__divider" aria-hidden />}
      {children}
    </>
  );
}

/** 상태 · 결제방식 필터 — Token(Default · MD) + 값(14 Bold) + chevron-down 16, 누르면 panelContent 목록 */
function FilterToken<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T | 'all';
  onChange: (v: T | 'all') => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);
  const all = [{ id: 'all' as const, label: '전체' }, ...options];
  const current = all.find((o) => o.id === value)?.label ?? '전체';

  return (
    <div className="filter-token" ref={rootRef}>
      <TokenButton
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${label}: ${current}`}
        onClick={() => setOpen((v) => !v)}
        endIcon={
          <span className="filter-token__end">
            <span className="filter-token__value">{current}</span>
            <Icon name="chevron-down" size={16} />
          </span>
        }
      >
        {label}
      </TokenButton>
      {open && (
        <MenuPanel className="filter-token__panel">
          <ul aria-label={label}>
            {all.map((o) => (
              <li key={o.id}>
                <SideNavItem
                  label={o.label}
                  labelStyle="t-supporting"
                  tone="brand"
                  selected={o.id === value}
                  aria-pressed={o.id === value}
                  onClick={() => {
                    onChange(o.id);
                    close();
                  }}
                />
              </li>
            ))}
          </ul>
        </MenuPanel>
      )}
    </div>
  );
}

/** 주문 한 건 — GroupHeader(Background/Wash On Web · 높이 40) + 상품 행 */
function OrderGroup({ order }: { order: Order }) {
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const status = statusOf(order.status);
  const rowsId = `order-${order.no}`;

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(t);
  }, [copied]);

  return (
    <section className="order-group" aria-label={`${dotDate(order.date)} 주문`}>
      <div className="order-group__head">
        <div className="order-group__info">
          <button type="button" className="order-group__toggle" aria-expanded={open} aria-controls={rowsId} onClick={() => setOpen((v) => !v)}>
            <Icon name={open ? 'chevron-down' : 'chevron-right'} size={16} />
            <span className="order-group__date t-h5">{dotDate(order.date)}</span>
            <Badge tone="info">
              <span className="sr-only">상품 </span>
              {order.items.length}
              <span className="sr-only">개</span>
            </Badge>
          </button>
          <p className="order-group__meta t-supporting">
            <span>{status.label}</span>
            <span aria-hidden>·</span>
            <span>주문번호</span>
            <span className="order-group__no">
              {order.no}
              <button
                type="button"
                className="order-group__copy"
                aria-label={copied ? '주문번호를 복사했어요' : '주문번호 복사'}
                onClick={() => {
                  void navigator.clipboard?.writeText(order.no).then(() => setCopied(true), () => setCopied(false));
                }}
              >
                <Icon name={copied ? 'check' : 'copy'} size={14} />
              </button>
            </span>
          </p>
        </div>
        <a href="#" className="order-group__detail t-supporting">
          주문상세
        </a>
      </div>
      {open && (
        <ul className="order-group__rows" id={rowsId}>
          {order.items.map((it) => {
            const s = statusOf(order.status);
            return (
              <li className="order-row" key={it.name + it.option}>
                <a className="order-row__cell order-row__product" href={demoProductHref}>
                  <Thumbnail src={it.image} alt="" bordered className="order-row__thumb" />
                  <span className="order-row__names">
                    <span className="order-row__name t-body">{it.name}</span>
                    <span className="order-row__option t-supporting">{it.option}</span>
                  </span>
                </a>
                <span className="order-row__cell order-row__brand t-body">
                  <span className="sr-only">브랜드 </span>
                  {it.brand}
                </span>
                <span className="order-row__cell order-row__status">
                  <Token tone={s.tone}>{s.label}</Token>
                </span>
                <span className="order-row__cell order-row__date t-body">{dotDate(it.date)}</span>
                <span className="order-row__cell order-row__qty t-body">
                  <span className="sr-only">수량 </span>
                  {it.qty}개
                </span>
                <span className="order-row__cell order-row__price t-body">
                  <span className="sr-only">금액 </span>
                  {won(it.price)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
