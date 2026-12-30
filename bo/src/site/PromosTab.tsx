import { useRef, useState } from 'react';
import { Badge, type BadgeTone } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { TextField } from '../../../src/components/ui/Field';
import { today, type Lang } from '../data';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { DateInput, Grip, useReorder } from '../ui/controls';
import { EmptyState } from '../ui/EmptyState';
import { ProductModal } from './AddModal';
import { say, type L10n } from './linesData';
import { Part } from './productParts';
import { periodText, setSite, useSite } from './siteData';
import { ColHead, DraftButtons, LangSeg, PeriodField, PickRow, problemsOf, Split, plusIcon, useKeptDraft, useRequired } from './siteUi';
import { blankPromo, blankPromoItem, promoState, promoStateLabel, type Promo, type PromoItem, type PromoState } from './tabsData';
import './promosTab.css';

let lastId = '';

const TONE: Record<PromoState, BadgeTone> = { live: 'green', scheduled: 'blue', ended: 'gray' };
const FILTERS = ['all', 'live', 'scheduled', 'ended'] as const;
type Filter = (typeof FILTERS)[number];

/**
 * 기획전 — Figma 40000075:23758
 *  왼쪽 479: '기획전' [기획전 추가] → 상태 배지(전체 · 진행 중 · 예정 · 종료 — 누르면 그 상태만) → 줄 56
 *  오른쪽: 언어 · 제목 · 기간 · 소개 문구 · 캘린더 문구 → 제품 및 혜택 표
 */
export function PromosTab() {
  const promos = useSite((s) => s.promos);
  const [selId, setSelId] = useState(lastId);
  const [filter, setFilter] = useState<Filter>('all');
  const now = today();
  const shown = promos.filter((p) => filter === 'all' || promoState(p, now) === filter);
  const sel = promos.find((p) => p.id === selId) ?? promos[0];
  const select = (id: string) => {
    lastId = id;
    setSelId(id);
  };
  const { rowProps, handleProps } = useReorder(shown, (next) => {
    // 상태로 거른 채 옮기면 보이는 줄끼리만 자리를 바꿉니다
    const queue = [...next];
    setSite({ promos: promos.map((p) => (shown.includes(p) ? queue.shift()! : p)) });
    toast('기획전 순서를 저장했어요');
  });
  const nameOf = (p: Promo) => say(p.title) || '제목 없음';
  const show = (p: Promo, visible: boolean) => {
    setSite((s) => ({ promos: s.promos.map((x) => (x.id === p.id ? { ...x, visible } : x)) }));
    toast(visible ? `${nameOf(p)}을(를) 사이트에 보여요` : `${nameOf(p)}을(를) 사이트에서 숨겼어요`);
  };
  const add = () => {
    const p = blankPromo();
    setSite((s) => ({ promos: [...s.promos, p] }));
    setFilter('all');
    select(p.id);
    toast('목록 맨 아래에 추가했어요 · 내용을 넣고 스위치를 켜면 사이트에 보여요');
  };

  return (
    <Split
      className="bo-split--promos"
      list={
        <>
          <ColHead
            title="기획전"
            action={
              <Button variant="secondary" size="md" onClick={add}>
                기획전 추가
              </Button>
            }
          />
          <div className="bo-promos">
            <div className="bo-promos__filter" role="group" aria-label="상태로 보기">
              {FILTERS.map((f) => (
                <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>
                  <Badge tone={f === 'all' ? (filter === 'all' ? 'info' : 'gray') : TONE[f]}>
                    {f === 'all' ? '전체' : promoStateLabel[f]} {f === 'all' ? promos.length : promos.filter((p) => promoState(p, now) === f).length}
                  </Badge>
                </button>
              ))}
            </div>
            {shown.length ? (
              <ol className="bo-rows" aria-label="기획전 순서">
                {shown.map((p) => {
                  const state = promoState(p, now);
                  return (
                    <li key={p.id} {...rowProps(p.id)}>
                      <PickRow
                        selected={p.id === sel?.id}
                        onSelect={() => select(p.id)}
                        grip={<Grip {...handleProps(p.id, nameOf(p))} />}
                        title={nameOf(p)}
                        sub={`${periodText(p.from, p.to)} · 제품 ${p.items.length}개`}
                        switchLabel={`${nameOf(p)} 사이트에 표시`}
                        checked={p.visible}
                        onToggle={(v) => show(p, v)}
                        badge={<Badge tone={TONE[state]}>{promoStateLabel[state]}</Badge>}
                      />
                    </li>
                  );
                })}
              </ol>
            ) : (
              <EmptyState compact title={`${filter === 'all' ? '등록한' : promoStateLabel[filter]} 기획전이 없어요`} />
            )}
          </div>
        </>
      }
      detail={sel ? <PromoDetail key={sel.id} promo={sel} now={now} /> : null}
    />
  );
}

