import { useCallback, useRef, useState } from 'react';
import type { ProductDetail } from '../../data/productDetail';
import { couponDiscount, couponEligible, insuranceCode, itemCode, salePrice, specLabel, won } from '../../data/productDetail';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Token } from '../../components/ui/Token';
import { Divider } from '../../components/ui/Divider';
import { MenuPanel } from '../../components/ui/SideNav';
import { useDismiss } from '../../hooks/useDismiss';
import { CouponPopover, type CouponState } from './CouponPopover';
import './ProductInfo.css';

/** Figma 시나리오(2785:7553) — 주소 쿼리로 확인: ?soldout · ?pkg=none · ?couponfail */
export type PdpScenario = { soldOut: boolean; noHistory?: boolean; noPackage: boolean; couponFail: boolean };

type Item = { diameter: string; length: string; qty: number };

const MAX_QTY = 999;
const chevronDown = <img src="assets/product/chevron-down-12.svg" alt="" width={12} height={12} />;

/**
 * 상품 정보 · 규격 선택 · 선택 상품 · 예상결제금액 (오른쪽 724)
 *  - 규격 버튼: Secondary · SM · 라벨 H5 — 선택된 값은 Focused 베리언트(2px Core/Accent 테두리)
 *  - 처음에는 아무 규격도 고르지 않은 상태(Figma 2946:33704) — Length는 Diameter를 고르기 전까지 Disabled,
 *    제품정보의 보험코드는 안내 문구, 선택 상품은 빈 상태, 금액은 모두 0원
 *  - 선택 상품 가격 칸은 정가 × 수량 — 합계의 "총 제품 금액"과 같은 기준
 *  - Diameter와 Length가 모두 정해지면 그 조합을 선택 상품에 담습니다(이미 담긴 조합은 그대로).
 *  - 장바구니: Secondary · LG / 구매하기: Primary · LG — Figma처럼 담긴 상품이 없어도 기본 상태
 *  - 패키지가: "임플란트 PKG ▾" 토큰을 누르면 소비자가 · 패키지가 panelContent(Elevation/High). 패키지가 없으면 소비자가만 + "소비자가" 토큰
 *  - 쿠폰: 쿠폰받기 Popover에서 받은 쿠폰이 "쿠폰" 블록에 나오고, 한 번에 하나를 적용합니다(판매가 합계 기준).
 *  - 품절: 제목 옆 Red 토큰 · 규격 버튼 Disabled · 선택 상품 · 금액 대신 대체상품 · 장바구니 / 구매하기 Disabled
 */
