import { useState } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { AlertDialog } from '../../../src/components/ui/Dialog';
import { TextField } from '../../../src/components/ui/Field';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { TokenButton } from '../../../src/components/ui/Token';
import { today, uid, type Lang } from '../data';
import { href } from '../router';
import { toast, useStore } from '../store';
import { StatusChip, Switch } from '../ui/controls';
import { dot, setSite, texts, useSite, type Promo, type PromoItem } from './siteData';
import { ColHead, DetailHead, koOr, LangSeg, PeriodField, PickRow, ProductPickModal, Split, SubHead, plusIcon, useDraft } from './siteUi';

type Phase = 'live' | 'scheduled' | 'ended';
const phaseOf = (p: Pick<Promo, 'from' | 'to'>, now: string): Phase => (p.from && now < p.from ? 'scheduled' : p.to && now > p.to ? 'ended' : 'live');
const phaseLabel: Record<Phase, string> = { live: '진행 중', scheduled: '예정', ended: '종료' };
const phaseTone: Record<Phase, 'green' | 'blue' | 'gray'> = { live: 'green', scheduled: 'blue', ended: 'gray' };
const shortRange = (from: string, to: string) => (from && to ? `${dot(from)} ~ ${from.slice(0, 4) === to.slice(0, 4) ? dot(to).slice(6) : dot(to)}` : '기간 없음');

/**
 * 기획전 — 와이어프레임 3465:8934
 *  기획전 페이지에 진행 중인 기획전이 보이고, 아래 기획전 캘린더는 입력한 기간에 맞춰 자동으로 채워집니다.
 *  왼쪽: 기획전 목록 — 상태 칩(전체 · 진행 중 · 예정 · 종료) · [이름 / 기간 · 제품 수] · 상태 배지 · 스위치
 *  오른쪽: 기획전 편집 — 제목 · 기간 · 한 줄 설명(언어별) · 제품 · 혜택 표("기간 한정" · "수량 한정"은 눌러서 켜고 끔)
 */
export function PromosTab() {
  const promos = useSite((s) => s.promos);
  const now = today();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [selId, setSelId] = useState(promos[0]?.id ?? '');
  const sel = promos.find((p) => p.id === selId) ?? promos[0];
  const count = (ph: Phase) => promos.filter((p) => phaseOf(p, now) === ph).length;
  const list = promos.filter((p) => !phase || phaseOf(p, now) === phase);
  const add = () => {
    const p: Promo = { id: uid('pm'), title: texts(), from: '', to: '', desc: texts(), visible: false, items: [] };
    setSite((s) => ({ promos: [p, ...s.promos] }));
    setPhase(null);
    setSelId(p.id);
    toast('기획전을 추가했어요 · 제목과 기간을 넣고 저장해 주세요');
  };
  return (
    <Split
      list={
        <>
          <ColHead
            title="기획전"
            desc="켠 기획전만 사이트에 보입니다"
            action={
              <Button variant="secondary" size="sm" icon={plusIcon} onClick={add}>
                기획전 추가
              </Button>
            }
          />
          <div className="bo-list__filters bo-rows__chips">
            <StatusChip label="전체" count={promos.length} active={phase === null} tone="info" onClick={() => setPhase(null)} />
            {(['live', 'scheduled', 'ended'] as Phase[]).map((ph) => (
              <StatusChip key={ph} label={phaseLabel[ph]} count={count(ph)} active={phase === ph} tone={phaseTone[ph]} onClick={() => setPhase(phase === ph ? null : ph)} />
            ))}
          </div>
          <ul className="bo-rows">
            {list.map((p) => {
              const ph = phaseOf(p, now);
              return (
                <li key={p.id}>
                  <PickRow
                    selected={p.id === sel?.id}
                    onSelect={() => setSelId(p.id)}
                    title={koOr(p.title) || '새 기획전'}
                    sub={`${shortRange(p.from, p.to)} · 제품 ${p.items.length}개`}
                    switchLabel={`${koOr(p.title)} 사이트에 표시`}
                    checked={p.visible}
                    onToggle={(v) => {
                      setSite((s) => ({ promos: s.promos.map((x) => (x.id === p.id ? { ...x, visible: v } : x)) }));
                      toast(v ? '기획전을 사이트에 표시해요' : '기획전을 사이트에서 숨겼어요');
                    }}
                    badge={<Badge tone={phaseTone[ph]}>{phaseLabel[ph]}</Badge>}
                  />
                </li>
              );
            })}
            {!list.length && <li className="bo-cat__none t-body bo-muted">이 상태의 기획전이 없어요</li>}
          </ul>
        </>
      }
      detail={sel ? <PromoDetail key={sel.id} promo={sel} now={now} onDeleted={() => setSelId(promos.find((p) => p.id !== sel.id)?.id ?? '')} /> : null}
    />
  );
}

