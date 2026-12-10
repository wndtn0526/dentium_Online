import { useEffect, useRef, useState } from 'react';
import type { PurchaseHistory as History } from '../../data/productDetail';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import './PurchaseHistory.css';

/**
 * 이전 구매내역 · B안 (월 칸 한 줄)
 *  - 이전 · 다음 달: Ghost Button(Icon Only) — 이력이 없는 달 밖으로는 Disabled
 *  - 선택한 달: 머리 칸에 Badge(Neutral · Pill)
 *  - 구매 없는 달은 "-" (Text/Disabled)
 */
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export function PurchaseHistory({ data }: { data: History }) {
  const [cursor, setCursor] = useState(data.latest);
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
  // 표가 가로로 스크롤되는 좁은 화면: 선택한 달이 보이도록 맞춥니다.
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scrollRef.current;
    const th = box?.querySelector<HTMLElement>('th[aria-current]');
    if (!box || !th) return;
    const left = th.offsetLeft;
    const right = left + th.offsetWidth;
    if (left < box.scrollLeft) box.scrollLeft = left;
    else if (right > box.scrollLeft + box.clientWidth) box.scrollLeft = right - box.clientWidth;
  }, [cursor]);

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
            <span className="t-h5">{count}개</span>
            <span className="t-supporting history__muted">최근 구매 이력이에요.</span>
          </p>
        ) : (
          <p className="t-supporting history__muted">이 달에는 구매 이력이 없어요.</p>
        )}
      </div>

      <div className="history__table-box">
        <div className="history__scroll" ref={scrollRef}>
          <table className="history__table">
            <caption className="sr-only">{cursor.year}년 월별 구매 수</caption>
            <thead>
              <tr>
                {MONTHS.map((m) => (
                  <th key={m} scope="col" className="t-h5" aria-current={m === cursor.month ? 'date' : undefined}>
                    <span className="history__th">{m === cursor.month ? <Badge tone="gray">{m}월</Badge> : `${m}월`}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {counts.map((c, i) =>
                  c ? (
                    <td key={i} className="t-h5">
                      {c}
                    </td>
                  ) : (
                    <td key={i} className="t-h5 is-empty">
                      <span aria-hidden>-</span>
                      <span className="sr-only">없음</span>
                    </td>
                  ),
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="history__foot">
        <p className="t-supporting history__muted">최근 구매 {data.lastPurchase}</p>
        <a className="history__all t-supporting" href="#">
          전체 내역 보기
          <img src="assets/product/chevron-right-16.svg" alt="" width={16} height={16} />
        </a>
      </div>
    </section>
  );
}
