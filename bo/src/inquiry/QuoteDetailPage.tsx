import { useRef, useState, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { Divider } from '../../../src/components/ui/Divider';
import { TextAreaField } from '../../../src/components/ui/Field';
import { Tabs } from '../../../src/components/ui/Tabs';
import { formatDate, nowStamp, today } from '../data';
import { href } from '../router';
import { PeriodField, problemsOf, useKeptDraft, useRequired } from '../site/siteUi';
import { toast } from '../store';
import { EmptyState } from '../ui/EmptyState';
import { Select } from '../ui/controls';
import { addConsult, editConsult, ME, quoteStateLabel, setQuoteState, specText, useInquiry, wayLabel, type Consult, type Quote, type QuoteState, type Way } from './data';
import { InquiryHead } from './InquiryHead';
import { PmField, PmSend } from './PmField';
import { quoteTone } from './QuoteListPage';
import './inquiry.css';

const TABS = [
  { id: 'consult', label: '상담 내용' },
  { id: 'log', label: '변경 이력' },
] as const;
const WAYS = (Object.keys(wayLabel) as Way[]).map((value) => ({ value, label: wayLabel[value] }));
const STATES = (Object.keys(quoteStateLabel) as QuoteState[]).map((value) => ({ value, label: quoteStateLabel[value] }));
const MAX = 2000;

/** 견적 문의 상세 — Figma 40000091:71733 (기록 40000145:82194 · 수정 40000158:26007 · 변경 이력 40000162:34655) */
export function QuoteDetailPage({ no }: { no: number }) {
  const quote = useInquiry((s) => s.quotes.find((q) => q.no === no));
  const [tab, setTab] = useState<string>('consult');
  const trail = [{ label: '견적 문의', href: href.quotes }, { label: '문의 상세보기' }];
  const back = { to: href.quotes, label: '견적 문의 목록으로 돌아가기' };
  if (!quote)
    return (
      <div className="bo-inq">
        <InquiryHead trail={trail} title="문의 상세보기" back={back} />
        <EmptyState title="찾는 문의가 없어요" desc="목록에서 다시 골라 주세요" />
      </div>
    );
  return (
    <div className="bo-inq">
      <InquiryHead trail={trail} title={quote.clinic} back={back} badge={<Badge tone={quoteTone[quote.state]}>{quoteStateLabel[quote.state]}</Badge>} />
      <div className="bo-inq__cols bo-inq__cols--quote">
        <div className="bo-inq__main">
          <section className="bo-inq__sec">
            <h2 className="t-h2">문의자 정보</h2>
            <dl className="bo-inq__info">
              <Info label="치과명">{quote.clinic}</Info>
              <Info label="담당자명">{quote.person}</Info>
              <Info label="이메일">{quote.email}</Info>
              <Info label="전화번호">{quote.phone}</Info>
              <Info label="접수일">{formatDate(quote.at)}</Info>
              <Info label="개인정보 동의">{quote.agreed ? '동의함' : '동의하지 않음'}</Info>
            </dl>
          </section>
          <section className="bo-inq__sec">
            <h2 className="t-h2">문의 내용</h2>
            <dl className="bo-inq__info bo-inq__info--one">
              <Info label="요청 사항">{quote.request || '-'}</Info>
            </dl>
          </section>
          <div className="bo-table-wrap bo-table-wrap--inner">
            <table className="bo-table bo-table--fit" aria-label="문의 제품">
              <colgroup>
                <col />
                <col />
                <col className="bo-dcol--qty" />
              </colgroup>
              <thead>
                <tr>
                  <th>문의 제품</th>
                  <th>규격 · 품번</th>
                  <th>수량</th>
                </tr>
              </thead>
              <tbody>
                {quote.items.map((i) => (
                  <tr key={i.code}>
                    <td className="t-body">{i.name}</td>
                    <td className="t-body">{specText(i)}</td>
                    <td className="t-body">{i.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bo-tabs bo-inq__tabs">
            <Tabs tabs={TABS} value={tab} onChange={setTab} label="상담 내용 · 변경 이력" idPrefix="quote" />
          </div>
          <div className="bo-inq__panel" role="tabpanel" id="quote-panel" aria-labelledby={`quote-tab-${tab}`}>
            {tab === 'consult' ? <Consults quote={quote} /> : <Logs quote={quote} />}
          </div>
        </div>

        <span className="bo-split__vr" aria-hidden />

        <aside className="bo-inq__side">
          <section className="bo-inq__sec">
            <h2 className="t-h2">처리 상태</h2>
            <Select
              label="문의 상태"
              options={STATES}
              value={quote.state}
              onChange={(v) => {
                if (v === quote.state) return;
                setQuoteState([no], v as QuoteState);
                toast(`${quoteStateLabel[v as QuoteState]}(으)로 바꿨어요`);
              }}
            />
          </section>
          <Divider className="bo-inq__line" />
          <section className="bo-inq__sec">
            <h2 className="t-h2">담당자 정보</h2>
            <PmField quote={quote} />
            <p className="t-body bo-muted">문의 제품의 카테고리에 지정된 PM이 자동으로 들어가요. 받는 사람을 바꿔서 전달할 수 있어요.</p>
            <PmSend quote={quote} />
          </section>
          <section className="bo-inq__sec">
            <h2 className="t-h2">알림 발송 내역</h2>
            <ol className="bo-inq__rail">
              {quote.sent.map((s) => (
                <li key={s.id} className="bo-inq__entry">
                  <p className="bo-inq__meta">
                    <span className="t-label">{s.auto ? '시스템 자동 발송' : '재발송'}</span>
                    <Badge tone="success">완료</Badge>
                    <span className="t-body bo-muted">{formatDate(s.at)}</span>
                  </p>
                  <p className="t-body bo-muted" title={s.to.join(', ')}>
                    {s.to[0]}
                    {s.to.length > 1 && ` 외 ${s.to.length - 1}명`}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="t-label">{label}</dt>
      <dd className="t-body">{children}</dd>
    </div>
  );
}

/* ---------- 상담 내용 ---------- */
type Draft = { day: string; way: Way; text: string };
/** 칸에는 날짜만 있어, 오늘 상담이면 지금 시각을 함께 남깁니다. 날짜를 바꾸지 않으면 처음 시각 그대로 */
const stampOf = (day: string, old = '') => (day === old.slice(0, 10) ? old : day === today() ? nowStamp() : day);

/** 상담 기록 입력 칸 — 새로 등록할 때와 그 자리에서 고칠 때 같이 씁니다 */
function ConsultForm({ draft, onChange, onSubmit, submitLabel, onCancel }: { draft: Draft; onChange: (d: Draft) => void; onSubmit: () => void; submitLabel: string; onCancel?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const must = useRequired(problemsOf([!!draft.day, 'day', '상담일시를 선택해 주세요'], [!!draft.text.trim(), 'text', '상담 내용을 입력해 주세요']), box);
  return (
    <div className="bo-consult" ref={box}>
      <div className="bo-frow">
        <PeriodField className="bo-w-248" label="상담일시" required single value={{ from: draft.day, to: draft.day }} onChange={(v) => onChange({ ...draft, day: v.from })} error={must.err('day')} />
        <Select className="bo-w-200" label="상담 방식" options={WAYS} value={draft.way} onChange={(v) => onChange({ ...draft, way: v as Way })} />
      </div>
      <div className="bo-consult__text">
        <TextAreaField
          label="상담 내용"
          required
          placeholder="통화 · 메일 · 방문 내용을 적어 주세요"
          maxLength={MAX}
          autoFocus={!!onCancel}
          value={draft.text}
          onValueChange={(text) => onChange({ ...draft, text })}
          error={must.err('text')}
        />
        <div className="bo-consult__foot">
          <span className="t-supporting bo-muted">
            {draft.text.length.toLocaleString('en-US')} / {MAX.toLocaleString('en-US')}
          </span>
          <span className="bo-consult__buttons">
            {onCancel && (
              <Button variant="secondary" size="md" onClick={onCancel}>
                취소
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                if (!must.check()) return;
                must.clear();
                onSubmit();
              }}
            >
              {submitLabel}
            </Button>
          </span>
        </div>
      </div>
    </div>
  );
}

function Consults({ quote }: { quote: Quote }) {
  const { no, consults } = quote;
  const [editing, setEditing] = useState<string | null>(null);
  // 적던 내용은 목록 · 변경 이력에 다녀와도 남습니다
  const add = useKeptDraft<Draft>(`quote-${no}`, { day: today(), way: 'call', text: '' });
  return (
    <>
      <section className="bo-inq__sec">
        <h2 className="t-h2">상담 기록 추가</h2>
        <ConsultForm
          draft={add.draft}
          onChange={add.setDraft}
          submitLabel="기록 등록"
          onSubmit={() => {
            addConsult(no, { at: stampOf(add.draft.day), way: add.draft.way, text: add.draft.text.trim() });
            add.reset();
            toast('상담 기록을 등록했어요');
          }}
        />
      </section>
      <section className="bo-inq__sec">
        <h2 className="t-h2">
          상담 기록
          {consults.length > 0 && <span className="t-body bo-muted">{consults.length}건</span>}
        </h2>
        {consults.length ? (
          <ol className="bo-inq__rail">
            {consults.map((c) => (
              <li key={c.id} className="bo-inq__entry">
                {editing === c.id ? <ConsultEdit no={no} consult={c} onClose={() => setEditing(null)} /> : <ConsultRow consult={c} onEdit={() => setEditing(c.id)} />}
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState title="아직 상담 기록이 없어요" desc="통화 · 메일 · 방문 내용을 등록하면 여기에 쌓여요" />
        )}
      </section>
    </>
  );
}

function ConsultMeta({ consult: c }: { consult: Consult }) {
  return (
    <p className="bo-inq__meta">
      <Badge tone="gray">{wayLabel[c.way]}</Badge>
      <span className="bo-inq__when t-body bo-muted">
        <span>{formatDate(c.at)}</span>
        <span>·</span>
        <span>{c.who}</span>
      </span>
    </p>
  );
}

function ConsultRow({ consult, onEdit }: { consult: Consult; onEdit: () => void }) {
  return (
    <div className="bo-consult-row">
      <div>
        <ConsultMeta consult={consult} />
        <p className="t-body bo-inq__pre">{consult.text}</p>
      </div>
      {consult.who === ME && (
        <Button variant="ghost" size="md" aria-label={`${formatDate(consult.at)} ${wayLabel[consult.way]} 기록 수정`} onClick={onEdit}>
          수정
        </Button>
      )}
    </div>
  );
}

/** 그 자리에서 고치기 — 등록할 때와 같은 칸 */
function ConsultEdit({ no, consult, onClose }: { no: number; consult: Consult; onClose: () => void }) {
  const [draft, setDraft] = useState<Draft>({ day: consult.at.slice(0, 10), way: consult.way, text: consult.text });
  return (
    <div className="bo-consult-edit">
      <ConsultMeta consult={consult} />
      <ConsultForm
        draft={draft}
        onChange={setDraft}
        submitLabel="저장"
        onCancel={onClose}
        onSubmit={() => {
          const next = { at: stampOf(draft.day, consult.at), way: draft.way, text: draft.text.trim() };
          const same = next.at === consult.at && next.way === consult.way && next.text === consult.text;
          if (!same) editConsult(no, consult.id, next);
          toast(same ? '바뀐 내용이 없어요' : '상담 기록을 수정했어요');
          onClose();
        }}
      />
    </div>
  );
}

/* ---------- 변경 이력 ---------- */
function Logs({ quote }: { quote: Quote }) {
  return (
    <div className="bo-table-wrap">
      <table className="bo-table bo-table--fit" aria-label="변경 이력">
        <colgroup>
          <col className="bo-dcol--at" />
          <col className="bo-dcol--kind" />
          <col className="bo-dcol--who" />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th>일시</th>
            <th>구분</th>
            <th>처리자</th>
            <th>내용</th>
          </tr>
        </thead>
        <tbody>
          {quote.logs.map((l) => (
            <tr key={l.id}>
              <td className="t-body">{formatDate(l.at)}</td>
              <td className="t-body">{l.kind}</td>
              <td className="t-body">{l.who}</td>
              <td className="t-body">{l.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
