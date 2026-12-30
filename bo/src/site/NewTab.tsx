import { useRef, useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { Divider } from '../../../src/components/ui/Divider';
import { FieldLabel, TextField } from '../../../src/components/ui/Field';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { formatDate, type Lang, type Product } from '../data';
import { toast, useStore } from '../store';
import { Grip, ListThumb, Select, Switch, useReorder } from '../ui/controls';
import { EmptyState } from '../ui/EmptyState';
import { ProductModal } from './AddModal';
import { ImageSlot, Part, ProductCards, productsOf } from './productParts';
import { ProductPickButton } from './ProductPicker';
import { linkOptions, setSite, useSite } from './siteData';
import { ColHead, DraftButtons, LangSeg, PeriodField, PickRow, problemsOf, SaveButtons, Split, plusIcon, useKeptDraft, useRequired } from './siteUi';
import { blankNewItem, type NewItem } from './tabsData';
import './newTab.css';

/** 고른 줄 — 다른 탭에 다녀와도 남아 있습니다 */
let lastId = '';

/**
 * 신제품 — Figma 3819:28571
 *  위: 띠 배너 설정(신제품 페이지 맨 위 띠) → 선 → [이번 달 신제품 목록 479 | 고른 신제품]
 *  맨 아래 '최근 공급 시작 제품'은 페이지에 하나뿐인 구역이라, 어느 신제품에서 고쳐도 같은 목록입니다.
 */
export function NewTab() {
  const products = useStore((s) => s.products);
  const news = useSite((s) => s.news);
  const [selId, setSelId] = useState(lastId);
  const sel = news.find((n) => n.id === selId) ?? news[0];
  const select = (id: string) => {
    lastId = id;
    setSelId(id);
  };
  const { rowProps, handleProps } = useReorder(news, (next) => {
    setSite({ news: next });
    toast('신제품 순서를 저장했어요');
  });
  const productOf = (n: NewItem) => products.find((p) => p.id === n.productId);
  const nameOf = (n: NewItem) => productOf(n)?.name ?? '지워진 제품';
  const show = (n: NewItem, visible: boolean) => {
    setSite((s) => ({ news: s.news.map((x) => (x.id === n.id ? { ...x, visible } : x)) }));
    toast(visible ? `${nameOf(n)}을(를) 사이트에 보여요` : `${nameOf(n)}을(를) 사이트에서 숨겼어요`);
  };
  const add = (productId: string) => {
    const n = blankNewItem(productId);
    setSite((s) => ({ news: [...s.news, n] }));
    select(n.id);
    toast('목록 맨 아래에 추가했어요 · 내용을 넣고 스위치를 켜면 사이트에 보여요');
  };

  return (
    <>
      <StripForm />
      <Divider />
      <Split
        className="bo-split--lines"
        list={
          <>
            <ColHead title="이번 달 신제품" desc="드래그해서 순서를 변경해요" action={<ProductPickButton label="신제품 추가" onPick={add} />} />
            <ol className="bo-rows" aria-label="이번 달 신제품 순서">
              {news.map((n) => (
                <li key={n.id} {...rowProps(n.id)}>
                  <PickRow
                    selected={n.id === sel?.id}
                    onSelect={() => select(n.id)}
                    grip={<Grip {...handleProps(n.id, nameOf(n))} />}
                    thumb={<ListThumb size={40} src={productOf(n)?.photos[0]?.src} />}
                    title={nameOf(n)}
                    sub={n.from ? `${formatDate(n.from)} 공급 시작` : '공급 시작일 없음'}
                    switchLabel={`${nameOf(n)} 사이트에 표시`}
                    checked={n.visible}
                    onToggle={(v) => show(n, v)}
                  />
                </li>
              ))}
            </ol>
          </>
        }
        detail={sel ? <NewDetail key={sel.id} item={sel} no={news.indexOf(sel) + 1} products={products} /> : null}
      />
    </>
  );
}

/** 띠 배너 설정 — [표시 스위치 · 혜택 문구 · 한 줄 설명 · 연결 페이지]. 스위치는 바로 반영되고 문구는 저장하기를 눌러야 반영됩니다. */
function StripForm() {
  const { visible, ...source } = useSite((s) => s.strip);
  const { draft, setDraft, dirty, done } = useKeptDraft('strip', source);
  const box = useRef<HTMLElement>(null);
  const need = useRequired(problemsOf([!!draft.benefit.trim(), 'benefit', '혜택 문구를 입력해 주세요'], [!!draft.line.trim(), 'line', '한 줄 설명을 입력해 주세요']), box);
  return (
    <section className="bo-line bo-strip" aria-label="띠 배너 설정" ref={box}>
      <ColHead
        title="띠 배너 설정"
        desc="페이지 상단에 있는 띠 배너 영역에 들어갈 문구와 랜딩을 설정해요"
        action={
          <SaveButtons
            saveLabel="저장하기"
            onSave={() => {
              if (!need.check()) return;
              if (!dirty) return toast('바뀐 내용이 없어요');
              setSite((s) => ({ strip: { ...draft, visible: s.strip.visible } }));
              done();
              toast('띠 배너를 저장했어요');
            }}
          />
        }
      />
      <div className="bo-strip__row">
        <Switch
          label="띠 배너 표시"
          checked={visible}
          onChange={(v) => {
            setSite((s) => ({ strip: { ...s.strip, visible: v } }));
            toast(v ? '띠 배너를 다시 보여요' : '띠 배너를 숨겼어요');
          }}
        />
        <TextField className="bo-field-lg" label="혜택 문구" required value={draft.benefit} placeholder="예시) 문의하고 신제품을 먼저 써보세요!" onValueChange={(benefit) => setDraft({ ...draft, benefit })} error={need.err('benefit')} />
        <TextField className="bo-field-lg" label="한 줄 설명" required value={draft.line} placeholder="예시) 첫 문의 고객 대상 소량 구성 샘플 제공" onValueChange={(line) => setDraft({ ...draft, line })} error={need.err('line')} />
        <Select label="연결 페이지" value={draft.link} options={linkOptions} placeholder="이동할 페이지를 선택해 주세요" onChange={(link) => setDraft({ ...draft, link })} />
      </div>
    </section>
  );
}

function NewDetail({ item, no, products }: { item: NewItem; no: number; products: Product[] }) {
  const { visible: _, ...source } = item;
  const mine = useKeptDraft(`new/${item.id}`, source);
  const savedRecent = useSite((s) => s.recent);
  const recent = useKeptDraft('new/recent', savedRecent);
  const [lang, setLang] = useState<Lang>('ja');
  const [adding, setAdding] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const { draft } = mine;
  const ja = lang === 'ja';
  const patch = (p: Partial<typeof draft>) => mine.setDraft({ ...draft, ...p });
  const need = useRequired(
    problemsOf([!!draft.name.ja.trim(), 'name', '라인 이름을 입력해 주세요'], [!!draft.oneLine.ja.trim(), 'oneLine', '한 줄 소개를 입력해 주세요'], [!!draft.from, 'from', '일본 공급 시작일을 골라 주세요']),
    box,
    () => setLang('ja'),
  );
  const product = products.find((p) => p.id === draft.productId);
  const title = product?.name ?? '지워진 제품';
  const order = `이번 달 신제품 ${no}`;

  return (
    <div className="bo-line" ref={box}>
      <div className="bo-new__top">
        <ColHead
          title={title}
          desc={order}
          action={
            <DraftButtons
              dirty={mine.dirty || recent.dirty}
              check={need.check}
              onReset={() => {
                mine.reset();
                recent.reset();
                need.clear();
              }}
              onSave={() => {
                setSite((s) => ({ news: s.news.map((n) => (n.id === item.id ? { ...draft, visible: n.visible } : n)), recent: recent.draft }));
                mine.done();
                recent.done();
                toast('신제품을 저장했어요');
              }}
            />
          }
        />
        <div className="bo-new__product">
          <Thumbnail bordered className="bo-new__photo" src={product?.photos[0]?.src} variant={product?.photos[0] ? 'image' : 'placeholder'} alt="" />
          <div className="bo-new__info t-body">
            <span className="bo-muted">{order}</span>
            <span className="t-h3">{title}</span>
            <span className="bo-muted">{product?.code || '품번 없음'}</span>
          </div>
          <ProductPickButton label="제품 바꾸기" align="right" current={draft.productId} onPick={(productId) => patch({ productId })} />
        </div>
        <p className="t-body bo-muted">이미지, 카테고리, 제품명, 품번은 연결한 제품에서 가져옵니다</p>
      </div>
      <LangSeg value={lang} onChange={setLang} />
      <div className="bo-frow">
        <TextField className="bo-field-lg bo-w-280" label="라인 이름" required={ja} value={draft.name[lang]} placeholder={(!ja && draft.name.ja) || '예시) bright Implant'} onValueChange={(v) => patch({ name: { ...draft.name, [lang]: v } })} error={ja ? need.err('name') : undefined} />
        <TextField
          className="bo-field-lg bo-grow"
          label="한 줄 소개"
          required={ja}
          value={draft.oneLine[lang]}
          placeholder={(!ja && draft.oneLine.ja) || '예시) Bone Level과 Tissue Level, 증례에 맞춰 선택하세요.'}
          onValueChange={(v) => patch({ oneLine: { ...draft.oneLine, [lang]: v } })}
          error={ja ? need.err('oneLine') : undefined}
        />
      </div>
      <div className="bo-frow">
        <div className="ds-field bo-w-280">
          <FieldLabel>키비주얼</FieldLabel>
          <ImageSlot className="bo-new__visual" label="키비주얼" src={draft.visual} onChange={(visual) => patch({ visual })} />
        </div>
        <div className="bo-new__facts">
          <PeriodField single className="bo-w-248" label="일본 공급 시작일" required value={{ from: draft.from, to: draft.from }} onChange={(v) => patch({ from: v.from })} error={need.err('from')} />
          <div className="ds-field" role="group" aria-label="핵심 특징">
            <FieldLabel>핵심 특징</FieldLabel>
            <div className="bo-line__summary">
              {draft.points.map((p, i) => (
                <TextField
                  key={i}
                  className="bo-field-lg"
                  aria-label={`핵심 특징 ${i + 1}`}
                  value={p[lang]}
                  placeholder={(!ja && p.ja) || `특징 ${i + 1}`}
                  onValueChange={(v) => patch({ points: draft.points.map((x, j) => (j === i ? { ...x, [lang]: v } : x)) })}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <Divider />
      <Part
        title="최근 공급 시작 제품"
        desc="드래그 해서 순서를 변경해요"
        action={
          <Button variant="secondary" size="md" icon={plusIcon} onClick={() => setAdding(true)}>
            제품 추가
          </Button>
        }
      >
        {recent.draft.length ? (
          <ProductCards items={productsOf(recent.draft, products)} onChange={(next) => recent.setDraft(next.map((p) => p.id))} />
        ) : (
          <EmptyState compact dashed title="아직 추가한 제품이 없어요" desc="제품 추가를 눌러서 최근 공급을 시작한 제품을 골라 주세요" />
        )}
      </Part>
      {adding && (
        <ProductModal
          listTitle="최근 공급 시작 제품"
          value={recent.draft}
          onClose={() => setAdding(false)}
          onApply={(ids) => {
            recent.setDraft(ids);
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}
