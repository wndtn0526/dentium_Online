import { useState, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { Checkbox } from '../../../src/components/ui/Checkbox';
import { TextField } from '../../../src/components/ui/Field';
import { SideNavItem } from '../../../src/components/ui/SideNav';
import { categoryPath, LANGS, langLabel, lineFileKinds, uid, type Attachment, type Lang, type Product } from '../data';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { ListThumb, Modal, SegmentedControl, Select } from '../ui/controls';
import { EmptyState } from '../ui/EmptyState';
import { docView, type LineDoc } from './linesData';
import { PickFinder } from './PickFinder';
import { FileInput } from './siteUi';
import './addModal.css';

type Picked = { id: string; start: ReactNode; name: string; sub: string };

/**
 * 고르는 창 — Figma 자료 추가 3761:21537 · 3805:19253 · 3805:19769 (1200 × 620)
 *  제품 추가 40000068:22804 — 왼쪽은 추천 제품의 '제품 찾기'를 창에 맞춘 것, 오른쪽 머리는 제목만
 *  머리 73 → [고르기 820 | 지금 목록 380] → 아래 69(취소 · 적용). '적용'을 눌러야 화면에 들어가고, 저장은 화면의 '저장하기'에서 합니다.
 */
function AddModal({ title, listTitle, place, picked, onRemove, onClose, onApply, children }: { title: string; listTitle: string; place?: string; picked: Picked[]; onRemove: (id: string) => void; onClose: () => void; onApply: () => void; children: ReactNode }) {
  return (
    <Modal
      title={title}
      width={1200}
      className={`bo-addm ${place ? '' : 'bo-addm--product'}`.trim()}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button variant="primary" onClick={onApply}>
            적용
          </Button>
        </>
      }
    >
      <div className="bo-addm__body">
        <div className="bo-addm__left">{children}</div>
        <section className="bo-addm__right" aria-label={listTitle}>
          <div className="bo-addm__scroll">
            <div>
              <h3 className="t-h3">{listTitle}</h3>
              {place && <p className="t-supporting bo-soft">{place}</p>}
            </div>
            <ul className="bo-addm__picked">
              {picked.map((x) => (
                <li key={x.id} className="bo-order-row">
                  <span className="bo-order-row__main">
                    {x.start}
                    <span className="bo-addm__text">
                      <span className="t-body">{x.name}</span>
                      <span className="t-supporting bo-soft">{x.sub}</span>
                    </span>
                  </span>
                  <Button variant="ghost" size="sm" aria-label={`${x.name} 빼기`} onClick={() => onRemove(x.id)}>
                    빼기
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </Modal>
  );
}

/** 제품 추가 — 주력 라인 '구성 제품' · 신제품 '최근 공급 시작 제품' · 기획전 '제품 및 혜택' */
export function ProductModal({ listTitle, value, onClose, onApply }: { listTitle: string; value: string[]; onClose: () => void; onApply: (ids: string[]) => void }) {
  const products = useStore((s) => s.products);
  const cats = useStore((s) => s.categories);
  const [ids, setIds] = useState(value);
  const remove = (id: string) => setIds((v) => v.filter((x) => x !== id));
  return (
    <AddModal
      title="제품 추가"
      listTitle={listTitle}
      picked={ids.flatMap((id) => {
        const p = products.find((x) => x.id === id);
        return p ? [{ id, start: <ListThumb size={40} src={p.photos[0]?.src} />, name: p.name, sub: categoryPath(cats, p.categoryId) }] : [];
      })}
      onRemove={remove}
      onClose={onClose}
      onApply={() => onApply(ids)}
    >
      <PickFinder
        inModal
        title="제품 찾기"
        items={products.map((p) => ({ id: p.id, categoryId: p.categoryId, name: p.name, keywords: p.code, thumb: p.photos[0]?.src ?? null }))}
        picked={ids}
        onToggle={(id, on) => (on ? setIds((v) => [...v, id]) : remove(id))}
      />
    </AddModal>
  );
}

const blankFile = (): Attachment => ({ id: uid('own'), kind: 'protocol', title: '', lang: 'ja', rev: '', fileName: '' });
const langOptions = LANGS.map((l) => ({ value: l, label: langLabel[l] }));
const ALL = '';

/**
 * 자료 추가 — [제품에 올린 자료 | 직접 올리기]
 *  제품에 올린 자료: 구성 제품의 '자료 다운로드' 파일을 체크해서 넣습니다. 직접 올리기: 내용을 채워 '관련 자료 목록에 추가'.
 *  edit를 주면 직접 올린 그 자료를 고치는 상태로 열립니다.
 */
export function DocModal({ place, productIds, value, edit, onClose, onApply }: { place: string; productIds: string[]; value: LineDoc[]; edit?: Attachment; onClose: () => void; onApply: (docs: LineDoc[]) => void }) {
  const products = useStore((s) => s.products);
  const [mode, setMode] = useState<'product' | 'own'>(edit ? 'own' : 'product');
  const [docs, setDocs] = useState(value);
  const [pid, setPid] = useState(ALL);
  const [form, setForm] = useState<Attachment>(edit ?? blankFile());
  const [tried, setTried] = useState(false);
  const editing = docs.some((d) => d.id === form.id);

  const own = productIds.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const all = own.flatMap((p) => p.files.map((f) => ({ id: `${p.id}/${f.id}`, pid: p.id })));
  const shown = all.filter((x) => pid === ALL || x.pid === pid).map((x) => docView({ id: x.id }, products)!);
  const sel = own.find((p) => p.id === pid);

  const missing = { file: !form.fileName, title: !form.title.trim(), rev: !form.rev.trim() };
  const invalid = missing.file || missing.title || missing.rev;
  const put = (list: LineDoc[]): LineDoc[] => {
    const next = { id: form.id, own: { ...form, title: form.title.trim(), rev: form.rev.trim() } };
    return editing ? list.map((d) => (d.id === form.id ? next : d)) : [...list, next];
  };
  const addForm = () => {
    if (invalid) return setTried(true);
    setDocs(put(docs));
    setForm(blankFile());
    setTried(false);
  };
  /** 적다가 만 직접 올리기 내용이 있으면 함께 넣습니다 — 빠진 값이 있으면 그 칸을 알려 주고 창을 닫지 않습니다 */
  const apply = () => {
    const started = editing || !!form.fileName || !!form.title.trim();
    if (started && invalid) {
      setMode('own');
      setTried(true);
      return toast('직접 올리기에 빠진 내용이 있어요');
    }
    onApply(started ? put(docs) : docs);
  };
  const patch = (p: Partial<Attachment>) => setForm((f) => ({ ...f, ...p }));

  return (
    <AddModal
      title="자료 추가"
      listTitle="관련 자료"
      place={place}
      picked={docs.flatMap((d) => {
        const v = docView(d, products);
        return v ? [{ id: v.id, start: <BoIcon name="file-text" size={16} />, name: v.title, sub: `${v.kind} · ${v.own ? '직접 올림' : v.place}` }] : [];
      })}
      onRemove={(id) => {
        setDocs((v) => v.filter((d) => d.id !== id));
        if (id === form.id) setForm(blankFile());
      }}
      onClose={onClose}
      onApply={apply}
    >
      <div className="bo-addm__mode">
        <SegmentedControl
          label="올리는 방법"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'product', label: '제품에 올린 자료' },
            { value: 'own', label: '직접 올리기' },
          ]}
        />
      </div>
      {mode === 'product' ? (
        <div className="bo-addm__cols">
          <ul className="bo-addm__tree" aria-label="구성 제품">
            {[{ id: ALL, name: '전체', count: all.length }, ...own.map((p) => ({ id: p.id, name: p.name, count: p.files.length }))].map((x) => (
              <li key={x.id}>
                <SideNavItem label={x.name} labelStyle="t-body" selected={x.id === pid} aria-current={x.id === pid ? 'true' : undefined} end={<Badge tone="gray">{x.count}</Badge>} onClick={() => setPid(x.id)} />
              </li>
            ))}
          </ul>
          <div className="bo-addm__files">
            <div className="bo-addm__scroll bo-addm__scroll--flush">
              {shown.length ? (
                <>
                  <div className="bo-addm__count">
                    <span className="t-label">{sel?.name ?? '전체'}</span>
                    <span className="bo-soft">{shown.length}개</span>
                  </div>
                  <ul className="bo-addm__rows">
                    {shown.map((v) => (
                      <li key={v.id} className="bo-find__row">
                        <Checkbox checked={docs.some((d) => d.id === v.id)} onChange={(on) => setDocs((list) => (on ? [...list, { id: v.id }] : list.filter((d) => d.id !== v.id)))}>
                          <span className="bo-find__text">
                            <span className="bo-find__name">{v.title}</span>
                            <span className="t-supporting bo-soft">
                              {v.kind} · {v.place}
                            </span>
                          </span>
                        </Checkbox>
                        <span className="t-supporting bo-addm__meta">{[v.lang, v.rev && `개정 ${v.rev}`].filter(Boolean).join(' · ')}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <EmptyState
                  title={sel ? '이 제품에 올린 자료가 없어요' : '구성 제품에 올린 자료가 없어요'}
                  desc="제품 편집의 ‘자료 다운로드’에 올리거나 여기에서 직접 올려요"
                  action={
                    <Button variant="secondary" size="md" onClick={() => setMode('own')}>
                      직접 올리기
                    </Button>
                  }
                />
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bo-addm__form">
          <p className="t-body bo-muted">내용을 입력하고 ‘목록에 추가’를 누르면 오른쪽 관련 자료에 추가됩니다</p>
          <FileInput
            label="파일"
            required
            soft
            size="md"
            accept="application/pdf"
            description="제품 관리에서 올리지 않은 자료를 올려요"
            fileName={form.fileName}
            onFile={(_, name) => {
              if (!/\.pdf$/i.test(name)) return toast('PDF 파일만 올릴 수 있어요');
              patch({ fileName: name, title: form.title || name.replace(/\.pdf$/i, '') });
            }}
            error={tried && missing.file ? '파일을 올려 주세요' : undefined}
          />
          <TextField className="bo-field-lg" label="자료명" required value={form.title} placeholder="자료명을 입력해 주세요" onValueChange={(title) => patch({ title })} error={tried && missing.title ? '자료명을 입력해 주세요' : undefined} />
          <div className="bo-addm__trio">
            <Select label="종류" required listTitle="종류" options={lineFileKinds} value={form.kind} onChange={(v) => patch({ kind: v as Attachment['kind'] })} />
            <Select label="언어" required listTitle="언어" options={langOptions} value={form.lang} onChange={(v) => patch({ lang: v as Lang })} />
            <TextField className="bo-field-lg" label="개정" required value={form.rev} placeholder="25.12" onValueChange={(rev) => patch({ rev })} error={tried && missing.rev ? '개정을 입력해 주세요' : undefined} />
          </div>
          <span className="bo-addm__add">
            <Button variant="secondary" onClick={addForm}>
              {editing ? '수정한 내용 반영' : '관련 자료 목록에 추가'}
            </Button>
          </span>
        </div>
      )}
    </AddModal>
  );
}
