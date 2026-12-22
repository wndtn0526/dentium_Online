import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Checkbox } from '../components/ui/Checkbox';
import { AlertDialog } from '../components/ui/Dialog';
import { Divider } from '../components/ui/Divider';
import { FieldLabel, RadioGroup, SelectField, TextAreaField, TextField } from '../components/ui/Field';
import {
  ageOptions,
  channelOptions,
  createReceipt,
  getReceipt,
  interestOptions,
  jobOptions,
  memberProfile,
  refundBox,
  sampleAddress,
  usageOptions,
  won,
  applyStateLabel,
  type SeminarDetail,
} from '../data/seminar';
import { navigate, seminarHref, setNavigationGuard } from '../router';
import { useDocumentTitle } from './listing';
import './SeminarPage.css';

type Form = {
  name: string;
  nameEn: string;
  phone: string;
  email: string;
  clinic: string;
  zip: string;
  address: string;
  addressDetail: string;
  age: string;
  job: string;
  usage: 'use' | 'none' | '';
  interests: string[];
  channel: string;
  memo: string;
  privacy: boolean;
  marketing: boolean;
};
type ErrorKey = 'name' | 'phone' | 'email' | 'clinic' | 'zip' | 'address' | 'job' | 'usage' | 'privacy';
type Errors = Partial<Record<ErrorKey, string>>;

/** 화면 위에서 아래 순서 — 첫 오류로 이동할 때 씁니다. */
const ORDER: ErrorKey[] = ['name', 'phone', 'email', 'clinic', 'zip', 'address', 'job', 'usage', 'privacy'];

function validate(f: Form): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = '성함을 입력해 주세요.';
  if (!f.phone.trim()) e.phone = '연락처를 입력해 주세요.';
  else if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(f.phone.trim())) e.phone = '연락처를 010-1234-5678 형식으로 입력해 주세요.';
  if (!f.email.trim()) e.email = '이메일을 입력해 주세요.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = '이메일 형식을 확인해 주세요.';
  if (!f.clinic.trim()) e.clinic = '치과명을 입력해 주세요.';
  if (!f.zip.trim()) e.zip = '우편번호 찾기로 주소를 입력해 주세요.';
  if (!f.address.trim()) e.address = '주소를 입력해 주세요.';
  if (!f.job) e.job = '재직 형태를 선택해 주세요.';
  if (!f.usage) e.usage = '덴티움 제품 사용 여부를 선택해 주세요.';
  if (!f.privacy) e.privacy = '개인정보 수집 · 이용에 동의해 주세요.';
  return e;
}

type DialogKind = 'leave' | 'closed' | 'full' | 'fail';

/**
 * 세미나 신청 · 결제 — Figma 3255:14558
 *  - 제목 H1 + 안내 Body(간격 8) · 24 · Divider
 *  - 왼쪽 8컬럼(848) 신청서: 위 24 · 아래 56 · 블록 간격 48(사이 Divider)
 *      신청자 정보(Field 2열 · 간격 16) / 세미나 신청 항목(Selector 2열 간격 20 · Radio · Checkbox · Selector · TextArea, 간격 24) / 동의 + 취소·환불 규정
 *  - 24 · 세로 Divider · 24 · 오른쪽 요약(위 24 · 간격 48)
 *      세미나 정보: 제목 H3 + 배지(한 줄, 간격 8) · 24 · 일시 · 장소
 *      결제 금액 H3 · 24 · 최종 결제 금액(H2) · 8 · 결제 버튼(Primary LG)
 *  상세에서 신청할 수 있을 때만 들어옵니다 — 이미 신청을 마쳤으면 상세(신청 완료)로 돌려보냅니다.
 *  결제 결과는 ?pay=fail(첫 시도 실패) · full(정원 마감) · closed(모집기간 지남)으로 확인합니다. 없으면 바로 완료.
 *  정원 마감 모달을 닫으면 결제 버튼이 "정원 마감"(Disabled)으로 바뀝니다(Figma "세미나 신청 페이지 버튼").
 */
