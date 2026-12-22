import { useCallback, useState } from 'react';
import type { ProductDetail } from '../../data/productDetail';
import { HistoryModal } from './HistoryModal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import './PurchaseHistory.css';

/**
 * 이전 구매내역 · B안 월 칸 한 줄 (Figma 2946:33726) — 테두리 없는 칸, 1~6월 / 7~12월 두 줄(줄 사이 8)
 *  - 이전 · 다음 달: Ghost Button(Icon Only) — 이력이 없는 달 밖으로는 Disabled
 *  - 머리: 연월 Label · 구매 수 H4 · 안내 Body Text/Secondary
 *  - 달 이름 줄 28: Body · Text/Secondary — 선택한 달은 Badge(Blue · Pill, 글자 Body)
 *  - 구매 수 줄 40: Large Text · Text/Primary (구매 없는 달은 "-")
 *  - 달을 누르면 그 달을 고르고, 구매가 있으면 이전 구매이력 모달(Figma 2946:37386)을 엽니다. "전체 내역 보기"도 같은 모달.
 */
const HALVES = [
  Array.from({ length: 6 }, (_, i) => i + 1),
  Array.from({ length: 6 }, (_, i) => i + 7),
];

export function PurchaseHistory({ product }: { product: ProductDetail }) {
  const data = product.purchaseHistory;
  const [cursor, setCursor] = useState(data.latest);
  const [modal, setModal] = useState(false);
  const closeModal = useCallback(() => setModal(false), []);
  const years = Object.keys(data.counts).map(Number);
  const first = { year: Math.min(...years), month: 1 };
  const counts = data.counts[cursor.year] ?? Array<number | null>(12).fill(null);
  const count = counts[cursor.month - 1];

  const key = (c: { year: number; month: number }) => c.year * 12 + (c.month - 1);
  const move = (step: number) =>
    setCursor((c) => {
      const k = key(c) + step;
      return { year: Math.floor(k / 12), month: (k % 12) + 1 };
    });
  const atFirst = key(cursor) <= key(first);
  const atLatest = key(cursor) >= key(data.latest);

  return (
    <section className="history" aria-label="이전 구매내역">
      <div className="history__head">
        <div className="history__controls">
          <Button
            size="md"
            iconOnly
            className="history__nav"
            aria-label="이전 달"
            disabled={atFirst}
            icon={<img src="assets/product/month-prev.svg" alt="" width={12} height={12} />}
            onClick={() => move(-1)}
          />
          <p className="t-label history__month" aria-live="polite">
            {cursor.year}년 {cursor.month}월
          </p>
          <Button
            size="md"
            iconOnly
            className="history__nav"
            aria-label="다음 달"
            disabled={atLatest}
            icon={<img src="assets/product/month-next.svg" alt="" width={12} height={12} />}
            onClick={() => move(1)}
          />
        </div>
        {count ? (
          <p className="history__summary">
            <span className="t-h4">{count}개</span>
            <span className="t-body history__muted">최근 구매 이력이에요.</span>
          </p>
        ) : (
          <p className="t-body history__muted">이 달에는 구매 이력이 없어요.</p>
        )}
      </div>

      <table className="history__table">
        <caption className="sr-only">{cursor.year}년 월별 구매 수</caption>
        {HALVES.map((months) => (
          <tbody key={months[0]}>
            <tr>
              {months.map((m) => (
                <th
                  key={m}
                  id={`history-m${m}`}
                  scope="col"
                  className="t-body"
                  aria-current={m === cursor.month ? 'date' : undefined}
                >
                  <button
                    type="button"
                    className="history__th"
                    aria-label={`${cursor.year}년 ${m}월${counts[m - 1] ? ` 구매 ${counts[m - 1]}개 · 주문 목록 보기` : ' 구매 없음'}`}
                    onClick={() => {
                      setCursor({ year: cursor.year, month: m });
                      if (counts[m - 1]) setModal(true);
                    }}
                  >
                    {m === cursor.month ? <Badge tone="blue">{m}월</Badge> : `${m}월`}
                  </button>
                </th>
              ))}
            </tr>
            <tr>
              {months.map((m) => {
                const c = counts[m - 1];
                return c ? (
                  <td key={m} headers={`history-m${m}`} className="t-large">
                    {c}
                  </td>
                ) : (
                  <td key={m} headers={`history-m${m}`} className="t-large is-empty">
                    <span aria-hidden>-</span>
                    <span className="sr-only">없음</span>
                  </td>
                );
              })}
            </tr>
          </tbody>
        ))}
      </table>

      <div className="history__foot">
        <p className="t-supporting history__muted">최근 구매 {data.lastPurchase}</p>
        <button type="button" className="history__all t-supporting" aria-haspopup="dialog" onClick={() => setModal(true)}>
          전체 내역 보기
          <img src="assets/product/chevron-right-16.svg" alt="" width={16} height={16} />
        </button>
      </div>
      {modal && <HistoryModal product={product} cursor={cursor} canPrev={!atFirst} canNext={!atLatest} onMove={move} onClose={closeModal} />}
    </section>
  );
}
