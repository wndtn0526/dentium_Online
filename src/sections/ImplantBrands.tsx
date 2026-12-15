import { implantBrands } from '../data/products';
import { ProductCard } from '../components/ui/ProductCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { CarouselRail, RailNav, useRail } from '../components/ui/CarouselRail';
import './ImplantBrands.css';

/** 10번의 공정 — 브랜드 4열(각 4컬럼 = 416) · 그라데이션 헤더 카드 + 가로형 상품 카드 5개 */
export function ImplantBrands() {
  const rail = useRail();
  return (
    <section className="brands" aria-labelledby="brands-title">
      <div className="container brands__inner">
        <SectionHeader
          id="brands-title"
          title={
            <>
              {/* Figma: 앞 두 줄은 H1 Regular, "덴티움 임플란트"만 SemiBold */}
              <span className="brands__lead">
                10번의 공정,
                <br />
                10번의 전수검사{' '}
              </span>
              덴티움 임플란트
            </>
          }
          description="원자재부터 멸균까지 10단계 공정, 덴티움은 공정마다 빠짐없이 검사합니다."
          // Figma 3138:27349: 두 줄 제목의 윗선에 맞춘 이전 / 다음
          action={<RailNav rail={rail} label="임플란트 브랜드" />}
        />
        <CarouselRail label="임플란트 브랜드" nav="none" rail={rail}>
          {implantBrands.map((b) => (
            <div key={b.id} className="brands__col">
              <a
                href="#"
                className="brands__head"
                style={{ backgroundImage: `linear-gradient(98.75deg, ${b.gradient[0]} 0%, ${b.gradient[1]} 100%)` }}
              >
                <span className="brands__title">
                  <span className="t-h2">{b.name}</span>
                  <span className="t-h5">{b.tagline}</span>
                </span>
                <span className="brands__desc t-supporting">{b.description}</span>
              </a>
              <div className="brands__list">
                {b.products.map((p) => (
                  <ProductCard key={p.id} product={p} layout="horizontal" />
                ))}
              </div>
            </div>
          ))}
        </CarouselRail>
      </div>
    </section>
  );
}