export function ProductInfo({ product, scenario }: { product: ProductDetail; scenario: PdpScenario }) {
  const { diameters, lengths } = product.options;
  const { soldOut, noPackage, couponFail } = scenario;
  const sale = noPackage ? product.listPrice : salePrice(product);
  const discount = product.listPrice - sale;

  // ---------- 쿠폰 ----------
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponStates, setCouponStates] = useState<Record<string, CouponState>>({});
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const failedOnce = useRef(new Set<string>());
  const couponRef = useRef<HTMLDivElement>(null);
  const closeCoupon = useCallback(() => {
    setCouponOpen(false);
    // 닫으면 "받았어요" · "받지 못했어요" 안내는 지우고, 받은 쿠폰은 받기완료로 남깁니다.
    setCouponStates((prev) => Object.fromEntries(Object.entries(prev).map(([id, st]) => [id, st === 'success' || st === 'received' ? 'received' : 'none'])));
  }, []);
  useDismiss(couponRef, couponOpen, closeCoupon);
  const receive = (id: string) => {
    if (couponFail && !failedOnce.current.has(id)) {
      failedOnce.current.add(id);
      setCouponStates((prev) => ({ ...prev, [id]: 'error' }));
      return;
    }
    setCouponStates((prev) => ({ ...prev, [id]: 'success' }));
  };
  const held = product.coupons.filter((c) => couponStates[c.id] === 'success' || couponStates[c.id] === 'received');

  const [diameter, setDiameter] = useState<string | null>(null);
  const [length, setLength] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);

  const add = (d: string, l: string) =>
    setItems((prev) => (prev.some((i) => i.diameter === d && i.length === l) ? prev : [...prev, { diameter: d, length: l, qty: 1 }]));
  const pickDiameter = (d: string) => {
    setDiameter(d);
    if (length) add(d, length);
  };
  const pickLength = (l: string) => {
    setLength(l);
    if (diameter) add(diameter, l);
  };
  const setQty = (target: Item, qty: number) =>
    setItems((prev) => prev.map((i) => (i === target ? { ...i, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : i)));
  const remove = (target: Item) => setItems((prev) => prev.filter((i) => i !== target));

  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const saleTotal = sale * totalQty;
  const applied = held.find((c) => c.id === appliedId && couponEligible(c, saleTotal));
  const couponOff = applied ? couponDiscount(applied, saleTotal) : 0;

  return (
    <div className="pdp-info">
      {/* ---------- 상품 요약 · 제품정보 · 규격 선택 ---------- */}
      <div className="pdp-info__top">
        <div className="pdp-info__head">
          <div className="pdp-info__title-group">
            <div className="pdp-info__row">
              <Token tone="green" size="md">
                {product.brand}
              </Token>
              <div className="pdp-info__actions">
                <button type="button" className="pdp-info__icon-btn" aria-label="공유하기">
                  <img src="assets/product/share-2.svg" alt="" width={20} height={20} />
                </button>
                <button type="button" className="pdp-info__icon-btn" aria-label="관심 상품">
                  <img src="assets/product/heart.svg" alt="" width={20} height={20} />
                </button>
              </div>
            </div>
            <div className="pdp-info__row pdp-info__row--name" ref={couponRef}>
              <div className="pdp-info__name-wrap">
                <h1 className="pdp-info__name t-h1">{product.name}</h1>
                {soldOut && (
                  <Token tone="red" size="md">
                    품절
                  </Token>
                )}
              </div>
              <Button
                size="md"
                icon={<img src="assets/product/download.svg" alt="" width={16} height={16} />}
                active={couponOpen}
                aria-haspopup="dialog"
                aria-expanded={couponOpen}
                onClick={() => (couponOpen ? closeCoupon() : setCouponOpen(true))}
              >
                쿠폰받기
              </Button>
              {couponOpen && <CouponPopover productName={product.name} coupons={product.coupons} states={couponStates} onReceive={receive} onClose={closeCoupon} />}
            </div>
          </div>

          {noPackage ? (
            <div className="pdp-price">
              <div className="pdp-price__row">
                <p className="pdp-price__sale">
                  <span className="sr-only">소비자가 </span>
                  <strong className="t-h1">{product.listPrice.toLocaleString('ko-KR')}</strong>
                  <span className="pdp-price__unit t-h4">원</span>
                </p>
                <Token tone="default" size="md">
                  소비자가
                </Token>
              </div>
            </div>
          ) : (
            <div className="pdp-price">
              <s className="pdp-price__list t-h4">
                <span className="sr-only">정가 </span>
                {won(product.listPrice)}
              </s>
              <div className="pdp-price__row">
                <p className="pdp-price__sale">
                  <span className="pdp-price__rate t-h1">{product.discountRate}%</span>
                  <span className="sr-only"> 할인 판매가 </span>
                  <strong className="t-h1">{sale.toLocaleString('ko-KR')}</strong>
                  <span className="pdp-price__unit t-h4">원</span>
                </p>
                <PackageToken label={product.promotion} listPrice={product.listPrice} packagePrice={sale} />
              </div>
            </div>
          )}
        </div>

        <section className="pdp-info__section" aria-labelledby="pdp-info-title">
          <h2 id="pdp-info-title" className="pdp-info__heading t-h3">
            제품정보
          </h2>
          <dl className="pdp-info__list">
            {product.info.map((r) => (
              <div key={r.label} className="pdp-info__item">
                <dt className="pdp-info__label t-body">{r.label}</dt>
                <dd className="pdp-info__value t-body">{r.value}</dd>
              </div>
            ))}
            {/* 보험코드는 규격마다 달라 Diameter · Length를 모두 고른 뒤에 표시합니다. */}
            <div className="pdp-info__item">
              <dt className="pdp-info__label t-body">보험코드</dt>
              {diameter && length ? (
                <dd className="pdp-info__value t-body">{insuranceCode(diameter, length)}</dd>
              ) : (
                <dd className="pdp-info__value pdp-info__value--muted t-body">규격을 고르면 표시됩니다.</dd>
              )}
            </div>
          </dl>
        </section>

        <Divider />

        <section className="pdp-info__section" aria-labelledby="pdp-spec-title">
          <h2 id="pdp-spec-title" className="pdp-info__heading t-h3">
            규격 선택
          </h2>
          <div className="pdp-spec">
            <div className="pdp-spec__row" role="group" aria-labelledby="pdp-spec-diameter">
              <p id="pdp-spec-diameter" className="pdp-spec__label t-body">
                Diameter(Ø)
              </p>
              <div className="pdp-spec__options">
                {diameters.map((d) => (
                  <Button
                    key={d}
                    variant="secondary"
                    size="sm"
                    textStyle="t-h5"
                    selected={d === diameter}
                    aria-pressed={d === diameter}
                    disabled={soldOut}
                    onClick={() => pickDiameter(d)}
                  >
                    Ø {d}
                  </Button>
                ))}
              </div>
            </div>
            <div className="pdp-spec__row" role="group" aria-labelledby="pdp-spec-length">
              <p id="pdp-spec-length" className="pdp-spec__label t-body">
                Length(mm)
              </p>
              <div className="pdp-spec__options">
                {lengths.map((l) => (
                  <Button
                    key={l}
                    variant="secondary"
                    size="sm"
                    textStyle="t-h5"
                    selected={l === length}
                    aria-pressed={l === length}
                    disabled={soldOut || !diameter}
                    onClick={() => pickLength(l)}
                  >
                    {l}mm
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {soldOut ? (
        <Substitute product={product} noHistory={scenario.noHistory} />
      ) : (
        <>
      {/* ---------- 선택 상품 ---------- */}
      <section className="pdp-selected" aria-labelledby="pdp-selected-title">
        <h2 id="pdp-selected-title" className="pdp-info__heading t-h3">
          선택 상품
        </h2>

        <div className="sel-table" role="table" aria-labelledby="pdp-selected-title">
          <div className="sel-table__row sel-table__row--head" role="row">
            <span className="sel-table__cell t-h5" role="columnheader">
              품목코드
            </span>
            <span className="sel-table__cell sel-table__cell--ins t-h5" role="columnheader">
              보험코드
            </span>
            <span className="sel-table__cell sel-table__cell--spec t-h5" role="columnheader">
              규격
            </span>
            <span className="sel-table__cell t-h5" role="columnheader">
              수량
            </span>
            <span className="sel-table__cell t-h5" role="columnheader">
              가격
            </span>
            <span className="sel-table__cell t-h5" role="columnheader">
              삭제
            </span>
          </div>

          {items.length > 0 ? (
            items.map((it) => {
              const spec = specLabel(it.diameter, it.length);
              return (
                <div key={`${it.diameter}-${it.length}`} className="sel-table__row" role="row">
                  <span className="sel-table__cell sel-table__cell--code t-supporting" role="cell">
                    {itemCode(it.diameter, it.length)}
                    {/* 모바일: 규격 칸을 접고 품목코드 아래에 표시 */}
                    <span className="sel-table__spec-inline" aria-hidden>
                      {spec}
                    </span>
                  </span>
                  <span className="sel-table__cell sel-table__cell--ins t-supporting" role="cell">
                    {insuranceCode(it.diameter, it.length)}
                  </span>
                  <span className="sel-table__cell sel-table__cell--spec t-supporting" role="cell">
                    {spec}
                  </span>
                  <span className="sel-table__cell sel-table__cell--qty t-supporting" role="cell">
                    <button
                      type="button"
                      className="sel-table__icon-btn"
                      aria-label={`${spec} 수량 줄이기`}
                      disabled={it.qty <= 1}
                      onClick={() => setQty(it, it.qty - 1)}
                    >
                      <img src="assets/product/minus.svg" alt="" width={12} height={12} />
                    </button>
                    <span className="sel-table__qty" aria-live="polite">
                      <span className="sr-only">수량 </span>
                      {it.qty}
                    </span>
                    <button
                      type="button"
                      className="sel-table__icon-btn"
                      aria-label={`${spec} 수량 늘리기`}
                      disabled={it.qty >= MAX_QTY}
                      onClick={() => setQty(it, it.qty + 1)}
                    >
                      <img src="assets/product/plus.svg" alt="" width={12} height={12} />
                    </button>
                  </span>
                  <span className="sel-table__cell t-supporting" role="cell">
                    {won(product.listPrice * it.qty)}
                  </span>
                  <span className="sel-table__cell sel-table__cell--del" role="cell">
                    <button type="button" className="sel-table__icon-btn" aria-label={`${spec} 삭제`} onClick={() => remove(it)}>
                      <img src="assets/product/x.svg" alt="" width={16} height={16} />
                    </button>
                  </span>
                </div>
              );
            })
          ) : (
            <div className="sel-table__row sel-table__row--empty" role="row">
              <span className="sel-table__cell t-supporting" role="cell">
                선택된 제품이 없어요.
              </span>
            </div>
          )}
        </div>

        <dl className="pdp-totals">
          <div className="pdp-totals__row">
            <dt className="pdp-totals__label t-h3">총 제품 금액</dt>
            <dd className="pdp-info__value t-h3">{won(product.listPrice * totalQty)}</dd>
          </div>
          <div className="pdp-totals__row">
            <dt className="pdp-totals__label t-h3">총 할인 금액</dt>
            <dd className="pdp-info__value t-h3">
              {discount * totalQty + couponOff > 0 ? '-' : ''}
              {won(discount * totalQty + couponOff)}
            </dd>
          </div>
        </dl>
      </section>

      {/* ---------- 쿠폰 (받은 쿠폰이 있을 때) ---------- */}
      {held.length > 0 && (
        <section className="pdp-coupons" aria-labelledby="pdp-coupons-title">
          <h2 id="pdp-coupons-title" className="pdp-info__heading t-h3">
            쿠폰
          </h2>
          <ul className="pdp-coupons__list">
            {held.map((c) => {
              const isApplied = applied?.id === c.id;
              const eligible = couponEligible(c, saleTotal);
              return (
                <li key={c.id} className={`pdp-coupon ${isApplied ? 'is-applied' : ''}`}>
                  <div className="pdp-coupon__text">
                    <p className="pdp-coupon__title">
                      <span className="t-h4">{c.name}</span>
                      {isApplied && <Badge tone="success">적용 중</Badge>}
                    </p>
                    <p className="pdp-coupon__meta t-supporting">
                      <span>
                        {c.minAmount ? `${won(c.minAmount)} 이상 구매 시 ` : ''}
                        {c.rate}% 할인
                      </span>
                      <span>{c.until}까지</span>
                    </p>
                  </div>
                  <div className="pdp-coupon__end">
                    {isApplied && <strong className="pdp-coupon__amount t-h4">-{won(couponOff)}</strong>}
                    <Button
                      variant="secondary"
                      size="md"
                      textStyle="t-h5"
                      selected={isApplied}
                      disabled={!isApplied && !eligible}
                      aria-pressed={isApplied}
                      onClick={() => setAppliedId(isApplied ? null : c.id)}
                    >
                      {isApplied ? '적용 해제' : '쿠폰 적용'}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
        </>
      )}

      {/* ---------- 예상결제금액 ---------- */}
      <section className="pdp-checkout" aria-labelledby={soldOut ? undefined : 'pdp-checkout-title'} aria-label={soldOut ? '구매' : undefined}>
        {!soldOut && (
        <div className="pdp-checkout__sum">
          <h2 id="pdp-checkout-title" className="pdp-checkout__title t-h1">
            예상결제금액
          </h2>
          <p className="pdp-checkout__amount">
            <span className="pdp-checkout__qty t-label">총 수량 {totalQty}개</span>
            <span className="pdp-checkout__price">
              <strong className="t-h1">{(saleTotal - couponOff).toLocaleString('ko-KR')}</strong>
              <span className="pdp-checkout__unit t-h4">원</span>
            </span>
          </p>
        </div>
        )}
        <div className="pdp-checkout__actions">
          <Button variant="secondary" disabled={soldOut}>
            장바구니
          </Button>
          <Button variant="primary" disabled={soldOut}>
            구매하기
          </Button>
        </div>
      </section>
    </div>
  );
}

/**
 * 가격 옆 프로모션 토큰 — 누르면 panelContent(210 · Elevation/High · radius 14 · 패딩 10)
 *  소비자가(Text/Secondary) / 임플란트PKG(Primary/700 · 금액 H5) (Figma 2946:35972)
 */
function PackageToken({ label, listPrice, packagePrice }: { label: string; listPrice: number; packagePrice: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  return (
    <div className="pdp-pkg" ref={ref}>
      <button
        type="button"
        className={`ds-token ds-token--default ds-token--md t-supporting pdp-pkg__toggle ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls="pdp-pkg-panel"
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        {chevronDown}
      </button>
      {open && (
        <MenuPanel id="pdp-pkg-panel" elevation="high" className="pdp-pkg__panel">
          <dl>
            <div className="pdp-pkg__row t-supporting">
              <dt>소비자가</dt>
              <dd>{won(listPrice)}</dd>
            </div>
            <div className="pdp-pkg__row pdp-pkg__row--pkg t-supporting">
              <dt>{label.replace(/\s+/g, '')}</dt>
              <dd className="t-h5">{won(packagePrice)}</dd>
            </div>
          </dl>
        </MenuPanel>
      )}
    </div>
  );
}

/**
 * 품절 — 대체상품 카드 (Figma 2946:35975): Surface · Border/Default · Elevation/Medium · radius 12 · 패딩 16 · 간격 24
 * 노출 로직(메모 3288:65855): 이전에 구매한 비슷한 제품이 있으면 그 제품, 없으면 같은 카테고리의 관련 제품을 같은 줄 모양으로 나열합니다.
 */
function Substitute({ product, noHistory = false }: { product: ProductDetail; noHistory?: boolean }) {
  const { purchased, related } = product.substitute;
  const items = !noHistory && purchased ? [purchased] : related;
  return (
    <section className="pdp-sub" aria-labelledby="pdp-sub-title">
      <div className="pdp-sub__card">
        <div className="pdp-sub__head">
          <h2 id="pdp-sub-title" className="pdp-info__heading t-h3">
            대체상품
          </h2>
          <p className="pdp-sub__desc t-body">품절된 제품 대신 구매할 수 있는 제품이에요.</p>
        </div>
        <ul className="pdp-sub__items">
          {items.map((sub) => (
            <li key={`${sub.brand}-${sub.name}`} className="pdp-sub__item">
              <img className="pdp-sub__thumb" src={sub.image} alt="" width={76} height={76} />
              <div className="pdp-sub__text">
                <p className="pdp-sub__brand t-body">{sub.brand}</p>
                <p className="pdp-sub__name t-label">{sub.name}</p>
                <p className="pdp-sub__price t-body">{sub.price}</p>
              </div>
              <a className="xds-button xds-button--primary xds-button--sm" href={sub.href} aria-label={`${sub.brand} ${sub.name} 제품 보기`}>
                <span className="xds-button__label t-label">제품 보기</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
