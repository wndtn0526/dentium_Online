import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../components/ui/Badge';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { Tabs } from '../components/ui/Tabs';
import { applyStateLabel, getReceipt, won, type ApplyState, type SeminarDetail } from '../data/seminar';
import { seminarHref, seminarListHref } from '../router';
import { useDocumentTitle } from './listing';
import './SeminarPage.css';

const sections = [
  { id: 'intro', label: '세미나 소개' },
  { id: 'curriculum', label: '커리큘럼' },
  { id: 'speakers', label: '연자 소개' },
  { id: 'venue', label: '장소 안내' },
] as const;
type SectionId = (typeof sections)[number]['id'];

/** ?state=closed|full|applied 로 버튼 상태를 볼 수 있고, 없으면 이번 방문에서 신청을 마쳤는지에 따라 정합니다. */
function readState(seminar: SeminarDetail, params: URLSearchParams): ApplyState {
  const q = params.get('state');
  if (q === 'closed' || q === 'full' || q === 'applied') return q;
  return getReceipt(seminar.id) ? 'applied' : 'open';
}

/**
 * 세미나 상세 — Figma 3254:14475
 *  - Body: 위 56 · 아래 120 · 블록 간격 56 / 상단: 브레드크럼 + 24 + 히어로(포스터 5컬럼 524 | 정보 732, 간격 24)
 *  - 정보: 배지(Neutral · Green) · 제목 H2 + 요약 Body(간격 8) · 정보 줄(라벨 92 · 간격 16, 줄 간격 16)
 *          아래 끝에 신청 버튼(Primary LG) + 공유(Secondary LG Icon Only) · 안내 Supporting
 *  - 탭(TabList lg) → 섹션(제목 H2 + 24): 소개 이미지 · 커리큘럼 표 · 연자 카드 · 지도 + 주소
 */