function PromoDetail({ promo, now }: { promo: Promo; now: string }) {
  const { visible: _, ...source } = promo;
  const { draft, setDraft, dirty, done, reset } = useKeptDraft(`promo/${promo.id}`, source);
  const [lang, setLang] = useState<Lang>('ja');
  const [adding, setAdding] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const ja = lang === 'ja';
  const patch = (p: Partial<typeof draft>) => setDraft({ ...draft, ...p });
  const need = useRequired(problemsOf([!!draft.title.ja.trim(), 'title', '기획전 제목을 입력해 주세요'], [!!draft.from && !!draft.to, 'period', '시작일과 종료일을 골라 주세요']), box, () => setLang('ja'));
  /** 다른 언어의 빈 칸에는 대표 언어 글자를 흐리게 보여 줍니다 */
  const text = (key: 'title' | 'intro' | 'calendar', example: string) => ({
    value: draft[key][lang],
    placeholder: (!ja && draft[key].ja) || example,
    onValueChange: (v: string) => patch({ [key]: { ...draft[key], [lang]: v } }),
  });

  return (
    <div className="bo-line" ref={box}>
      <ColHead
        title={say(draft.title, lang) || '제목 없음'}
        desc={promoStateLabel[promoState(draft, now)]}
        action={
          <DraftButtons
            dirty={dirty}
            check={need.check}
            onReset={() => {
              reset();
              need.clear();
            }}
            onSave={() => {
              setSite((s) => ({ promos: s.promos.map((p) => (p.id === promo.id ? { ...draft, visible: p.visible } : p)) }));
              done();
              toast('기획전을 저장했어요');
            }}
          />
        }
      />
      <LangSeg value={lang} onChange={setLang} />
      <div className="bo-promo__fields">
        <TextField className="bo-field-lg" label="기획전 제목" required={ja} {...text('title', '예시) 신년맞이 감사 이벤트')} error={ja ? need.err('title') : undefined} />
        <PeriodField className="bo-w-248" label="기획전 기간" required value={draft} onChange={({ from, to }) => patch({ from, to })} error={need.err('period')} />
        <TextField className="bo-field-lg" label="소개 문구" {...text('intro', '예시) 올해 첫 문의 고객님께 추가 구성 혜택을 제공합니다.')} />
        <TextField className="bo-field-lg" label="캘린더 문구" {...text('calendar', '예시) 올해 첫 문의 고객')} />
      </div>
      <Part
        tight
        title="제품 및 혜택"
        desc="드래그 해서 순서를 변경해요"
        action={
          <Button variant="secondary" size="md" icon={plusIcon} onClick={() => setAdding(true)}>
            제품 추가
          </Button>
        }
      >
        {draft.items.length ? (
          <ItemTable items={draft.items} lang={lang} onChange={(items) => patch({ items })} />
        ) : (
          <EmptyState compact dashed title="아직 추가한 제품이 없어요" desc="제품 추가를 눌러서 기획전에 넣을 제품을 골라 주세요" />
        )}
      </Part>
      {adding && (
        <ProductModal
          listTitle="제품 및 혜택"
          value={draft.items.map((x) => x.id)}
          onClose={() => setAdding(false)}
          onApply={(ids) => {
            patch({ items: ids.map((id) => draft.items.find((x) => x.id === id) ?? blankPromoItem(id)) });
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}

const COLS = ['제품', '구성 및 규격 요약', '혜택 내용', '사진 띠 문구', '마감일', '태그'];

/** 제품 및 혜택 — [손잡이 · 제품 144 | 180 | 1fr | 1fr | 마감일 248 | 1fr | 빼기 32] 간격 8 */
function ItemTable({ items, lang, onChange }: { items: PromoItem[]; lang: Lang; onChange: (next: PromoItem[]) => void }) {
  const products = useStore((s) => s.products);
  const cats = useStore((s) => s.categories);
  const { rowProps, handleProps } = useReorder(items, onChange);
  const patch = (id: string, p: Partial<PromoItem>) => onChange(items.map((x) => (x.id === id ? { ...x, ...p } : x)));
  return (
    <div className="bo-ptable">
      <div className="bo-ptable__head t-label" aria-hidden>
        {COLS.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <ol className="bo-ptable__rows">
        {items.map((it) => {
          const p = products.find((x) => x.id === it.id);
          const name = p?.name ?? '지워진 제품';
          const cell = (key: 'summary' | 'benefit' | 'strip' | 'tag', col: string) => {
            const t: L10n = it[key];
            return (
              <span className="bo-ptable__cell" data-label={col}>
                <TextField className="bo-field-md" aria-label={`${name} ${col}`} value={t[lang]} placeholder={(lang !== 'ja' && t.ja) || undefined} onValueChange={(v) => patch(it.id, { [key]: { ...t, [lang]: v } })} />
              </span>
            );
          };
          return (
            <li key={it.id} className="bo-ptable__row" {...rowProps(it.id)}>
              <span className="bo-ptable__product">
                <Grip {...handleProps(it.id, name)} />
                <span>
                  <span className="t-label">{name}</span>
                  <span className="t-supporting bo-muted">{cats.find((c) => c.id === p?.categoryId)?.name.ko}</span>
                </span>
              </span>
              {cell('summary', COLS[1])}
              {cell('benefit', COLS[2])}
              {cell('strip', COLS[3])}
              <span className="bo-ptable__cell" data-label={COLS[4]}>
                <DateInput size="md" value={it} onChange={({ from, to }) => patch(it.id, { from, to })} placeholder="날짜를 선택해 주세요" />
              </span>
              {cell('tag', COLS[5])}
              <Button size="md" iconOnly className="bo-ptable__remove" aria-label={`${name} 빼기`} icon={<BoIcon name="trash-2" size={16} />} onClick={() => onChange(items.filter((x) => x.id !== it.id))} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
