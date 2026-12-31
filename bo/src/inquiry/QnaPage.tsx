import { useMemo, useRef, useState } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { FieldLabel, TextAreaField, TextField } from '../../../src/components/ui/Field';
import { Pagination } from '../../../src/components/ui/Pagination';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { formatDate, type Category, type Product } from '../data';
import { go, href } from '../router';
import { problemsOf, useKeptDraft, useRequired } from '../site/siteUi';
import { toast, useStore } from '../store';
import { EmptyState } from '../ui/EmptyState';
import { Modal, StatusChip, Switch } from '../ui/controls';
import { downloadCsv } from '../ui/csv';
import { qnaState, qnaStateLabel, removeQna, updateQna, useInquiry, type Qna, type QnaState } from './data';
import { InquiryHead } from './InquiryHead';
import './inquiry.css';

const STATES: readonly QnaState[] = ['done', 'wait'];
const tone: Record<QnaState, 'green' | 'gray'> = { done: 'green', wait: 'gray' };
const PAGE = 8;

/** 제품의 가장 위 카테고리 이름 */
const topCategory = (cats: Category[], p?: Product) => {
  const c = cats.find((x) => x.id === p?.categoryId);
  return (c?.parentId ? cats.find((x) => x.id === c.parentId) : c)?.name.ko ?? '-';
};

