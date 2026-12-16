import { Thumbnail } from '../components/ui/Thumbnail';
import './BannerGrid.css';

/** 배너 그리드 — 12컬럼: [3 · 3 · 6] / [6 · 3 · 3] · 높이 260 · Thumbnail (State=Image) */
type Banner = { span: 3 | 6; src: string; alt: string };

const B = 'assets/banners';
const rows: Banner[][] = [
  [
    { span: 3, src: `${B}/car-lease.jpg`, alt: '치과의사 전용 차량 리스 렌탈' },
    { span: 3, src: `${B}/travel-deal.jpg`, alt: '덴티움몰 고객 전용 여행 특가' },
    { span: 6, src: `${B}/all-in-one-seminar.jpg`, alt: 'All in One 세미나 2026. 12. 12 (토) 15:00 ~ 18:30, 덴티움 지식산업센터 15층 대강당' },
  ],
  [
    { span: 6, src: `${B}/time-sale.jpg`, alt: '타임 세일 — 특가 종료까지 6일 23시 59분 58초, 거즈 (사과) (2 x 2 inch) 26,000원 → 25,000원' },
    { span: 3, src: `${B}/card-installment.jpg`, alt: '덴티움몰 고객 특별 혜택 카드 무이자' },
    { span: 3, src: `${B}/notice.jpg`, alt: '브라이트몰 공지사항' },
  ],
];

export function BannerGrid() {
  return (
    <section className="banner-grid" aria-label="기획전 배너">
      <div className="container banner-grid__rows">
        {rows.map((row, r) => (
          <div key={r} className="grid">
            {row.map((b) => (
              <a key={b.src} href="#" className={`banner-grid__link col-span-${b.span}`}>
                <Thumbnail
                  src={b.src}
                  alt={b.alt}
                  className={`banner-grid__item${b.span === 6 ? ' banner-grid__item--wide' : ''}`}
                />
              </a>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
