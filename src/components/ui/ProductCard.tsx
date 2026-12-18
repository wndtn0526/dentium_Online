import type { Product } from '../../data/products';
import { Thumbnail } from './Thumbnail';
import { demoProductHref } from '../../router';
import './ProductCard.css';

/**
 * 브라이트몰 Library — Card (상품)
 *  - vertical  : 200 폭, 썸네일 200 (카드 가장자리까지 꽉 참)
 *  - horizontal: 썸네일 120 + 텍스트
 *  - grid      : 칸 폭을 채움 · 썸네일 정사각 · 순위 배지 24 (RankBadge, 썸네일 좌상단 Spacing/2)
 *  - rank      : 좌상단 44 스퀘어클 순위 배지
 */
type Props = {
  product: Product;
  /** grid — 상품 목록 · 검색 결과: 칸 폭을 채우는 카드(Figma Card compact · 썸네일 = 카드 안쪽 폭) */
  layout?: 'vertical' | 'horizontal' | 'grid';
  rank?: number;
  borderedThumb?: boolean;
};

export function ProductCard({ product, layout = 'vertical', rank, borderedThumb = false }: Props) {
  // 목업: 상세 시안이 하나뿐이라 모든 상품 카드는 SuperLine Ⅱ Fixture 상세로 갑니다.
  const { name, image, price, href = demoProductHref } = product;
  return (
    <a href={href} className={`product-card product-card--${layout}`}>
      <div className="product-card__media">
        <Thumbnail src={image} alt="" variant={image ? 'image' : 'placeholder'} bordered={borderedThumb} className="product-card__thumb" />
        {rank !== undefined && (
          <span className="product-card__rank t-label" style={{ backgroundImage: `url(assets/popular/rank-${Math.min(rank, 4)}.svg)` }}>
            {rank}
          </span>
        )}
      </div>
      <div className="product-card__info">
        <p className="product-card__name t-h3">{name}</p>
        <div className="product-card__price t-body">
          {price.original ? (
            <>
              <s className="product-card__original">
                <span className="sr-only">정가 </span>
                {price.original}
              </s>
              <span className="product-card__sale">
                <span className="product-card__discount">
                  <span className="sr-only">할인율 </span>
                  {price.discount}
                </span>
                <span className="product-card__final">{price.final}</span>
              </span>
            </>
          ) : (
            <span className="product-card__final">{price.final}</span>
          )}
        </div>
      </div>
    </a>
  );
}
