import type { Product } from '../../data/products';
import { Thumbnail } from './Thumbnail';
import './ProductCard.css';

/**
 * 브라이트몰 Library — Card (상품)
 *  - vertical  : 200 폭, 썸네일 200 (카드 가장자리까지 꽉 참)
 *  - horizontal: 썸네일 120 + 텍스트
 *  - rank      : 좌상단 44 스퀘어클 순위 배지
 */
type Props = {
  product: Product;
  layout?: 'vertical' | 'horizontal';
  rank?: number;
  borderedThumb?: boolean;
};

export function ProductCard({ product, layout = 'vertical', rank, borderedThumb = false }: Props) {
  const { name, image, price, href = '#' } = product;
  return (
    <a href={href} className={`product-card product-card--${layout}`}>
      <div className="product-card__media">
        <Thumbnail src={image} alt="" variant={image ? 'image' : 'skeleton'} bordered={borderedThumb} className="product-card__thumb" />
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
