import { useState } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { AlertDialog } from '../../../src/components/ui/Dialog';
import { TextField } from '../../../src/components/ui/Field';
import { Tabs } from '../../../src/components/ui/Tabs';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { uid, type Lang } from '../data';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Grip, Switch, useReorder } from '../ui/controls';
import { setSite, texts, useSite, type Line, type LineType } from './siteData';
import { ColHead, DetailHead, ImageBox, ImageInput, koOr, LangSeg, PickRow, ProductCards, Split, SubHead, plusIcon, useDraft } from './siteUi';

/**
 * 주력 라인 — 와이어프레임 3498:9103
 *  메인 "주력 라인"에 맨 위 라인이, 주력 라인 페이지에 전체 라인이 보입니다.
 *  왼쪽: 라인 목록(끌어서 순서 · 맨 위가 "메인" · 스위치)  오른쪽: 라인 편집 — 라인명 · 한 줄 소개(언어별) · 타입(대표 이미지 · 이름 · 규격 요약) · 구성 제품(앞의 3개가 메인)
 */
export function LinesTab() {
  const lines = useSite((s) => s.lines);
  const [selId, setSelId] = useState(lines[0]?.id ?? '');
  const sel = lines.find((l) => l.id === selId) ?? lines[0];
  const { rowProps, handleProps } = useReorder(lines, (next) => {
    setSite({ lines: next });
    toast(`라인 순서를 저장했어요 · 메인에는 ${koOr(next[0].name)}이(가) 보여요`);
  });
  const add = () => {
    const l: Line = { id: uid('ln'), name: texts(), oneLine: texts(), visible: false, image: null, types: [], products: [] };
    setSite((s) => ({ lines: [...s.lines, l] }));
    setSelId(l.id);
    toast('라인을 추가했어요 · 라인명을 넣고 저장해 주세요');
  };
  return (
    <Split
      list={
        <>
          <ColHead
            title="라인"
            desc="끌어서 순서를 바꿉니다 · 맨 위 라인이 메인에 보입니다"
            action={
              <Button variant="secondary" size="sm" icon={plusIcon} onClick={add}>
                라인 추가
              </Button>
            }
          />
          <ol className="bo-rows" aria-label="라인 순서">
            {lines.map((l, i) => (
              <li key={l.id} {...rowProps(l.id)}>
                <PickRow
                  selected={l.id === sel?.id}
                  onSelect={() => setSelId(l.id)}
                  grip={<Grip {...handleProps(l.id, koOr(l.name) || '새 라인')} />}
                  thumb={<Thumbnail className="bo-thumb-32" src={l.image ?? undefined} variant={l.image ? 'image' : 'placeholder'} iconSize={16} alt="" />}
                  title={koOr(l.name) || '새 라인'}
                  sub={l.types.length ? l.types.map((t) => t.name).join(' · ') : '타입 없음'}
                  switchLabel={`${koOr(l.name)} 사이트에 표시`}
                  checked={l.visible}
                  onToggle={(v) => {
                    setSite((s) => ({ lines: s.lines.map((x) => (x.id === l.id ? { ...x, visible: v } : x)) }));
                    toast(v ? '라인을 사이트에 표시해요' : '라인을 사이트에서 숨겼어요');
                  }}
                  badge={i === 0 ? <Badge tone="blue">메인</Badge> : undefined}
                  badgeSlot
                />
              </li>
            ))}
          </ol>
        </>
      }
      detail={sel ? <LineDetail key={sel.id} line={sel} index={lines.indexOf(sel)} onDeleted={() => setSelId(lines.find((l) => l.id !== sel.id)?.id ?? '')} /> : null}
    />
  );
}