export function SeminarDetailPage({ seminar, params }: { seminar: SeminarDetail; params: URLSearchParams }) {
  useDocumentTitle(seminar.title);
  const state = readState(seminar, params);
  const [tab, setTab] = useState<SectionId>('intro');
  const [copied, setCopied] = useState(false);
  const refs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const scrolling = useRef(false);

  // 스크롤 위치에 맞춰 탭 선택 — 화면 위에서 120 선을 지난 마지막 섹션, 페이지 끝이면 마지막 섹션.
  // 탭을 눌러 이동하는 동안(스크롤이 멈출 때까지)은 누른 탭을 유지합니다.
  useEffect(() => {
    let release = 0;
    const onScroll = () => {
      if (scrolling.current) {
        window.clearTimeout(release);
        release = window.setTimeout(() => (scrolling.current = false), 150);
        return;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current: SectionId = 'intro';
      for (const s of sections) {
        const el = refs.current[s.id];
        if (el && el.getBoundingClientRect().top <= 120) current = s.id;
      }
      setTab(atEnd ? sections[sections.length - 1].id : current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(release);
    };
  }, []);

  const goTo = (id: string) => {
    const el = refs.current[id as SectionId];
    if (!el) return;
    setTab(id as SectionId);
    scrolling.current = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // 이미 그 위치라 스크롤이 일어나지 않아도 잠금이 풀리게
    window.setTimeout(() => (scrolling.current = false), 1200);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* 클립보드를 쓸 수 없는 환경 — 무시 */
    }
  };

  const closed = state === 'closed' || state === 'full';
  const remaining = state === 'full' ? 0 : seminar.remaining;

  return (
    <main className="seminar-page seminar-detail">
      <div className="container seminar-detail__top">
        <Breadcrumbs items={[{ label: '덴티움몰', href: '#/' }, { label: '세미나', href: seminarListHref }, { label: seminar.title }]} />
        <div className="seminar-hero">
          <div className="seminar-hero__poster">
            <img src={seminar.poster} alt={`${seminar.title} 세미나 포스터`} />
          </div>
          <div className="seminar-hero__info">
            <div className="seminar-hero__head">
              <div className="seminar-badges">
                <Badge tone="gray">{seminar.category}</Badge>
                {closed ? <Badge tone="gray">{applyStateLabel[state]}</Badge> : <Badge tone="green">모집중</Badge>}
              </div>
              <div className="seminar-hero__title">
                <h1 className="t-h2">{seminar.title}</h1>
                <p className="t-body seminar-muted">{seminar.summary}</p>
              </div>
              <dl className="seminar-facts">
                <Fact label="연자">{seminar.speakers}</Fact>
                <Fact label="일시">{seminar.date}</Fact>
                <Fact label="장소">{seminar.venue}</Fact>
                <Fact label="정원">
                  <span className="seminar-facts__seats">
                    {seminar.capacity}명<Badge tone={remaining > 0 ? 'green' : 'gray'}>잔여 {remaining}석</Badge>
                  </span>
                </Fact>
                <Fact label="등록비">{won(seminar.fee)}</Fact>
                <Fact label="환불 규정">{seminar.refund}</Fact>
              </dl>
            </div>
            <div className="seminar-hero__cta">
              <div className="seminar-hero__actions">
                {state === 'open' ? (
                  <a href={seminarHref(seminar.id, 'apply')} className="xds-button xds-button--primary xds-button--lg seminar-hero__apply">
                    <span className="xds-button__label t-label">{applyStateLabel.open}</span>
                  </a>
                ) : (
                  <Button variant="primary" size="lg" disabled className="seminar-hero__apply">
                    {applyStateLabel[state]}
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="lg"
                  iconOnly
                  icon={<Icon name={copied ? 'check' : 'share-2'} />}
                  aria-label={copied ? '링크를 복사했어요' : '세미나 링크 공유'}
                  onClick={share}
                />
              </div>
              <p className="t-supporting seminar-muted">{seminar.refundShort}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container seminar-detail__tabs">
        <Tabs label="세미나 안내" idPrefix="seminar-detail" tabs={sections} value={tab} onChange={goTo} />
      </div>

      <section className="container seminar-section" ref={(el) => void (refs.current.intro = el)} aria-labelledby="seminar-intro">
        <h2 className="t-h2" id="seminar-intro">
          세미나 소개
        </h2>
        <div className="seminar-placeholder seminar-placeholder--intro">
          <span className="t-body">세미나 소개 이미지</span>
        </div>
      </section>

      <section className="container seminar-section" ref={(el) => void (refs.current.curriculum = el)} aria-labelledby="seminar-curriculum">
        <h2 className="t-h2" id="seminar-curriculum">
          커리큘럼
        </h2>
        <div className="seminar-table-wrap">
          <table className="seminar-table">
            <thead>
              <tr>
                <th className="t-label">시간</th>
                <th className="t-label">내용</th>
                <th className="t-label">연자</th>
              </tr>
            </thead>
            <tbody>
              {seminar.curriculum.map((r) => (
                <tr key={r.time}>
                  <td className="t-body">{r.time}</td>
                  <td className="t-body">{r.content}</td>
                  <td className="t-body">{r.speaker}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="container seminar-section" ref={(el) => void (refs.current.speakers = el)} aria-labelledby="seminar-speakers">
        <h2 className="t-h2" id="seminar-speakers">
          연자 소개
        </h2>
        <ul className="seminar-speakers">
          {seminar.speakerList.map((s) => (
            <li key={s.name} className="seminar-speaker">
              <img src="assets/seminar/speaker-squircle.svg" alt="" width={64} height={64} />
              <span className="seminar-speaker__name">
                <span className="t-h3">{s.name}</span>
                <span className="t-body seminar-muted">{s.org}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="container seminar-section" ref={(el) => void (refs.current.venue = el)} aria-labelledby="seminar-venue">
        <h2 className="t-h2" id="seminar-venue">
          장소 안내
        </h2>
        <div className="seminar-placeholder seminar-placeholder--map">
          <span className="t-body">지도</span>
        </div>
        <p className="seminar-address t-body">
          <Icon name="map-pin" />
          {seminar.room} · {seminar.address}
        </p>
      </section>
    </main>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="seminar-facts__row">
      <dt className="t-body seminar-muted">{label}</dt>
      <dd className="t-body">{children}</dd>
    </div>
  );
}