function PromoDetail({ promo, now, onDeleted }: { promo: Promo; now: string; onDeleted: () => void }) {
  const products = useStore((s) => s.products);
  const { draft, setDraft, dirty, reset } = useDraft(promo, promo.id);
  const [lang, setLang] = useState<Lang>('ja');
  const [tried, setTried] = useState(false);
  const [picking, setPicking] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const patch = (p: Partial<Promo>) => setDraft((d) => ({ ...d, ...p }));
  const patchItem = (id: string, p: Partial<PromoItem>) => patch({ items: draft.items.map((x) => (x.productId === id ? { ...x, ...p } : x)) });
  const save = () => {
    setTried(true);
    if (!draft.title.ja.trim()) return toast('日本語 기획전 제목을 입력해 주세요');
    if (!draft.from || !draft.to) return toast('기획전 기간을 골라 주세요');
    if (!dirty) return toast('바뀐 내용이 없어요');
    setSite((s) => ({ promos: s.promos.map((p) => (p.id === draft.id ? draft : p)) }));
    setTried(false);
    toast('기획전을 저장했어요 · 기획전 캘린더에 기간이 반영돼요');
  };
  const ph = phaseOf(draft, now);
  return (
    <>
      <DetailHead
        eyebrow={phaseLabel[ph]}
        title={koOr(draft.title) || '새 기획전'}
        extra={
          <>
            <Switch
              label="사이트에 표시"
              checked={draft.visible}
              onChange={(v) => {
                setSite((s) => ({ promos: s.promos.map((p) => (p.id === promo.id ? { ...p, visible: v } : p)) }));
                patch({ visible: v });
                toast(v ? '기획전을 사이트에 표시해요' : '기획전을 사이트에서 숨겼어요');
              }}
            />
            <Button variant="ghost" size="md" onClick={() => setConfirm(true)}>
              삭제
            </Button>
          </>
        }
        onCancel={() => {
          reset();
          setTried(false);
          if (dirty) toast('바꾼 내용을 되돌렸어요');
        }}
        onSave={save}
      />
      <LangSeg value={lang} onChange={setLang} note="제목과 설명은 언어마다 따로 입력합니다" filled={(l) => !!draft.title[l].trim()} />
      <div className="bo-frow">
        <TextField
          className="bo-field-lg bo-grow"
          label="기획전 제목"
          required={lang === 'ja'}
          value={draft.title[lang]}
          onValueChange={(v) => patch({ title: { ...draft.title, [lang]: v } })}
          error={tried && lang === 'ja' && !draft.title.ja.trim() ? '기획전 제목을 입력해 주세요.' : undefined}
        />
        <PeriodField className="bo-w-248" label="기간"
          required description="캘린더에 이 기간이 채워져요" value={{ from: draft.from, to: draft.to }} onChange={(v) => patch({ from: v.from, to: v.to })} />
      </div>
      <TextField className="bo-field-lg" label="한 줄 설명" value={draft.desc[lang]} onValueChange={(v) => patch({ desc: { ...draft.desc, [lang]: v } })} />

      <section className="bo-site-sec" aria-label="제품 · 혜택">
        <SubHead
          title="제품 · 혜택"
          desc="'기간 한정' · '수량 한정'은 눌러서 켜고 끕니다. 사이트에는 가격 대신 혜택 내용만 보입니다."
          action={
            <Button variant="secondary" size="sm" icon={plusIcon} onClick={() => setPicking(true)}>
              제품 추가
            </Button>
          }
        />
        {draft.items.length ? (
          <div className="bo-table-wrap">
            <table className="bo-table bo-promo__table">
              <colgroup>
                <col style={{ width: 220 }} />
                <col />
                <col />
                <col style={{ width: 130 }} />
                <col style={{ width: 196 }} />
                <col style={{ width: 64 }} />
              </colgroup>
              <thead>
                <tr className="t-label">
                  <th scope="col">제품</th>
                  <th scope="col">구성 · 규격 요약</th>
                  <th scope="col">혜택 내용</th>
                  <th scope="col">사진 띠 문구</th>
                  <th scope="col">표시</th>
                  <th scope="col">빼기</th>
                </tr>
              </thead>
              <tbody className="t-body">
                {draft.items.map((it) => {
                  const p = products.find((x) => x.id === it.productId);
                  if (!p) return null;
                  return (
                    <tr key={it.productId}>
                      <td>
                        <span className="bo-excl__product">
                          <Thumbnail className="bo-thumb-32" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} alt="" />
                          <a className="bo-table__name" href={href.edit(p.id)}>
                            {p.name}
                          </a>
                        </span>
                      </td>
                      <td>
                        <TextField className="bo-field-md" aria-label={`${p.name} 구성 · 규격 요약`} value={it.summary} onValueChange={(v) => patchItem(it.productId, { summary: v })} />
                      </td>
                      <td>
                        <TextField className="bo-field-md" aria-label={`${p.name} 혜택 내용`} placeholder="예) 5개 문의 시 1개 더" value={it.benefit} onValueChange={(v) => patchItem(it.productId, { benefit: v })} />
                      </td>
                      <td>
                        <TextField className="bo-field-md" aria-label={`${p.name} 사진 띠 문구`} placeholder="예) 1+1" value={it.ribbon} onValueChange={(v) => patchItem(it.productId, { ribbon: v })} />
                      </td>
                      <td>
                        <span className="bo-promo__flags">
                          <TokenButton tone={it.limitedTime ? 'blue' : 'default'} size="md" aria-pressed={it.limitedTime} onClick={() => patchItem(it.productId, { limitedTime: !it.limitedTime })}>
                            기간 한정
                          </TokenButton>
                          <TokenButton tone={it.limitedQty ? 'blue' : 'default'} size="md" aria-pressed={it.limitedQty} onClick={() => patchItem(it.productId, { limitedQty: !it.limitedQty })}>
                            수량 한정
                          </TokenButton>
                        </span>
                      </td>
                      <td>
                        <button type="button" className="bo-text-btn t-body" onClick={() => patch({ items: draft.items.filter((x) => x.productId !== it.productId) })}>
                          빼기
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="bo-cat__none t-body bo-muted">제품 추가로 기획전에 보일 제품과 혜택을 넣어 주세요.</p>
        )}
      </section>
      {picking && (
        <ProductPickModal
          products={products}
          added={draft.items.map((x) => x.productId)}
          onAdd={(id) => patch({ items: [...draft.items, { productId: id, summary: '', benefit: '', ribbon: '', limitedTime: false, limitedQty: false }] })}
          onClose={() => setPicking(false)}
        />
      )}
      {confirm && (
        <AlertDialog
          title="기획전을 삭제할까요?"
          description={`${koOr(draft.title) || '새 기획전'}이(가) 기획전 페이지와 캘린더에서 사라져요.`}
          onClose={() => setConfirm(false)}
          actions={[
            { label: '취소', variant: 'secondary', onClick: () => setConfirm(false) },
            {
              label: '삭제',
              variant: 'primary',
              onClick: () => {
                setSite((s) => ({ promos: s.promos.filter((p) => p.id !== promo.id) }));
                setConfirm(false);
                onDeleted();
                toast('기획전을 삭제했어요');
              },
            },
          ]}
        />
      )}
    </>
  );
}
