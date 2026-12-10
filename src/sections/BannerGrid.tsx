import { Thumbnail } from '../components/ui/Thumbnail';
import './BannerGrid.css';

/** 배너 그리드 — 12컬럼: [3 · 3 · 6] / [6 · 3 · 3] · 높이 260 · Thumbnail Placeholder */
const rows = [
  [3, 3, 6],
  [6, 3, 3],
];

export function BannerGrid() {
  return (
    <section className="banner-grid" aria-label="기획전 배너">
      <div className="container banner-grid__rows">
        {rows.map((row, r) => (
          <div key={r} className="grid">
            {row.map((span, i) => (
              <a key={i} href="#" className={`col-span-${span}`} aria-label={`기획전 배너 ${r * 3 + i + 1}`}>
                <Thumbnail variant="placeholder" className="banner-grid__item" />
              </a>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
