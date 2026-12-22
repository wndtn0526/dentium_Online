import { Button } from './Button';
import { Icon } from './Icon';
import './Pagination.css';

/**
 * 브라이트몰 Library — Pagination · Variant=Pages · Size=md
 *  처음 · 이전 · 쪽 번호(최대 10) · 다음 · 마지막. 현재 쪽은 Button Secondary · MD, 나머지는 Ghost · MD (간격 2)
 *  더 갈 수 없는 화살표는 Core/Accent Muted 색으로 흐리게(비활성)
 */
const WINDOW = 10;

export function Pagination({ page, total, onChange, label = '페이지' }: { page: number; total: number; onChange: (p: number) => void; label?: string }) {
  if (total <= 1) return null;
  const start = Math.floor((page - 1) / WINDOW) * WINDOW + 1;
  const pages = Array.from({ length: Math.min(WINDOW, total - start + 1) }, (_, i) => start + i);
  const go = (p: number) => onChange(Math.min(total, Math.max(1, p)));

  return (
    <nav className="ds-pagination" aria-label={label}>
      <button type="button" className="ds-pagination__arrow" aria-label="첫 페이지" disabled={page === 1} onClick={() => go(1)}>
        <Icon name="chevrons-left" />
      </button>
      <button type="button" className="ds-pagination__arrow" aria-label="이전 페이지" disabled={page === 1} onClick={() => go(page - 1)}>
        <Icon name="chevron-left" />
      </button>
      {pages.map((p) => (
        <Button key={p} variant={p === page ? 'secondary' : 'ghost'} size="md" aria-current={p === page ? 'page' : undefined} onClick={() => go(p)}>
          {p}
        </Button>
      ))}
      <button type="button" className="ds-pagination__arrow" aria-label="다음 페이지" disabled={page === total} onClick={() => go(page + 1)}>
        <Icon name="chevron-right" />
      </button>
      <button type="button" className="ds-pagination__arrow" aria-label="마지막 페이지" disabled={page === total} onClick={() => go(total)}>
        <Icon name="chevrons-right" />
      </button>
    </nav>
  );
}