function LineDetail({ line, index, onDeleted }: { line: Line; index: number; onDeleted: () => void }) {
  const products = useStore((s) => s.products);
  const { draft, setDraft, dirty, reset } = useDraft(line, line.id);
  const [lang, setLang] = useState<Lang>('ja');
  const [typeId, setTypeId] = useState(line.types[0]?.id ?? '');
  const [confirm, setConfirm] = useState(false);
  const [tried, setTried] = useState(false);
  const patch = (p: Partial<Line>) => setDraft((d) => ({ ...d, ...p }));
  const type = draft.types.find((t) => t.id === typeId) ?? draft.types[0];
  const patchType = (p: Partial<LineType>) => patch({ types: draft.types.map((t) => (t.id === type.id ? { ...t, ...p } : t)) });

  const save = () => {
    setTried(true);
    if (!draft.name.ja.trim()) return toast('日本語 라인명을 입력해 주세요');
    if (draft.types.some((t) => !t.name.trim())) return toast('타입 이름을 입력해 주세요');
    if (!dirty) return toast('바뀐 내용이 없어요');
    setSite((s) => ({ lines: s.lines.map((l) => (l.id === draft.id ? draft : l)) }));
    setTried(false);
    toast('라인을 저장했어요');
  };
  const addType = () => {
    const t: LineType = { id: uid('tp'), name: '', image: null, specs: [{ id: uid('sp'), label: '', value: '' }] };
    patch({ types: [...draft.types, t] });
    setTypeId(t.id);
  };

  return (
    <>
      <DetailHead
        eyebrow={`주력 라인 ${index + 1}`}
        title={koOr(draft.name) || '새 라인'}
        extra={
          <>
            <Switch
              label="사이트에 표시"
              checked={draft.visible}
              onChange={(v) => {
                setSite((s) => ({ lines: s.lines.map((l) => (l.id === line.id ? { ...l, visible: v } : l)) }));
                patch({ visible: v });
                toast(v ? '라인을 사이트에 표시해요' : '라인을 사이트에서 숨겼어요');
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
      <div className="bo-frow">
        <TextField
          className="bo-field-lg bo-w-320"
          label="라인명"
          required={lang === 'ja'}
          value={draft.name[lang]}
          placeholder="예) bright Implant"
          onValueChange={(v) => patch({ name: { ...draft.name, [lang]: v } })}
          error={tried && lang === 'ja' && !draft.name.ja.trim() ? '라인명을 입력해 주세요.' : undefined}
        />
        <TextField className="bo-field-lg bo-grow" label="한 줄 소개" value={draft.oneLine[lang]} placeholder="라인을 한 줄로 소개해 주세요" onValueChange={(v) => patch({ oneLine: { ...draft.oneLine, [lang]: v } })} />
      </div>

      <section className="bo-site-sec" aria-label="타입">
        <SubHead
          title="타입"
          desc="주력 라인 페이지에 타입마다 대표 이미지와 규격 요약이 보입니다"
          action={
            <Button variant="secondary" size="sm" icon={plusIcon} onClick={addType}>
              타입 추가
            </Button>
          }
        />
        {type ? (
          <div className="bo-card">
            <div className="bo-card__head">
              <Tabs tabs={draft.types.map((t) => ({ id: t.id, label: t.name || '새 타입' }))} value={type.id} onChange={setTypeId} label="타입" idPrefix="line-type" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const rest = draft.types.filter((t) => t.id !== type.id);
                  patch({ types: rest });
                  setTypeId(rest[0]?.id ?? '');
                }}
              >
                타입 삭제
              </Button>
            </div>
            <div className="bo-type">
              <div className="bo-type__image">
                <span className="ds-field__label t-label">
                  대표 이미지 <span className="t-supporting bo-muted">∙ 필수</span>
                </span>
                <ImageBox className="bo-type__box" src={type.image} label="대표 이미지" size="300 × 210" />
                <ImageInput className="bo-w-full" label="이미지 바꾸기" fileName={undefined} onFile={(url) => patchType({ image: url })} />
              </div>
              <div className="bo-type__fields">
                <TextField
                  className="bo-field-lg"
                  label="타입 이름"
                  required
                  value={type.name}
                  placeholder="예) Bone Level"
                  onValueChange={(v) => patchType({ name: v })}
                  error={tried && !type.name.trim() ? '타입 이름을 입력해 주세요.' : undefined}
                />
                <div className="bo-specs">
                  <span className="ds-field__label t-label">규격 요약</span>
                  {type.specs.map((sp) => (
                    <div key={sp.id} className="bo-specs__row">
                      <TextField
                        className="bo-field-lg bo-w-140"
                        aria-label="항목"
                        placeholder="항목"
                        value={sp.label}
                        onValueChange={(v) => patchType({ specs: type.specs.map((x) => (x.id === sp.id ? { ...x, label: v } : x)) })}
                      />
                      <TextField
                        className="bo-field-lg bo-grow"
                        aria-label={`${sp.label || '항목'} 값`}
                        placeholder="값"
                        value={sp.value}
                        onValueChange={(v) => patchType({ specs: type.specs.map((x) => (x.id === sp.id ? { ...x, value: v } : x)) })}
                      />
                      <button type="button" className="bo-icon-btn" aria-label={`${sp.label || '항목'} 줄 삭제`} onClick={() => patchType({ specs: type.specs.filter((x) => x.id !== sp.id) })}>
                        <BoIcon name="trash-2" size={16} />
                      </button>
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" icon={plusIcon} onClick={() => patchType({ specs: [...type.specs, { id: uid('sp'), label: '', value: '' }] })}>
                    줄 추가
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="bo-cat__none t-body bo-muted">타입이 없어요. 타입 추가로 Bone Level · Tissue Level처럼 나눠 넣을 수 있어요.</p>
        )}
      </section>

      <section className="bo-site-sec" aria-label="구성 제품">
        <SubHead title="구성 제품" desc="끌어서 순서를 바꿉니다 · 앞의 3개가 메인에 보입니다" />
        <ProductCards ids={draft.products} onChange={(ids) => patch({ products: ids })} products={products} highlight={3} />
      </section>

      {confirm && (
        <AlertDialog
          title="라인을 삭제할까요?"
          description={`${koOr(draft.name) || '새 라인'} 라인과 타입 · 구성 제품 설정이 사라져요. 제품은 지워지지 않아요.`}
          onClose={() => setConfirm(false)}
          actions={[
            { label: '취소', variant: 'secondary', onClick: () => setConfirm(false) },
            {
              label: '삭제',
              variant: 'primary',
              onClick: () => {
                setSite((s) => ({ lines: s.lines.filter((l) => l.id !== line.id) }));
                setConfirm(false);
                onDeleted();
                toast('라인을 삭제했어요');
              },
            },
          ]}
        />
      )}
    </>
  );
}
