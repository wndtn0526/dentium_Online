import type { ReactNode } from 'react';
import { Divider } from '../components/ui/Divider';
import { getReceipt, sampleReceipt, won, type SeminarDetail } from '../data/seminar';
import { mypageHref, seminarListHref } from '../router';
import { RefundBox } from './SeminarApplyPage';
import { useDocumentTitle } from './listing';
import './SeminarPage.css';

/**
 * 세미나 신청 완료 — Figma 3258:14660
 *  - Body: 위 56 · 아래 160, 가운데 630
 *  - 문구(H1 두 줄 + Body, 간격 12) · 48 · 정보 줄(간격 16, 라벨 Text/Secondary | 값) — Divider 아래 결제 금액(H2) · 결제 수단
 *  - 24 · 취소·환불 규정 박스 · 16 · 버튼 2개(Secondary LG | Primary LG, 간격 16)
 * 이번 방문에서 신청한 기록이 없으면(주소로 바로 연 경우) Figma 샘플 접수 정보를 보여 줍니다.
 */
export function SeminarDonePage({ seminar }: { seminar: SeminarDetail }) {
  useDocumentTitle('세미나 신청 완료');
  const r = getReceipt(seminar.id) ?? sampleReceipt;
  const rows: [string, string][] = [
    ['접수번호', r.no],
    ['세미나명', seminar.title],
    ['세미나 일시', seminar.date],
    ['장소', seminar.room],
    ['신청일시', r.appliedAt],
  ];

  return (
    <main className="seminar-page seminar-done">
      <div className="container">
        <div className="seminar-done__inner">
          <div className="seminar-done__msg">
            <h1 className="t-h1">
              {seminar.title}
              <br />
              세미나 신청이 확정되었어요.
            </h1>
            <p className="t-body seminar-muted">신청한 세미나 정보를 확인해주세요. 취소는 영업일 7일 전까지 가능해요.</p>
          </div>
          <div className="seminar-done__info">
            <div className="seminar-done__rows">
              {rows.map(([k, v]) => (
                <Row key={k} label={k}>
                  <span className="t-body">{v}</span>
                </Row>
              ))}
              <Divider />
              <Row label="결제 금액">
                <span className="t-h2">{won(r.amount)}</span>
              </Row>
              <Row label="결제 수단">
                <span className="t-body">{r.payment}</span>
              </Row>
            </div>
            <div className="seminar-done__then">
              <RefundBox />
              <div className="seminar-done__buttons">
                <a href={seminarListHref} className="xds-button xds-button--secondary xds-button--lg">
                  <span className="xds-button__label t-label">세미나 목록 보기</span>
                </a>
                <a href={mypageHref} className="xds-button xds-button--primary xds-button--lg">
                  <span className="xds-button__label t-label">신청 내역 보기</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <dl className="seminar-done__row">
      <dt className="t-body seminar-muted">{label}</dt>
      <dd>{children}</dd>
    </dl>
  );
}
