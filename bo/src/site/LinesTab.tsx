import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { FieldLabel, TextAreaField, TextField } from '../../../src/components/ui/Field';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { hasSheet, starterSheet, uid, type Attachment, type Lang, type Product } from '../data';
import { SpecSheet } from '../pages/SpecSheet';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Grip, SegmentedControl, Switch, useReorder } from '../ui/controls';
import { EmptyState } from '../ui/EmptyState';
import { DocModal, ProductModal } from './AddModal';
import { blankFeature, blankType, docView, l10n, lineProblems, say, typeName, typeNames, type L10n, type Line, type LineFeature, type LineType } from './linesData';
import { setSite, useSite } from './siteData';
import { ColHead, FieldError, LangSeg, PickRow, SaveButtons, Split, plusIcon } from './siteUi';
import './lines.css';

/** 저장 전 사본과 고른 줄 — 다른 줄 · 다른 탭에 다녀와도 남아 있습니다(새로고침하면 사라집니다) */
const kept = new Map<string, Line>();
let lastId = '';

/**
 * 주력 라인 — Figma 3639:96498(채움) · 3808:24073(타입 없음) · 3808:26704(새 타입) · 3805:20696(막 만든 규격표)
 *  왼쪽 479: '주력 라인 그룹' [그룹 추가] → 줄 56: 손잡이 · [이름 / 타입들] … 스위치, 고른 줄은 Core/Row Hover
 *  오른쪽: 라인(언어 · 이름 · 한 줄 소개) → 타입 [타입 추가] → 타입 상자
 */
export function LinesTab({ saveRef }: { saveRef: RefObject<() => void> }) {
  const lines = useSite((s) => s.lines);
  const [selId, setSelId] = useState(lastId);
  const sel = lines.find((l) => l.id === selId) ?? lines[0];
  const select = (id: string) => {
    lastId = id;
    setSelId(id);
  };
  const { rowProps, handleProps } = useReorder(lines, (next) => {
    setSite({ lines: next });
    toast('주력 라인 순서를 저장했어요');
  });
  const show = (l: Line, visible: boolean) => {
    setSite((s) => ({ lines: s.lines.map((x) => (x.id === l.id ? { ...x, visible } : x)) }));
    toast(visible ? `${say(l.name)}을(를) 사이트에 보여요` : `${say(l.name)}을(를) 사이트에서 숨겼어요`);
  };
  const add = () => {
    const l: Line = { id: uid('ln'), name: l10n('새 라인'), oneLine: l10n(), visible: false, types: [] };
    setSite((s) => ({ lines: [...s.lines, l] }));
    select(l.id);
    toast('그룹을 추가했어요 · 이름과 타입을 넣고 저장해 주세요');
  };

  return (
    <Split
      className="bo-split--lines"
      list={
        <>
          <ColHead
            title="주력 라인 그룹"
            desc="드래그해서 노출 순서를 변경할 수 있어요"
            action={
              <Button variant="secondary" size="sm" icon={plusIcon} onClick={add}>
                그룹 추가
              </Button>
            }
          />
          <ol className="bo-rows" aria-label="주력 라인 순서">
            {lines.map((l) => (
              <li key={l.id} {...rowProps(l.id)}>
                <PickRow
                  selected={l.id === sel?.id}
                  onSelect={() => select(l.id)}
                  grip={<Grip {...handleProps(l.id, say(l.name))} />}
                  title={say(l.name)}
                  sub={typeNames(l)}
                  switchLabel={`${say(l.name)} 사이트에 표시`}
                  checked={l.visible}
                  onToggle={(v) => show(l, v)}
                />
              </li>
            ))}
          </ol>
        </>
      }
      detail={sel ? <LineDetail key={sel.id} line={sel} onShow={(v) => show(sel, v)} saveRef={saveRef} /> : null}
    />
  );
}

