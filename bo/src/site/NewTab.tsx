import { useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { AlertDialog } from '../../../src/components/ui/Dialog';
import { TextField } from '../../../src/components/ui/Field';
import { uid, type Lang, type Product } from '../data';
import { href } from '../router';
import { toast, useStore } from '../store';
import { Select, Switch } from '../ui/controls';
import { dot, linkOptions, setSite, texts, useSite, type NewItem, type Strip } from './siteData';
import { ColHead, DetailHead, ImageBox, ImageInput, koOr, LangSeg, OrderList, PickRow, ProductCards, ProductPickModal, Split, SubHead, plusIcon, useDraft } from './siteUi';

/**
 * 신제품 — 와이어프레임 3465:8692
 *  신제품 페이지에 혜택 안내 띠 → 이번 달 신제품 → 최근 출시 제품 순으로 보입니다.
 *  왼쪽: 혜택 안내 띠(저장) · 이번 달 신제품 목록(스위치) · 최근 출시 제품(순서 · 빼기, 바로 저장)
 *  오른쪽: 이번 달 신제품 편집 — 키비주얼 · 신제품명 · 출시일 · 핵심 특징 3 · 구성 제품("NEW" 표시와 출시일이 붙어 보임)
 */
export function NewTab() {
  const products = useStore((s) => s.products);
  const { news, recent, strip } = useSite((s) => s);
  const [selId, setSelId] = useState(news[0]?.id ?? '');
  const [picking, setPicking] = useState(false);
  const sel = news.find((n) => n.id === selId) ?? news[0];
  const recentItems = recent.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const add = () => {
    const n: NewItem = { id: uid('nw'), name: texts(), date: '', visible: false, image: null, features: [texts(), texts(), texts()], products: [] };
    setSite((s) => ({ news: [...s.news, n] }));
    setSelId(n.id);
    toast('신제품을 추가했어요 · 이름과 출시일을 넣고 저장해 주세요');
  };
  return (
    <Split
      list={
        <>
          <StripCard strip={strip} />
          <section className="bo-site-sec" aria-label="이번 달 신제품">
            <ColHead
              title="이번 달 신제품"
              desc="켠 신제품이 신제품 페이지 위쪽에 보입니다"
              action={
                <Button variant="secondary" size="sm" icon={plusIcon} onClick={add}>
                  신제품 추가
                </Button>
              }
            />
            <ul className="bo-rows">
              {news.map((n) => (
                <li key={n.id}>
                  <PickRow
                    selected={n.id === sel?.id}
                    onSelect={() => setSelId(n.id)}
                    title={koOr(n.name) || '새 신제품'}
                    sub={`${n.date ? `${dot(n.date)} 출시` : '출시일 없음'} · 구성 제품 ${n.products.length}개`}
                    switchLabel={`${koOr(n.name)} 사이트에 표시`}
                    checked={n.visible}
                    onToggle={(v) => {
                      setSite((s) => ({ news: s.news.map((x) => (x.id === n.id ? { ...x, visible: v } : x)) }));
                      toast(v ? '신제품을 사이트에 표시해요' : '신제품을 사이트에서 숨겼어요');
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>
          <section className="bo-site-sec bo-site-sec--pad" aria-label="최근 출시 제품">
            <SubHead
              title="최근 출시 제품"
              desc="신제품 페이지 아래쪽에 이 순서로 보입니다 · 바로 저장"
              action={
                <Button variant="secondary" size="sm" icon={plusIcon} onClick={() => setPicking(true)}>
                  제품 추가
                </Button>
              }
            />
            <OrderList
              label="최근 출시 제품 순서"
              items={recentItems}
              onChange={(next) => {
                setSite({ recent: next.map((p) => p.id) });
                toast(next.length < recentItems.length ? '최근 출시 제품에서 뺐어요' : '순서를 저장했어요');
              }}
              render={(p) => ({ name: p.name, link: href.edit(p.id) })}
            />
          </section>
          {picking && (
            <ProductPickModal
              title="최근 출시 제품 추가"
              products={products}
              added={recent}
              onAdd={(id) => {
                setSite((s) => ({ recent: [...s.recent, id] }));
                toast('최근 출시 제품에 넣었어요');
              }}
              onClose={() => setPicking(false)}
            />
          )}
        </>
      }
      detail={sel ? <NewDetail key={sel.id} item={sel} index={news.indexOf(sel)} onDeleted={() => setSelId(news.find((n) => n.id !== sel.id)?.id ?? '')} /> : null}
    />
  );
}

/** 혜택 안내 띠 — 사이트에 표시 · 혜택 문구 · 한 줄 설명 · 연결 페이지 (저장) */
function StripCard({ strip }: { strip: Strip }) {
  const { draft, setDraft, dirty } = useDraft(strip, 'strip');
  const [lang, setLang] = useState<Lang>('ja');
  const patch = (p: Partial<Strip>) => setDraft((d) => ({ ...d, ...p }));
  return (
    <section className="bo-card bo-strip" aria-labelledby="strip-title">
      <div className="bo-card__row">
        <h2 id="strip-title" className="t-h3">
          혜택 안내 띠
        </h2>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            if (!dirty) return toast('바뀐 내용이 없어요');
            if (draft.visible && !draft.text.ja.trim()) return toast('日本語 혜택 문구를 입력해 주세요');
            setSite({ strip: draft });
            toast('혜택 안내 띠를 저장했어요');
          }}
        >
          저장
        </Button>
      </div>
      <Switch label="사이트에 표시" checked={draft.visible} onChange={(v) => patch({ visible: v })} />
      <LangSeg value={lang} onChange={setLang} filled={(l) => !!draft.text[l].trim()} />
      <TextField className="bo-field-lg" label="혜택 문구" required={lang === 'ja'} value={draft.text[lang]} placeholder="예) 신제품 문의 시 샘플을 드려요" onValueChange={(v) => patch({ text: { ...draft.text, [lang]: v } })} />
      <TextField className="bo-field-lg" label="한 줄 설명" value={draft.desc[lang]} onValueChange={(v) => patch({ desc: { ...draft.desc, [lang]: v } })} />
      <Select label="연결 페이지" placeholder="이동할 페이지를 선택해 주세요" options={linkOptions} value={draft.link} onChange={(v) => patch({ link: v })} />
    </section>
  );
}

function NewDetail({ item, index, onDeleted }: { item: NewItem; index: number; onDeleted: () => void }) {
  const products = useStore((s) => s.products);
  const { draft, setDraft, dirty, reset } = useDraft(item, item.id);
  const [lang, setLang] = useState<Lang>('ja');
  const [tried, setTried] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const patch = (p: Partial<NewItem>) => setDraft((d) => ({ ...d, ...p }));
  const save = () => {
    setTried(true);
    if (!draft.name.ja.trim()) return toast('日本語 신제품명을 입력해 주세요');
    if (!draft.date) return toast('출시일을 골라 주세요');
    if (!dirty) return toast('바뀐 내용이 없어요');
    setSite((s) => ({ news: s.news.map((n) => (n.id === draft.id ? draft : n)) }));
    setTried(false);
    toast('신제품을 저장했어요');
  };
  return (
    <>
      <DetailHead
        eyebrow={`이번 달 신제품 ${index + 1}`}
        title={koOr(draft.name) || '새 신제품'}
        extra={
          <>
            <Switch
              label="사이트에 표시"
              checked={draft.visible}
              onChange={(v) => {
                setSite((s) => ({ news: s.news.map((n) => (n.id === item.id ? { ...n, visible: v } : n)) }));
                patch({ visible: v });
                toast(v ? '신제품을 사이트에 표시해요' : '신제품을 사이트에서 숨겼어요');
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
      <LangSeg value={lang} onChange={setLang} note="아래 문구는 언어마다 따로 입력합니다" filled={(l) => !!draft.name[l].trim()} />
      <div className="bo-newtab">
        <div className="bo-newtab__visual">
          <span className="ds-field__label t-label">키비주얼</span>
          <ImageBox className="bo-newtab__box" src={draft.image} label="키비주얼" size="340 × 255" />
          <ImageInput className="bo-w-full" label="이미지 바꾸기" onFile={(url) => patch({ image: url })} />
        </div>
        <div className="bo-newtab__fields">
          <TextField
            className="bo-field-lg"
            label="신제품명"
            required={lang === 'ja'}
            value={draft.name[lang]}
            onValueChange={(v) => patch({ name: { ...draft.name, [lang]: v } })}
            error={tried && lang === 'ja' && !draft.name.ja.trim() ? '신제품명을 입력해 주세요.' : undefined}
          />
          <TextField
            className="bo-field-lg bo-w-248"
            label="출시일"
            required
            type="date"
            value={draft.date}
            onValueChange={(v) => patch({ date: v })}
            error={tried && !draft.date ? '출시일을 골라 주세요.' : undefined}
          />
          <div className="bo-specs">
            <span className="ds-field__label t-label">핵심 특징</span>
            {draft.features.map((f, i) => (
              <TextField
                key={i}
                className="bo-field-lg"
                aria-label={`핵심 특징 ${i + 1}`}
                placeholder={`핵심 특징 ${i + 1}`}
                value={f[lang]}
                onValueChange={(v) => patch({ features: draft.features.map((x, j) => (j === i ? { ...x, [lang]: v } : x)) as NewItem['features'] })}
              />
            ))}
          </div>
        </div>
      </div>
      <section className="bo-site-sec" aria-label="구성 제품">
        <SubHead title="구성 제품" desc="'NEW' 표시와 출시일이 붙어 보입니다 · 끌어서 순서를 바꿉니다" />
        <ProductCards ids={draft.products} onChange={(ids) => patch({ products: ids })} products={products} tag={<span className="t-supporting bo-muted">NEW{draft.date ? ` · ${dot(draft.date)}` : ''}</span>} />
      </section>
      {confirm && (
        <AlertDialog
          title="신제품을 삭제할까요?"
          description={`${koOr(draft.name) || '새 신제품'}이(가) 신제품 페이지에서 사라져요. 제품은 지워지지 않아요.`}
          onClose={() => setConfirm(false)}
          actions={[
            { label: '취소', variant: 'secondary', onClick: () => setConfirm(false) },
            {
              label: '삭제',
              variant: 'primary',
              onClick: () => {
                setSite((s) => ({ news: s.news.filter((n) => n.id !== item.id) }));
                setConfirm(false);
                onDeleted();
                toast('신제품을 삭제했어요');
              },
            },
          ]}
        />
      )}
    </>
  );
}