/** 제품 Q&A — Figma 40000218:27561 (삭제 40000223:29009). 왼쪽 520 목록 | 오른쪽 고른 질문과 답변 */
export function QnaPage({ id }: { id: string | null }) {
  const all = useInquiry((s) => s.qna);
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const [state, setState] = useState<QnaState | null>(null);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(() => Math.floor(Math.max(0, all.findIndex((q) => q.id === id)) / PAGE) + 1);
  const [asking, setAsking] = useState(false);
  const info = (q: Qna) => {
    const product = products.find((p) => p.id === q.productId);
    return { product, name: product?.name ?? '삭제된 제품', category: topCategory(categories, product) };
  };

  const base = useMemo(() => {
    const t = query.trim().toLowerCase();
    return t ? all.filter((q) => [q.question, q.author, products.find((p) => p.id === q.productId)?.name ?? ''].some((x) => x.toLowerCase().includes(t))) : all;
  }, [all, products, query]);
  const rows = state ? base.filter((q) => qnaState(q) === state) : base;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * PAGE, current * PAGE);
  const sel = all.find((q) => q.id === id) ?? rows[0] ?? all[0];

  const download = () => {
    downloadCsv(
      '제품QnA',
      ['등록일', '제품', '카테고리', '질문', '작성자', '상태', '답변', '사이트에 표시'],
      rows.map((q) => [formatDate(q.at), info(q).name, info(q).category, q.question, q.author, qnaStateLabel[qnaState(q)], q.answer, q.visible ? '표시' : '숨김']),
    );
    toast(`질문 ${rows.length}개를 엑셀(CSV)로 내려받았어요`);
  };
  const remove = (q: Qna) => {
    const i = rows.findIndex((x) => x.id === q.id);
    const next = rows[i + 1] ?? rows[i - 1];
    removeQna(q.id);
    setAsking(false);
    go(next ? href.qna(next.id) : href.qna(), { replace: true });
    toast('질문을 삭제했어요');
  };

  return (
    <div className="bo-inq">
      <InquiryHead
        trail={[{ label: '제품 Q&A' }]}
        title="제품 Q&A"
        action={
          <Button variant="secondary" size="md" onClick={download}>
            엑셀 다운로드
          </Button>
        }
      />
      <div className="bo-inq__cols bo-inq__cols--qna">
        <div className="bo-qna__list">
          <div className="bo-list__chips" role="group" aria-label="상태">
            <StatusChip label="전체" count={base.length} active={state === null} tone="info" onClick={() => (setState(null), setPage(1))} />
            {STATES.map((s) => (
              <StatusChip
                key={s}
                label={qnaStateLabel[s]}
                count={base.filter((q) => qnaState(q) === s).length}
                active={state === s}
                tone={tone[s]}
                onClick={() => (setState(state === s ? null : s), setPage(1))}
              />
            ))}
          </div>
          <TextField className="bo-field-md" type="search" aria-label="제품 Q&A 검색" placeholder="질문 · 제품명 · 작성자로 검색" value={query} onValueChange={(v) => (setQuery(v), setPage(1))} />
          {visible.length ? (
            <ul className="bo-qna__rows" aria-label="질문">
              {visible.map((q) => (
                <li key={q.id}>
                  <a className={`bo-qna__row ${q.id === sel?.id ? 'is-selected' : ''}`} href={href.qna(q.id)} aria-current={q.id === sel?.id ? 'true' : undefined}>
                    <span className="bo-qna__text">
                      <span className="t-body">{q.question}</span>
                      <span className="t-supporting bo-muted">
                        {info(q).category} · {q.author} · {formatDate(q.at.slice(0, 10))}
                      </span>
                    </span>
                    <Badge tone={tone[qnaState(q)]}>{qnaStateLabel[qnaState(q)]}</Badge>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact title="찾는 질문이 없어요" desc="검색어나 상태를 바꿔 보세요" />
          )}
          <div className="bo-list__foot">
            <p className="t-supporting bo-muted">
              {rows.length}개 중 {rows.length ? (current - 1) * PAGE + 1 : 0}–{Math.min(current * PAGE, rows.length)}
            </p>
            <Pagination page={current} total={pages} onChange={setPage} label="제품 Q&A 페이지" />
          </div>
        </div>
        <span className="bo-split__vr" aria-hidden />
        {sel ? <Answer key={sel.id} qna={sel} {...info(sel)} onRemove={() => setAsking(true)} /> : <EmptyState title="등록된 질문이 없어요" />}
      </div>
      {asking && sel && (
        <Modal
          title="질문을 삭제할까요?"
          className="bo-dialog"
          width={480}
          onClose={() => setAsking(false)}
          footer={
            <>
              <Button variant="secondary" size="md" onClick={() => setAsking(false)}>
                취소
              </Button>
              <Button variant="destructive" size="md" onClick={() => remove(sel)}>
                삭제
              </Button>
            </>
          }
        >
          <p className="t-body">질문과 답변이 사이트에서도 사라지고 되돌릴 수 없어요.</p>
        </Modal>
      )}
    </div>
  );
}

function Answer({ qna, product, name, category, onRemove }: { qna: Qna; product?: Product; name: string; category: string; onRemove: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const draft = useKeptDraft(`qna-${qna.id}`, qna.answer);
  const must = useRequired(problemsOf([!!draft.draft.trim(), 'answer', '답변을 입력해 주세요']), box);
  const state = qnaState(qna);
  const save = () => {
    if (!must.check()) return;
    must.clear();
    if (!draft.dirty) return toast('바뀐 내용이 없어요');
    const answer = draft.draft.trim();
    updateQna(qna.id, { answer });
    draft.setDraft(answer);
    draft.done();
    toast(state === 'done' ? '답변을 수정했어요' : '답변을 등록했어요');
  };
  return (
    <div className="bo-qna__detail" ref={box}>
      <div className="bo-qna__head">
        <div>
          <Badge tone={tone[state]}>{qnaStateLabel[state]}</Badge>
          <h2 className="t-h2">{qna.question}</h2>
        </div>
        <div className="bo-qna__actions">
          <Switch
            label="사이트에 표시"
            checked={qna.visible}
            onChange={(visible) => {
              updateQna(qna.id, { visible });
              toast(visible ? '질문을 사이트에 보여요' : '질문을 사이트에서 숨겼어요');
            }}
          />
          <Button variant="destructive" size="md" onClick={onRemove}>
            삭제
          </Button>
          <Button variant="primary" size="md" onClick={save}>
            {state === 'done' ? '답변 수정' : '답변 등록'}
          </Button>
        </div>
      </div>
      <div className="ds-field">
        <FieldLabel>제품</FieldLabel>
        <div className="bo-qna__product">
          <Thumbnail bordered className="bo-thumb-64" src={product?.photos[0]?.src} variant={product?.photos[0] ? 'image' : 'placeholder'} alt="" />
          <span className="bo-qna__text">
            <span className="t-supporting bo-muted">{category}</span>
            <span className="t-label">{name}</span>
          </span>
          {product && (
            <a className="xds-button xds-button--secondary xds-button--md" href={href.edit(product.id)}>
              <span className="xds-button__label t-label">제품 보기</span>
            </a>
          )}
        </div>
      </div>
      <div className="ds-field">
        <FieldLabel>질문</FieldLabel>
        <div className="bo-qna__question">
          <p className="t-body bo-inq__pre">{qna.question}</p>
          <p className="t-supporting bo-muted">
            {qna.author} · {formatDate(qna.at)}
          </p>
        </div>
      </div>
      <div className="bo-qna__answer">
        <TextAreaField label="답변" required placeholder="답변을 입력하세요" value={draft.draft} onValueChange={draft.setDraft} error={must.err('answer')} />
        <p className="t-supporting bo-muted">{state === 'done' ? '수정하면 사이트 제품 Q&A에 바로 보여요' : '등록하면 사이트 제품 Q&A에 바로 보여요'}</p>
      </div>
    </div>
  );
}