function LineDetail({ line, onShow, saveRef }: { line: Line; onShow: (v: boolean) => void; saveRef: RefObject<() => void> }) {
  const [draft, setState] = useState(() => kept.get(line.id) ?? line);
  const [lang, setLang] = useState<Lang>('ja');
  const [typeId, setTypeId] = useState(draft.types[0]?.id ?? '');
  const [tried, setTried] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const type = draft.types.find((t) => t.id === typeId) ?? draft.types[0];
  const dirty = JSON.stringify({ ...draft, visible: line.visible }) !== JSON.stringify(line);
  const ja = lang === 'ja';

  const patch = (p: Partial<Line>) => {
    const next = { ...draft, ...p };
    kept.set(line.id, next);
    setState(next);
  };
  const patchType = (p: Partial<LineType>) => patch({ types: draft.types.map((t) => (t.id === type.id ? { ...t, ...p } : t)) });
  const problems = tried ? lineProblems(draft) : [];
  const err = (key: string, id?: string) => (ja ? problems.find((x) => x.key === key && x.typeId === id)?.text : undefined);

  const addType = () => {
    const t = blankType();
    patch({ types: [...draft.types, t] });
    setTypeId(t.id);
  };
  const removeType = () => {
    const i = draft.types.findIndex((t) => t.id === type.id);
    const types = draft.types.filter((t) => t.id !== type.id);
    patch({ types });
    setTypeId((types[i] ?? types[i - 1])?.id ?? '');
    toast('타입을 지웠어요 · 저장하면 반영돼요');
  };
  const save = () => {
    const first = lineProblems(draft)[0];
    if (first) {
      setTried(true);
      setLang('ja');
      if (first.typeId) setTypeId(first.typeId);
      toast(first.text);
      window.setTimeout(() => box.current?.querySelector('.is-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
      return;
    }
    if (!dirty) return toast('바뀐 내용이 없어요');
    setSite((s) => ({ lines: s.lines.map((l) => (l.id === line.id ? { ...draft, visible: l.visible } : l)) }));
    kept.delete(line.id);
    setTried(false);
    toast('주력 라인을 저장했어요');
  };
  const cancel = () => {
    kept.delete(line.id);
    setState(line);
    setTried(false);
    if (dirty) toast('바꾼 내용을 되돌렸어요');
  };
  // 머리의 '저장하기'도 같은 동작
  useEffect(() => {
    saveRef.current = save;
  });

  return (
    <div className="bo-line" ref={box}>
      <ColHead
        title={say(draft.name, lang) || '이름 없음'}
        desc={typeNames(draft, lang) || '\u00a0'}
        action={<SaveButtons extra={<Switch label="사이트에 표시" checked={line.visible} onChange={onShow} />} saveLabel="저장하기" onCancel={cancel} onSave={save} />}
      />
      <LangSeg value={lang} onChange={setLang} />
      <div className="bo-frow">
        <TextField className="bo-field-lg bo-w-280" label="라인 이름" required={ja} value={draft.name[lang]} placeholder={ja ? '예시) bright Implant' : draft.name.ja} onValueChange={(v) => patch({ name: { ...draft.name, [lang]: v } })} error={err('name')} />
        <TextField
          className="bo-field-lg bo-grow"
          label="한 줄 소개"
          required={ja}
          value={draft.oneLine[lang]}
          placeholder={(!ja && draft.oneLine.ja) || '예시) Bone Level과 Tissue Level, 증례에 맞춰 선택하세요.'}
          onValueChange={(v) => patch({ oneLine: { ...draft.oneLine, [lang]: v } })}
          error={err('oneLine')}
        />
      </div>
      <ColHead
        title="타입"
        desc="메인에서 탭 형태로 보여요"
        action={
          <Button variant="secondary" size="md" icon={plusIcon} onClick={addType}>
            타입 추가
          </Button>
        }
      />
      <div className="bo-line__box">
        {type ? (
          <>
            <div className="bo-line__types">
              <div>
                <SegmentedControl label="타입" value={type.id} onChange={setTypeId} options={draft.types.map((t) => ({ value: t.id, label: typeName(t, lang) }))} />
              </div>
              <Button variant="destructive" size="md" onClick={removeType}>
                타입 삭제
              </Button>
            </div>
            <TypeFields key={type.id} line={draft} type={type} lang={lang} patch={patchType} err={(k) => err(k, type.id)} />
          </>
        ) : (
          <EmptyState
            title="아직 타입이 없어요"
            desc="타입을 추가하면 이미지, 규격, 제품을 넣을 수 있어요"
            action={
              <Button variant="secondary" size="md" onClick={addType}>
                타입 추가하기
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}

const SUMMARY_HINT = [
  ['예시) 연결 방식', '예시) 10° Taper · 3.7 mm Deep'],
  ['예시) 직경', '예시) Ø3.0 – 6.0 (6종)'],
  ['예시) 길이', '예시) 5 – 15 mm (6종)'],
];

function TypeFields({ line, type, lang, patch, err }: { line: Line; type: LineType; lang: Lang; patch: (p: Partial<LineType>) => void; err: (key: string) => string | undefined }) {
  const products = useStore((s) => s.products);
  const [modal, setModal] = useState<{ name: 'product' } | { name: 'doc'; edit?: Attachment } | null>(null);
  const ja = lang === 'ja';
  const set = (t: L10n, v: string): L10n => ({ ...t, [lang]: v });
  /** 다른 언어의 빈 칸에는 대표 언어 글자를 흐리게 보여 줍니다 */
  const hint = (t: L10n, example: string) => (!ja && t.ja) || example;
  const place = `${say(line.name, lang) || '이름 없음'} · ${typeName(type, lang)}`;
  const items = type.products.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const close = () => setModal(null);

  return (
    <>
      <div className="bo-line__intro">
        <div className="ds-field">
          <FieldLabel required>대표 이미지</FieldLabel>
          <FieldError error={err('image')}>
            <LineImage src={type.image} onChange={(image) => patch({ image })} />
          </FieldError>
        </div>
        <div className="bo-line__texts">
          <TextField className="bo-field-lg bo-w-280" label="타입 이름" required={ja} value={type.name[lang]} placeholder={hint(type.name, '예시) Bone Level')} onValueChange={(v) => patch({ name: set(type.name, v) })} error={err('typeName')} />
          <TextAreaField
            label="타입 소개 문구"
            required={ja}
            value={type.desc[lang]}
            placeholder={hint(type.desc, '예시) 3.7 mm Deep Connection과 10° Taper Fit으로 보철을 견고하게 체결하는 타입입니다.')}
            onValueChange={(v) => patch({ desc: set(type.desc, v) })}
            error={err('desc')}
          />
          <div className="ds-field" role="group" aria-label="규격 요약">
            <FieldLabel required={ja}>규격 요약</FieldLabel>
            <FieldError error={err('summary')}>
              <div className="bo-line__summary">
                {type.summary.map((s, i) => {
                  const put = (p: Partial<typeof s>) => patch({ summary: type.summary.map((x, j) => (j === i ? { ...x, ...p } : x)) });
                  return (
                    <div key={i} className="bo-line__pair">
                      <TextField className="bo-field-lg" aria-label={`${i + 1}번째 규격 이름`} value={s.name[lang]} placeholder={hint(s.name, SUMMARY_HINT[i][0])} onValueChange={(v) => put({ name: set(s.name, v) })} />
                      <TextField className="bo-field-lg" aria-label={`${i + 1}번째 규격 값`} value={s.value[lang]} placeholder={hint(s.value, SUMMARY_HINT[i][1])} onValueChange={(v) => put({ value: set(s.value, v) })} />
                    </div>
                  );
                })}
              </div>
            </FieldError>
          </div>
        </div>
      </div>

      <Part
        title="특징"
        desc="드래그로 순서를 변경할 수 있어요"
        action={
          <Button variant="secondary" size="md" icon={plusIcon} onClick={() => patch({ features: [...type.features, blankFeature()] })}>
            특징 추가
          </Button>
        }
      >
        {type.features.length > 0 && <Features items={type.features} lang={lang} onChange={(features) => patch({ features })} />}
      </Part>

      <SpecSheet
        title={<p className="t-label">규격표</p>}
        sheet={type.sheet}
        onChange={(sheet) => patch({ sheet })}
        empty={
          <EmptyState
            compact
            dashed
            title="아직 규격이 없어요"
            desc="규격표 만들기를 눌러서 규격을 만들어 주세요"
            action={
              <Button variant="secondary" size="md" onClick={() => patch({ sheet: starterSheet() })}>
                규격표 만들기
              </Button>
            }
          />
        }
      />
      {hasSheet(type.sheet) && (
        <div className="bo-line__notes">
          <TextField className="bo-field-lg" label="표 오른쪽 위 문구" required={ja} value={type.noteTop[lang]} placeholder={hint(type.noteTop, '예시) 단위 mm')} onValueChange={(v) => patch({ noteTop: set(type.noteTop, v) })} error={err('noteTop')} />
          <TextField className="bo-field-lg" label="표 아래 문구" required={ja} value={type.noteBottom[lang]} placeholder={hint(type.noteBottom, '예시) 품번 체계 안내')} onValueChange={(v) => patch({ noteBottom: set(type.noteBottom, v) })} error={err('noteBottom')} />
        </div>
      )}

      <Part title="구성 제품" desc="앞 3개 제품이 메인에 보여요">
        <Products items={items} onChange={(next) => patch({ products: next.map((p) => p.id) })} onAdd={() => setModal({ name: 'product' })} />
      </Part>

      <Docs type={type} products={products} patch={patch} onAdd={(edit) => setModal({ name: 'doc', edit })} />

      {modal?.name === 'product' && (
        <ProductModal
          place={place}
          value={type.products}
          onClose={close}
          onApply={(ids) => {
            patch({ products: ids });
            close();
          }}
        />
      )}
      {modal?.name === 'doc' && (
        <DocModal
          place={place}
          productIds={type.products}
          value={type.docs}
          edit={modal.edit}
          onClose={close}
          onApply={(docs) => {
            patch({ docs });
            close();
          }}
        />
      )}
    </>
  );
}

/** 타입 상자 안의 구역 — [라벨 · 12 설명 … 버튼] · 16 · 내용 */
function Part({ title, desc, action, children }: { title: string; desc: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <section className="bo-line__part" aria-label={title}>
      <div className="bo-sheet__top">
        <div>
          <p className="t-label">{title}</p>
          <p className="t-supporting bo-soft">{desc}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** 대표 이미지 344 — 비어 있으면 점선 '이미지 추가하기', 있으면 마우스를 올렸을 때 삭제 버튼(제품 사진과 같은 동작) */
function LineImage({ src, onChange }: { src: string | null; onChange: (src: string | null) => void }) {
  if (src)
    return (
      <div className="bo-photo bo-line__image">
        <Thumbnail className="bo-photo__img" src={src} alt="대표 이미지" />
        <button type="button" className="bo-photo__remove" aria-label="대표 이미지 삭제" onClick={() => onChange(null)}>
          <BoIcon name="x" size={16} />
        </button>
      </div>
    );
  return (
    <label className="bo-tile bo-line__image t-body">
      이미지 추가하기
      <input
        type="file"
        accept="image/*"
        className="bo-sr"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange(URL.createObjectURL(f));
          e.target.value = '';
        }}
      />
    </label>
  );
}

/** 특징 — 손잡이 16 · 번호 20 · 제목 | 설명(최소 76, 줄 수만큼 늘어남) | 삭제 */
function Features({ items, lang, onChange }: { items: LineFeature[]; lang: Lang; onChange: (next: LineFeature[]) => void }) {
  const { rowProps, handleProps } = useReorder(items, onChange);
  const set = (id: string, key: 'title' | 'desc', v: string) => onChange(items.map((x) => (x.id === id ? { ...x, [key]: { ...x[key], [lang]: v } } : x)));
  return (
    <ol className="bo-feats">
      {items.map((f, i) => {
        const name = say(f.title, lang) || `${i + 1}번째 특징`;
        return (
          <li key={f.id} className="bo-feats__row" {...rowProps(f.id)}>
            <span className="bo-feats__head">
              <Grip {...handleProps(f.id, name)} />
              <span className="bo-feats__no t-body">{i + 1}</span>
              <TextField className="bo-field-lg bo-grow" aria-label={`${i + 1}번째 특징 제목`} value={f.title[lang]} placeholder={(lang !== 'ja' && f.title.ja) || '제목을 입력해 주세요'} onValueChange={(v) => set(f.id, 'title', v)} />
            </span>
            <textarea
              className="ds-field__control bo-feats__desc t-body"
              aria-label={`${i + 1}번째 특징 설명`}
              value={f.desc[lang]}
              placeholder={(lang !== 'ja' && f.desc.ja) || '설명을 입력해 주세요'}
              onChange={(e) => set(f.id, 'desc', e.target.value)}
            />
            <button type="button" className="bo-text-btn t-body" aria-label={`${name} 삭제`} onClick={() => onChange(items.filter((x) => x.id !== f.id))}>
              삭제
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** 구성 제품 — 카드 194(사진 186 · 이름 · 카테고리), 끝에 점선 '+ 제품 추가' 187. 순서와 삭제는 제품 사진과 같은 방식(끌기 · 마우스를 올리면 ×) */
function Products({ items, onChange, onAdd }: { items: Product[]; onChange: (next: Product[]) => void; onAdd: () => void }) {
  const cats = useStore((s) => s.categories);
  const { rowProps, handleProps } = useReorder(items, onChange, 'x');
  const add = (
    <button type="button" className="bo-tile bo-lprods__add t-body" onClick={onAdd}>
      + 제품 추가
    </button>
  );
  if (!items.length) return add;
  return (
    <ul className="bo-lprods">
      {items.map((p) => (
        <li key={p.id} className="bo-lprods__card" data-axis="x" {...rowProps(p.id)}>
          <div className="bo-photo bo-lprods__photo">
            <Thumbnail className="bo-photo__img" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} alt="" />
            <button type="button" className="bo-photo__drag" {...handleProps(p.id, p.name)} />
            <button type="button" className="bo-photo__remove" aria-label={`${p.name} 빼기`} onClick={() => onChange(items.filter((x) => x.id !== p.id))}>
              <BoIcon name="x" size={16} />
            </button>
          </div>
          <span className="t-label">{p.name}</span>
          <span className="t-label bo-muted">{cats.find((c) => c.id === p.categoryId)?.name.ko}</span>
        </li>
      ))}
      <li className="bo-lprods__card">{add}</li>
    </ul>
  );
}

/** 관련 자료 — 종류 160 · 자료명 280 · 언어 64 · 개정 48 · 파일 180 · 업로드 위치 160 · 동작(직접 올린 자료만 수정) */
function Docs({ type, products, patch, onAdd }: { type: LineType; products: Product[]; patch: (p: Partial<LineType>) => void; onAdd: (edit?: Attachment) => void }) {
  const rows = type.docs.filter((d) => docView(d, products));
  const { rowProps, handleProps } = useReorder(rows, (docs) => patch({ docs }));
  const none = !type.products.some((id) => products.find((p) => p.id === id)?.files.length);
  if (!rows.length)
    return (
      <Part title="관련 자료" desc="주력 라인 페이지 맨 아래에 보여요">
        <EmptyState
          compact
          dashed
          title={none ? '구성 제품에 올린 자료가 없어요' : '아직 추가한 자료가 없어요'}
          desc={none ? '제품 편집의 ‘자료 다운로드’에 올리거나 여기에서 직접 올려요' : '자료 추가하기를 눌러서 구성 제품의 자료를 골라 주세요'}
          action={
            <Button variant="secondary" size="md" onClick={() => onAdd()}>
              자료 추가하기
            </Button>
          }
        />
      </Part>
    );
  return (
    <Part
      title="관련 자료"
      desc="주력 라인 페이지 맨 아래에 보여요"
      action={
        <Button variant="secondary" size="md" icon={plusIcon} onClick={() => onAdd()}>
          자료 추가
        </Button>
      }
    >
      <div className="bo-ldocs">
        <div className="bo-ldocs__head t-supporting bo-muted" aria-hidden>
          {['종류', '자료명', '언어', '개정', '파일', '업로드 위치'].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <ol className="bo-ldocs__list">
          {rows.map((d) => {
            const v = docView(d, products)!;
            return (
              <li key={d.id} className="bo-ldocs__row t-body" {...rowProps(d.id)}>
                <Grip {...handleProps(d.id, v.title)} />
                <span>{v.kind}</span>
                <span className="t-label bo-ldocs__title">{v.title}</span>
                <span>{v.lang}</span>
                <span>{v.rev}</span>
                <span>{v.fileName}</span>
                <span>{v.place}</span>
                <span className="bo-ldocs__end">
                  {d.own && (
                    <button type="button" className="bo-text-btn t-body" aria-label={`${v.title} 수정`} onClick={() => onAdd(d.own)}>
                      수정
                    </button>
                  )}
                  <button type="button" className="bo-text-btn t-body" aria-label={`${v.title} 빼기`} onClick={() => patch({ docs: type.docs.filter((x) => x.id !== d.id) })}>
                    빼기
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </Part>
  );
}
