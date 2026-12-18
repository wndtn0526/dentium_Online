import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import type { ProductDetail } from '../../data/productDetail';
import { monthOrders, won } from '../../data/productDetail';
import './HistoryModal.css';

type Cursor = { year: number; month: number };

/**
 * 이전 구매이력 모달 — Figma 2946:37386
 *  840 · radius Page(28) · Elevation/High · 패딩 24 · 간격 32 · 뒤 배경 딤 · 블러
 *  - 머리: "이전 구매이력" H3 · 닫기 IconButton 28 · 상품명 Body Text/Secondary
 *  - 연월(Label) 앞뒤로 이전 · 다음 달(Ghost Icon Only 28) / 오른쪽 "총 N개 · 금액" Label
 *  - 표: Border/Default · radius 12 · 머리 칸 40(Core/Background Muted · 패딩 10/14 · H5 Text/Secondary) · 행 40 Supporting
 */
export function HistoryModal({
  product,
  cursor,
  canPrev,
  canNext,
  onMove,
  onClose,
}: {
  product: ProductDetail;
  cursor: Cursor;
  canPrev: boolean;
  canNext: boolean;
  onMove: (step: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const orders = monthOrders(product, cursor.year, cursor.month);
  const qty = orders.reduce((s, o) => s + o.qty, 0);
  const amount = orders.reduce((s, o) => s + o.amount, 0);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      // 모달 안에서만 Tab 이동
      if (e.key === 'Tab' && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), [href], [tabindex="0"]');
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div className="history-modal">
      <button type="button" className="history-modal__dim" aria-label="이전 구매이력 닫기" tabIndex={-1} onClick={onClose} />
      <div ref={dialogRef} className="history-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="history-modal-title" tabIndex={-1}>
        <div className="history-modal__head">
          <div className="history-modal__title-row">
            <h2 id="history-modal-title" className="history-modal__title t-h3">
              이전 구매이력
            </h2>
            <Button size="sm" iconOnly className="icon-btn-28" aria-label="닫기" icon={<Icon name="x" size={18} />} onClick={onClose} />
          </div>
          <p className="history-modal__product t-body">{product.name}</p>
        </div>

        <div className="history-modal__body">
          <div className="history-modal__bar">
            <div className="history-modal__month">
              <Button size="sm" iconOnly className="icon-btn-28" aria-label="이전 달" disabled={!canPrev} icon={<Icon name="chevron-left" size={18} />} onClick={() => onMove(-1)} />
              <p className="t-label" aria-live="polite">
                {cursor.year}년 {cursor.month}월
              </p>
              <Button size="sm" iconOnly className="icon-btn-28" aria-label="다음 달" disabled={!canNext} icon={<Icon name="chevron-right" size={18} />} onClick={() => onMove(1)} />
            </div>
            <p className="history-modal__sum t-label">
              <span>총 {qty}개</span>
              <span>{won(amount)}</span>
            </p>
          </div>

          <div className="history-modal__table-wrap" tabIndex={0} aria-label="주문 목록 (가로로 스크롤)">
            <table className="history-modal__table">
              <caption className="sr-only">
                {cursor.year}년 {cursor.month}월 주문 목록
              </caption>
              <thead>
                <tr className="t-h5">
                  <th scope="col">주문일</th>
                  <th scope="col">주문번호</th>
                  <th scope="col">보험코드</th>
                  <th scope="col">품목코드</th>
                  <th scope="col">규격</th>
                  <th scope="col" className="is-num">
                    수량
                  </th>
                  <th scope="col" className="is-num">
                    구매금액
                  </th>
                </tr>
              </thead>
              <tbody className="t-supporting">
                {orders.length > 0 ? (
                  orders.map((o) => (
                    <tr key={o.orderNo}>
                      <td>{o.date}</td>
                      <td>{o.orderNo}</td>
                      <td>{o.insurance}</td>
                      <td>{o.item}</td>
                      <td>{o.spec}</td>
                      <td className="is-num">{o.qty}</td>
                      <td className="is-num">{won(o.amount)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="history-modal__empty">
                      이 달에는 구매 이력이 없어요.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
