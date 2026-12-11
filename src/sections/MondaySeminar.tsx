import { featuredVideo, pastVideos } from '../data/home';
import { mondaySeminarProducts } from '../data/products';
import { ProductCard } from '../components/ui/ProductCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { MoreLink } from '../components/ui/MoreLink';
import { CarouselRail } from '../components/ui/CarouselRail';
import './MondaySeminar.css';

/** 피처섹션 · 덴티움 먼데이 세미나 — 영상(8컬럼) + 관련 상품(4컬럼) / 지난 세미나 캐러셀 */
export function MondaySeminar() {
  return (
    <section className="monday" aria-labelledby="monday-title">
      <div className="container monday__inner">
        <SectionHeader id="monday-title" title="덴티움 먼데이 세미나" description="매주 월요일, 덴티움 임상 세미나를 영상으로 만나요." />

        <div className="monday__body">
          <div className="grid monday__feature">
            <article className="col-span-8 monday__video">
              <a href="#" className="monday__player" aria-label={`${featuredVideo.title} 재생`}>
                <img className="monday__poster" src={featuredVideo.image} alt="" loading="lazy" />
                <span className="monday__dim" aria-hidden />
                <span className="monday__play" aria-hidden>
                  <img src="assets/monday/play.svg" alt="" />
                </span>
                <span className="media-badge monday__duration t-supporting">{featuredVideo.duration}</span>
              </a>
              <div className="monday__caption">
                <h3 className="t-h2 monday__video-title">{featuredVideo.title}</h3>
                <dl className="monday__meta t-body">
                  {featuredVideo.meta.map((m) => (
                    <div key={m.label}>
                      <dt>{m.label}</dt>
                      <dd>{m.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>

            <aside className="col-span-4 monday__aside" aria-label="세미나에서 본 제품">
              <div className="monday__promo">
                <p className="t-h2">세미나에서 본 제품, 바로 주문하기</p>
                <p className="t-label">이 영상에서 소개한 제품을 모았어요.</p>
              </div>
              <div className="monday__products">
                {mondaySeminarProducts.map((p) => (
                  <ProductCard key={p.id} product={p} layout="horizontal" borderedThumb />
                ))}
              </div>
            </aside>
          </div>

          <div className="monday__past">
            <div className="monday__past-head">
              <h3 className="t-h2 monday__past-title">지난 세미나</h3>
              <MoreLink />
            </div>
            {/* 다음 버튼: 썸네일(173) 세로 중앙 */}
            <CarouselRail label="지난 세미나" buttonCenter={86.5}>
              {pastVideos.map((v) => (
                <a key={v.id} href="#" className="video-card">
                  <span className="video-card__thumb">
                    <img src={v.image} alt="" loading="lazy" />
                    <span className="media-badge t-supporting">{v.duration}</span>
                  </span>
                  <span className="video-card__text">
                    <span className="t-h3 video-card__title">{v.title}</span>
                    <span className="t-body video-card__date">{v.date}</span>
                  </span>
                </a>
              ))}
            </CarouselRail>
          </div>
        </div>
      </div>
    </section>
  );
}