export function SeminarApplyPage({ seminar, params }: { seminar: SeminarDetail; params: URLSearchParams }) {
  useDocumentTitle('세미나 신청');
  const [form, setForm] = useState<Form>({
    ...memberProfile,
    age: '',
    job: '개원의',
    usage: 'use',
    interests: ['임플란트'],
    channel: '',
    memo: '',
    privacy: true,
    marketing: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [full, setFull] = useState(false);
  const [applied] = useState(() => getReceipt(seminar.id) !== null);
  const pending = useRef<string | null>(null);
  const attempts = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const detailRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    const next = { ...form, [key]: value };
    setForm(next);
    // 한 번 결제를 눌러 오류를 본 뒤에는 고칠 때마다 다시 확인합니다.
    if (submitted) setErrors(validate(next));
  };

  // 이미 신청을 마친 세미나(완료 화면에서 뒤로 가기 등)는 신청서를 열지 않고 상세로 돌려보냅니다.
  useEffect(() => {
    if (applied) navigate(seminarHref(seminar.id), { force: true, replace: true });
  }, [applied, seminar.id]);

  // 작성 중인 신청서를 두고 다른 페이지로 가려 하면(링크 · 브라우저 뒤로 가기) 확인을 받습니다.
  // 정원이 마감되어 더 결제할 수 없으면 묻지 않습니다.
  useEffect(() => {
    if (applied || full) return;
    const own = [seminarHref(seminar.id, 'apply'), seminarHref(seminar.id, 'done')];
    setNavigationGuard((href) => {
      if (own.some((h) => href.split('?')[0] === h)) return false;
      pending.current = href;
      setDialog('leave');
      return true;
    });
    return () => setNavigationGuard(null);
  }, [applied, full, seminar.id]);

  const findZip = () => {
    const next = { ...form, zip: sampleAddress.zip, address: sampleAddress.address, addressDetail: '' };
    setForm(next);
    if (submitted) setErrors(validate(next));
    detailRef.current?.focus();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (full) return;
    const next = validate(form);
    setSubmitted(true);
    setErrors(next);
    const first = ORDER.find((k) => next[k]);
    if (first) {
      const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] select`);
      el?.focus();
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const scenario = params.get('pay');
    if (scenario === 'closed') return setDialog('closed');
    if (scenario === 'full') return setDialog('full');
    if (scenario === 'fail' && attempts.current === 0) {
      attempts.current += 1;
      return setDialog('fail');
    }
    createReceipt(seminar.id);
    navigate(seminarHref(seminar.id, 'done'), { force: true });
  };

  const leave = (href: string) => {
    setDialog(null);
    navigate(href, { force: true });
  };

  // 정원 마감 — 신청서에 머물고 결제 버튼을 "정원 마감"(Disabled)으로 바꿉니다.
  const closeFull = () => {
    setDialog(null);
    setFull(true);
  };

  if (applied) return null;

  return (
    <main className="seminar-page seminar-apply">
      <div className="container">
        <header className="seminar-apply__head">
          <h1 className="t-h1">세미나 신청</h1>
          <p className="t-body seminar-muted">신청 정보를 확인하고 결제를 진행해 주세요.</p>
        </header>
        <Divider />
        <form ref={formRef} className="seminar-apply__layout" noValidate onSubmit={submit}>
          <div className="seminar-apply__form">
            <section className="seminar-apply__block" aria-labelledby="apply-applicant">
              <div className="seminar-apply__block-head">
                <h2 className="t-h3" id="apply-applicant">
                  신청자 정보
                </h2>
                <p className="t-body seminar-muted">회원 정보로 미리 채웠어요. 필요하면 수정할 수 있어요.</p>
              </div>
              <div className="seminar-apply__fields">
                <div className="seminar-apply__row">
                  <div data-field="name">
                    <TextField label="성함" required autoComplete="name" placeholder="입력 내용" value={form.name} onValueChange={(v) => set('name', v)} error={errors.name} />
                  </div>
                  <TextField label="영문 성함" autoComplete="off" placeholder="입력 내용" value={form.nameEn} onValueChange={(v) => set('nameEn', v)} />
                </div>
                <div className="seminar-apply__row">
                  <div data-field="phone">
                    <TextField label="연락처" required type="tel" inputMode="tel" autoComplete="tel" placeholder="입력 내용" value={form.phone} onValueChange={(v) => set('phone', v)} error={errors.phone} />
                  </div>
                  <div data-field="email">
                    <TextField label="이메일" required type="email" inputMode="email" autoComplete="email" placeholder="입력 내용" value={form.email} onValueChange={(v) => set('email', v)} error={errors.email} />
                  </div>
                </div>
                <div data-field="clinic">
                  <TextField label="치과명" required autoComplete="organization" placeholder="입력 내용" value={form.clinic} onValueChange={(v) => set('clinic', v)} error={errors.clinic} />
                </div>
                <div className="seminar-apply__address">
                  <div className="seminar-apply__row seminar-apply__row--zip">
                    <div data-field="zip">
                      <TextField label="주소" required placeholder="우편번호" readOnly value={form.zip} onValueChange={(v) => set('zip', v)} error={errors.zip} onClick={findZip} />
                    </div>
                    <Button variant="secondary" size="md" className="seminar-apply__zip-btn" onClick={findZip}>
                      우편번호 찾기
                    </Button>
                  </div>
                  <div data-field="address">
                    <TextField aria-label="주소" placeholder="주소 입력" value={form.address} onValueChange={(v) => set('address', v)} error={errors.address} />
                  </div>
                  <TextField ref={detailRef} aria-label="상세주소" placeholder="상세주소 입력" value={form.addressDetail} onValueChange={(v) => set('addressDetail', v)} />
                </div>
              </div>
            </section>

            <Divider />

            <section className="seminar-apply__block" aria-labelledby="apply-items">
              <div className="seminar-apply__block-head">
                <h2 className="t-h3" id="apply-items">
                  세미나 신청 항목
                </h2>
              </div>
              <div className="seminar-apply__row seminar-apply__row--wide">
                <SelectField label="연령대" options={ageOptions} value={form.age} onValueChange={(v) => set('age', v)} />
                <div data-field="job">
                  <SelectField label="재직 형태" required options={jobOptions} value={form.job} onValueChange={(v) => set('job', v)} error={errors.job} />
                </div>
              </div>
              <div data-field="usage">
                <RadioGroup label="덴티움 제품 사용 여부" required name="usage" options={usageOptions} value={form.usage} onValueChange={(v) => set('usage', v)} error={errors.usage} />
              </div>
              <div className="ds-field" role="group" aria-labelledby="apply-interest">
                <FieldLabel id="apply-interest">관심 품목</FieldLabel>
                <div className="ds-choice-row">
                  {interestOptions.map((o) => (
                    <Checkbox
                      key={o}
                      listItem
                      checked={form.interests.includes(o)}
                      onChange={(on) => set('interests', on ? interestOptions.filter((x) => x === o || form.interests.includes(x)) : form.interests.filter((x) => x !== o))}
                    >
                      {o}
                    </Checkbox>
                  ))}
                </div>
              </div>
              <SelectField label="알게 된 경로" placeholder="선택해 주세요" options={channelOptions} value={form.channel} onValueChange={(v) => set('channel', v)} />
              <TextAreaField label="기타 의견" placeholder="세미나 관련 문의나 요청사항을 적어 주세요." value={form.memo} onValueChange={(v) => set('memo', v)} />
            </section>

            <Divider />

            <section className="seminar-apply__block seminar-apply__block--agree" aria-label="동의">
              <div className="seminar-apply__agrees">
                <div data-field="privacy">
                  <Checkbox listItem checked={form.privacy} onChange={(v) => set('privacy', v)}>
                    개인정보 수집 · 이용 동의 (필수)
                  </Checkbox>
                  {errors.privacy && <p className="ds-field__message ds-field__message--plain t-supporting">{errors.privacy}</p>}
                </div>
                <Checkbox listItem checked={form.marketing} onChange={(v) => set('marketing', v)}>
                  마케팅 수신 동의 (선택)
                </Checkbox>
              </div>
              <RefundBox />
            </section>
          </div>

          <span className="seminar-apply__vdivider" aria-hidden />

          <aside className="seminar-apply__aside" aria-label="신청 세미나 · 결제 금액">
            <div className="seminar-summary">
              <div className="seminar-summary__title">
                <p className="t-h3">{seminar.title}</p>
                <div className="seminar-badges">
                  <Badge tone="gray">{seminar.category}</Badge>
                  {full ? <Badge tone="gray">{applyStateLabel.full}</Badge> : <Badge tone="green">모집중</Badge>}
                </div>
              </div>
              <dl className="seminar-facts seminar-facts--tight">
                <div className="seminar-facts__row">
                  <dt className="t-body seminar-muted">일시</dt>
                  <dd className="t-body">{seminar.date}</dd>
                </div>
                <div className="seminar-facts__row">
                  <dt className="t-body seminar-muted">장소</dt>
                  <dd className="t-body">{seminar.venue}</dd>
                </div>
              </dl>
            </div>
            <div className="seminar-pay">
              <h2 className="t-h3">결제 금액</h2>
              <div className="seminar-pay__rows">
                <p className="seminar-pay__row">
                  <span className="t-body seminar-muted">최종 결제 금액</span>
                  <span className="t-h2">{won(seminar.fee)}</span>
                </p>
                <Button type="submit" variant="primary" size="lg" className="seminar-pay__btn" disabled={full}>
                  {full ? applyStateLabel.full : `${won(seminar.fee)} 결제하기`}
                </Button>
              </div>
            </div>
          </aside>
        </form>
      </div>

      {dialog === 'leave' && (
        <AlertDialog
          title="신청을 취소하실건가요?"
          description="작성중인 세미나 신청서는 저장되지 않아요. 나갈까요?"
          onClose={() => setDialog(null)}
          actions={[
            { label: '취소', variant: 'secondary', onClick: () => setDialog(null) },
            { label: '나가기', variant: 'primary', onClick: () => leave(pending.current ?? seminarHref(seminar.id)) },
          ]}
        />
      )}
      {dialog === 'closed' && (
        <AlertDialog
          title="세미나 모집기간이 아니에요."
          description="세미나의 모집기간이 마감되어 신청할 수 없어요."
          onClose={() => leave(seminarHref(seminar.id, 'detail', 'state=closed'))}
          actions={[{ label: '확인', variant: 'primary', onClick: () => leave(seminarHref(seminar.id, 'detail', 'state=closed')) }]}
        />
      )}
      {dialog === 'full' && (
        <AlertDialog
          title="정원이 마감되어 신청하지 못했어요."
          description="세미나의 정원이 모두 마감되어 신청할 수 없어요."
          onClose={closeFull}
          actions={[{ label: '확인', variant: 'primary', onClick: closeFull }]}
        />
      )}
      {dialog === 'fail' && (
        <AlertDialog
          title="결제가 완료되지 않았어요."
          description="결제에 실패했어요. 결제를 다시 시도해 주세요."
          onClose={() => setDialog(null)}
          actions={[{ label: '확인', variant: 'primary', onClick: () => setDialog(null) }]}
        />
      )}
    </main>
  );
}

export function RefundBox() {
  return (
    <div className="seminar-refund">
      <p className="t-h4">취소·환불 규정</p>
      <p className="t-body seminar-muted">{refundBox}</p>
    </div>
  );
}
