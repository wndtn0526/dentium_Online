import { useState } from 'react';
import type { ProductImage } from '../../data/productDetail';
import { Thumbnail } from '../../components/ui/Thumbnail';
import './ProductGallery.css';

/**
 * 상품 이미지 — 대표 이미지(5컬럼 524) + 썸네일 5개(각 92)
 *  - 이전 · 다음: 스쿼클 버튼(이미지 세로 중앙, 좌우 24)
 *  - 확대: 우하단 24 · 32px 아이콘
 *  - 선택된 썸네일: Primary/500 테두리 + Elevation/Medium (Figma "Thumbnail · 선택")
 *  Thumbnail · 스쿼클에는 호버 베리언트가 없어 상태 스타일을 두지 않습니다.
 */
export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const current = images[index];
  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  return (
    <section className="pdp-gallery" aria-label="상품 이미지">
      <div className="pdp-gallery__main">
        <Thumbnail src={current.src} alt={current.alt} bordered className="pdp-gallery__image" />
        {count > 1 && (
          <>
            <button type="button" className="pdp-gallery__nav pdp-gallery__nav--prev" aria-label="이전 이미지" onClick={() => go(-1)}>
              <img src="assets/product/squircle-prev.svg" alt="" />
            </button>
            <button type="button" className="pdp-gallery__nav pdp-gallery__nav--next" aria-label="다음 이미지" onClick={() => go(1)}>
              <img src="assets/product/squircle-next.svg" alt="" />
            </button>
          </>
        )}
        <a className="pdp-gallery__zoom" href={current.src} target="_blank" rel="noreferrer" aria-label="이미지 크게 보기">
          <img src="assets/product/zoom-in.svg" alt="" width={32} height={32} />
        </a>
      </div>

      <ul className="pdp-gallery__thumbs">
        {images.map((im, i) => (
          <li key={i}>
            <button
              type="button"
              className={`pdp-gallery__thumb ${i === index ? 'is-selected' : ''}`}
              aria-label={`${i + 1}번째 이미지 보기`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
            >
              <Thumbnail src={im.src} bordered />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
