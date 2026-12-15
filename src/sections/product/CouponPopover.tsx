import { useEffect, useRef } from 'react';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import type { Coupon } from '../../data/productDetail';
import { won } from '../../data/productDetail';
import './CouponPopover.css';

/** none: 받기 전 · error: 방금 실패 · success: 방금 받음 · received: 이미 받음(받기완료) */
export type CouponState = 'none' | 'error' | 'success' | 'received';

/**
 * 쿠폰받기 Popover — Figma 2785:7553
 *  480 · Core/Background Surface · Border/Default · Elevation/High · radius Page(28) · 패딩 24 · 간격 24
 *  - 머리: "쿠폰 받기" H3 · 닫기 IconButton 28 · 상품명 Body Text/Secondary
 *  - 쿠폰 카드: Border/Default · radius 12 · 패딩 16 — 할인율 H3 Primary/600 · 이름 H3 · 조건 Supporting
 *    버튼 Secondary · MD(38) · H5 "쿠폰받기", 받은 쿠폰은 Disabled "받기완료"
 *  - 받음: 바깥 Component/Input Ring/Success · 카드 Status/Success 테두리 + 링 · "쿠폰을 받았어요."
 *  - 실패: 바깥 Status/Error Muted · 카드 Status/Error 테두리 + 링 · "쿠폰을 받지 못했어요. 다시 시도해주세요."
 */
export function CouponPopover({
  productName,
  coupons,
  states,
  onReceive,
  onClose,
}: {
  productName: string;
  coupons: Coupon[];
  states: Record<string, CouponState>;
  onReceive: (id: string) => void;
  onClose: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus(), []);

  return (
    <div className="coupon-pop" role="dialog" aria-labelledby="coupon-pop-title">
      <div className="coupon-pop__head">
        <div className="coupon-pop__title-row">
          <h2 id="coupon-pop-title" ref={titleRef} tabIndex={-1} className="coupon-pop__title t-h3">
            쿠폰 받기
          </h2>
          <Button size="sm" iconOnly className="icon-btn-28" aria-label="쿠폰 받기 닫기" icon={<Icon name="x" size={18} />} onClick={onClose} />
        </div>
        <p className="coupon-pop__product t-body">{productName}</p>
      </div>

      <ul className="coupon-pop__list">
        {coupons.map((c) => {
          const state = states[c.id] ?? 'none';
          const got = state === 'success' || state === 'received';
          return (
            <li key={c.id} className={`coupon-pop__item is-${state}`}>
              <div className="coupon-card">
                <div className="coupon-card__text">
                  <p className="coupon-card__rate t-h3">{c.rate}% 할인</p>
                  <p className="coupon-card__name t-h3">{c.name}</p>
                  <p className="coupon-card__meta t-supporting">
                    {c.minAmount ? <span>{won(c.minAmount)} 이상 구매 시</span> : null}
                    <span>{c.until}까지</span>
                  </p>
                </div>
                <Button variant="secondary" size="md" textStyle="t-h5" disabled={got} onClick={() => onReceive(c.id)}>
                  {got ? '받기완료' : '쿠폰받기'}
                </Button>
              </div>
              {state === 'success' && (
                <p className="coupon-pop__status t-supporting" role="status">
                  <Icon name="circle-check" size={16} />
                  쿠폰을 받았어요.
                </p>
              )}
              {state === 'error' && (
                <p className="coupon-pop__status t-supporting" role="alert">
                  <Icon name="circle-alert" size={16} />
                  쿠폰을 받지 못했어요. 다시 시도해주세요.
                </p>
              )}
            </li>
          );
        })}
      </ul>

      <p className="coupon-pop__foot t-supporting">받은 쿠폰은 마이페이지 → 쿠폰함에서 볼 수 있어요.</p>
    </div>
  );
}
