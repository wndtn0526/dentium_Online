import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { Badge } from '../../../src/components/ui/Badge';
import { Checkbox } from '../../../src/components/ui/Checkbox';
import { FieldLabel, TextField } from '../../../src/components/ui/Field';
import { toast } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { useDismiss } from '../ui/controls';
import { autoSentTo, pmLabel, PMS, sendToPms, sentTo, setQuotePms, type Quote } from './data';

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const GAP = 4;

/**
 * 담당 PM — MultiSelector · Badges · lg(36) + 찾기 팝오버 (Figma 40000213:25252 · 40000214:25667)
 *  칸에 다 들어가지 않는 이메일은 '+N'으로 줄입니다. 팝오버에서 체크하면 바로 들어가고,
 *  목록에 없는 이메일은 끝까지 입력하면 '직접 입력'에 나와 고를 수 있습니다.
 */
export function PmField({ quote }: { quote: Quote }) {
  const { no, pms } = quote;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(pms.length);

  // 칸 폭에 들어가는 만큼만 보여 줍니다
  const key = pms.join();
  useLayoutEffect(() => {
    const count = () => {
      const box = measure.current;
      if (!box) return;
      const widths = [...box.children].map((el) => el.getBoundingClientRect().width);
      const more = widths.pop() ?? 0;
      let n = 0;
      let used = 0;
      for (const w of widths) {
        const next = used + (n ? GAP : 0) + w;
        if (next + (n + 1 < widths.length ? GAP + more : 0) > box.clientWidth) break;
        used = next;
        n += 1;
      }
      setFit(Math.max(n, Math.min(1, widths.length)));
    };
    count();
    document.fonts?.ready.then(count);
    window.addEventListener('resize', count);
    return () => window.removeEventListener('resize', count);
  }, [key]);

  const set = (email: string, on: boolean) => setQuotePms(no, on ? [...pms, email] : pms.filter((x) => x !== email));
  const show = () => {
    setQuery('');
    setOpen(true);
  };

  const q = query.trim().toLowerCase();
  const known = PMS.filter((p) => !q || pmLabel(p.email).toLowerCase().includes(q));
  const added = pms.filter((e) => !PMS.some((p) => p.email === e) && (!q || e.includes(q)));
  const own = isEmail(q) && !PMS.some((p) => p.email === q) && !added.includes(q) ? [...added, q] : added;
  const only = known.length + own.length === 1 ? (known[0]?.email ?? own[0]) : null;

  const row = (email: string) => (
    <div key={email} className="bo-pmrow">
      <Checkbox checked={pms.includes(email)} onChange={(on) => set(email, on)}>
        {pmLabel(email)}
      </Checkbox>
    </div>
  );
  const chip = (email: string, live: boolean) => (
    <span key={email} className="ds-badge ds-badge--gray t-supporting bo-pmchip">
      <span className="bo-pmchip__text">{email}</span>
      {live ? (
        <button type="button" aria-label={`${email} 빼기`} onClick={() => set(email, false)}>
          <BoIcon name="x" size={12} />
        </button>
      ) : (
        <BoIcon name="x" size={12} />
      )}
    </span>
  );

  return (
    <div className="ds-field">
      <FieldLabel id={`${id}-label`}>담당 PM</FieldLabel>
      <div className="bo-pmfield" ref={ref}>
        <div className={`bo-pmfield__box ${open ? 'is-open' : ''}`}>
          <button
            ref={trigger}
            type="button"
            className="bo-pmfield__open"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={`담당 PM ${pms.length}명 · 찾아서 추가`}
            onClick={() => (open ? close() : show())}
          />
          <div className="bo-pmfield__chips">
            {pms.slice(0, fit).map((e) => chip(e, true))}
            {pms.length > fit && <span className="t-label bo-pmfield__more">+{pms.length - fit}</span>}
            {pms.length === 0 && <span className="t-body bo-muted">담당 PM을 선택하세요</span>}
          </div>
          <div className="bo-pmfield__chips bo-pmfield__measure" ref={measure} aria-hidden>
            {pms.map((e) => chip(e, false))}
            <span className="t-label">+{pms.length}</span>
          </div>
          <BoIcon name="chevron-down" size={16} className="bo-pmfield__icon" />
        </div>
        {open && (
          <div className="bo-pmpop" role="dialog" aria-label="담당 PM 찾기">
            <TextField
              className="bo-field-md"
              aria-label="담당 PM 이메일 입력 · 검색"
              placeholder="이메일 입력 · 검색"
              autoFocus
              value={query}
              onValueChange={setQuery}
              onKeyDown={(e) => {
                // 하나만 남았으면 Enter로 바로 넣습니다
                if (e.key !== 'Enter' || e.nativeEvent.isComposing || !only) return;
                if (!pms.includes(only)) set(only, true);
                setQuery('');
              }}
            />
            {known.length > 0 && <p className="bo-pmpop__cap t-supporting">카테고리별 담당 PM</p>}
            {known.map((p) => row(p.email))}
            {own.length > 0 && <p className="bo-pmpop__cap t-supporting">직접 입력</p>}
            {own.map(row)}
            {known.length + own.length === 0 && <p className="bo-pmpop__none t-supporting">목록에 없는 담당자는 이메일 주소를 끝까지 입력해 주세요</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * PM에게 전달 — 재발송. 접수할 때 시스템이 카테고리별 PM에게 이미 보냈으므로, 새로 등록한 PM에게만 보냅니다.
 *  팝오버(40000210:22255): 관리자가 등록한 PM(체크) / 시스템이 등록한 PM(발송됨 — 고를 수 없음) / 취소 · 발송
 *  다시 보낸 뒤 새로 넣은 PM이 없으면 버튼을 끕니다(40000210:22409)
 */
export function PmSend({ quote }: { quote: Quote }) {
  const [open, setOpen] = useState(false);
  const [off, setOff] = useState<string[]>([]);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const sent = sentTo(quote);
  const auto = autoSentTo(quote);
  const mine = quote.pms.filter((e) => !auto.has(e));
  const system = quote.pms.filter((e) => auto.has(e));
  const fresh = mine.filter((e) => !sent.has(e));
  const to = fresh.filter((e) => !off.includes(e));
  const resent = quote.sent.some((s) => !s.auto);

  const row = (email: string) => {
    const done = sent.has(email);
    return (
      <div key={email} className="bo-pmrow">
        <Checkbox checked={!done && !off.includes(email)} disabled={done} onChange={(on) => setOff((v) => (on ? v.filter((x) => x !== email) : [...v, email]))}>
          {pmLabel(email)}
        </Checkbox>
        {done && <Badge tone="gray">발송됨</Badge>}
      </div>
    );
  };

  return (
    <div className="bo-pmsend" ref={ref}>
      <Button
        variant="primary"
        size="md"
        disabled={!quote.pms.length || (resent && !fresh.length)}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOff([]);
          setOpen((v) => !v);
        }}
      >
        PM에게 전달
      </Button>
      {open && (
        <div className="bo-pmpop" role="dialog" aria-label="PM에게 전달">
          {mine.length > 0 && <p className="bo-pmpop__cap t-supporting">관리자가 등록한 PM</p>}
          {mine.map(row)}
          {system.length > 0 && <p className="bo-pmpop__cap t-supporting">시스템이 등록한 PM</p>}
          {system.map(row)}
          <div className="bo-pmpop__foot">
            <Button variant="ghost" size="md" onClick={close}>
              취소
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={!to.length}
              onClick={() => {
                sendToPms(quote.no, to);
                toast(to.length > 1 ? `${to[0]} 외 ${to.length - 1}명에게 전달했어요` : `${to[0]}에게 전달했어요`);
                close();
              }}
            >
              발송
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
