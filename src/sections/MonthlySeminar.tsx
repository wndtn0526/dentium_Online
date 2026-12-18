import { useState } from 'react';
import { seminars, seminarTabs } from '../data/home';
import { Badge } from '../components/ui/Badge';
import { Tabs } from '../components/ui/Tabs';
import { MoreLink } from '../components/ui/MoreLink';
import './MonthlySeminar.css';
import { demoSeminarId, seminarHref } from '../router';

/**
 * 이 달의 세미나 — 탭(전체 / 본사 / 지역) + 세로 띠배너(2컬럼) + 세미나 카드 목록(10컬럼)
 * Pad · Mobile(Figma 3003:7502 · 3003:9438): 띠배너 없이 세로형 카드(280)를 가로로 밀어 넘깁니다.
 */
export function MonthlySeminar() {
  const [tab, setTab] = useState<string>('all');
  const list = seminars.filter((s) => tab === 'all' || s.type === tab);

  return (
    <section className="seminar" aria-labelledby="seminar-title">
      <div className="container seminar__inner">
        <header className="seminar__head">
          {/* Pad · Mobile: 제목 줄 오른쪽에 "전체보기", 아래에 소개 문구 (Figma 3003:7502) */}
          <div className="seminar__title-row">
            <h2 id="seminar-title" className="t-h1 seminar__title">
              이 달의 세미나
            </h2>
            <span className="seminar__more seminar__more--compact">
              <MoreLink />
            </span>
          </div>
          <p className="seminar__intro t-large-regular">덴티움 임상 세미나를 한곳에서 만나보세요.</p>
          <div className="seminar__bar">
            <Tabs label="세미나 구분" idPrefix="seminar" tabs={seminarTabs} value={tab} onChange={setTab} />
            <span className="seminar__more seminar__more--wide">
              <MoreLink />
            </span>
          </div>
        </header>

        <div className="seminar__body">
          <a href={seminarHref(demoSeminarId)} className="seminar-banner">
            <span className="seminar-banner__photo" aria-hidden />
            <span className="seminar-banner__scrim" aria-hidden />
            <span className="seminar-banner__copy">
              <span className="seminar-banner__heading">
                <Badge tone="warning">bright Academy</Badge>
                <span className="t-h1">덴티움 세미나</span>
              </span>
              <span className="t-h6">
                본사와 지역에서 열리는 덴티움
                <br />
                임상 세미나를 한곳에서 만나보세요.
              </span>
            </span>
            <span className="seminar-banner__kinds">
              <span className="seminar-banner__kind">
                <span className="seminar-banner__icon">
                  <img src="assets/seminar/map-pin.svg" alt="" width={16} height={16} />
                </span>
                <span className="seminar-banner__kind-text">
                  <span className="t-label">본사 세미나</span>
                  <span className="t-h6">
                    광교 덴티움지식산업센터
                    <br />
                    16층 세미나실
                  </span>
                </span>
              </span>
              <span className="seminar-banner__kind">
                <span className="seminar-banner__icon">
                  <img src="assets/seminar/calendar.svg" alt="" width={16} height={16} />
                </span>
                <span className="seminar-banner__kind-text">
                  <span className="t-label">지역 세미나</span>
                  <span className="t-h6">
                    지역별 일정은
                    <br />
                    지역 세미나 탭에서 확인하세요.
                  </span>
                </span>
              </span>
            </span>
          </a>

          <div className="seminar__list" id="seminar-panel" role="tabpanel" aria-labelledby={`seminar-tab-${tab}`}>
            {list.length === 0 ? (
              <div className="seminar__empty">
                <img src="assets/header/empty-search.svg" alt="" width={24} height={24} />
                <p className="t-label">이번 달 예정된 지역 세미나가 없습니다.</p>
              </div>
            ) : (
              list.map((s) => (
                <a key={s.id} href={seminarHref(demoSeminarId, 'detail', s.status === '마감' ? 'state=closed' : '')} className="seminar-card">
                  <span className={`seminar-card__poster ${s.bordered ? 'is-bordered' : ''}`}>
                    <img src={s.poster} alt={`${s.title} 포스터`} loading="lazy" style={{ height: s.posterHeight, top: s.posterTop }} />
                  </span>
                  <span className="seminar-card__info">
                    <span className="seminar-card__heading">
                      <span className="seminar-card__title-row">
                        <span className="t-h1 seminar-card__title">{s.title}</span>
                        <Badge tone={s.status === '모집중' ? 'blue' : 'gray'}>{s.status}</Badge>
                      </span>
                      <span className="t-body seminar-card__summary">{s.summary}</span>
                    </span>
                    <dl className="seminar-card__details t-body">
                      {s.details.map((d) => (
                        <div key={d.label} className={`seminar-card__detail ${d.label === '일시' ? 'seminar-card__detail--wrap' : ''} ${d.label === '정원' ? 'seminar-card__detail--wide-only' : ''}`}>
                          <dt>{d.label}</dt>
                          <dd title={d.value}>{d.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </span>
                </a>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
