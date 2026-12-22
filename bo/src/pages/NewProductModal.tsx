import { useState } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { SelectField, TextField } from '../../../src/components/ui/Field';
import { blankProduct, categoryPath, copyProduct, statusLabel, type Status } from '../data';
import { go, href } from '../router';
import { addProduct, toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Modal, RadioItem, SearchInput } from '../ui/controls';
import './NewProductModal.css';

const statusBadge: Record<Status, 'green' | 'gray'> = { public: 'green', ready: 'gray', hidden: 'gray' };

/**
 * 새 제품 등록 — Figma 3397:54010 → 기존 제품을 복사해서 시작 3397:56037 · 3397:57738
 *  이름과 카테고리만 정하면 바로 편집 화면으로 넘어갑니다. 새 제품은 "준비 중"으로 만들어 사이트에 보이지 않습니다.
 */
export function NewProductModal({ onClose }: { onClose: () => void }) {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const [step, setStep] = useState<'new' | 'copy'>('new');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [tried, setTried] = useState(false);
  // 복사
  const [q, setQ] = useState('');
  const [sourceId, setSourceId] = useState<string>(products[0]?.id ?? '');
  const source = products.find((p) => p.id === sourceId) ?? null;
  const [copyName, setCopyName] = useState(source ? `${source.name} 복사본` : '');
  const [copyCategory, setCopyCategory] = useState(source?.categoryId ?? '');

  const catOptions = categories
    .filter((c) => !c.parentId)
    .flatMap((c) => [c, ...categories.filter((x) => x.parentId === c.id)])
    .map((c) => ({ value: c.id, label: categoryPath(categories, c.id) }));

  const pickSource = (id: string) => {
    const p = products.find((x) => x.id === id);
    setSourceId(id);
    if (p) {
      setCopyName(`${p.name} 복사본`);
      setCopyCategory(p.categoryId);
    }
  };

  const create = () => {
    setTried(true);
    if (!name.trim() || !category) return;
    const p = blankProduct(name.trim(), category);
    addProduct(p);
    toast(`${p.name}을(를) 만들었어요. 내용을 채운 뒤 공개해 주세요`);
    onClose();
    go(href.edit(p.id));
  };

  const copy = () => {
    setTried(true);
    if (!source || !copyName.trim() || !copyCategory) return;
    const p = copyProduct(source, copyName.trim(), copyCategory);
    addProduct(p);
    toast(`${source.name}에서 복사했어요`);
    onClose();
    go(href.edit(p.id));
  };

  if (step === 'copy') {
    const list = products.filter((p) => !q.trim() || p.name.toLowerCase().includes(q.trim().toLowerCase()) || p.code.toLowerCase().includes(q.trim().toLowerCase()));
    return (
      <Modal
        title="기존 제품을 복사해서 시작"
        width={560}
        className="bo-new bo-new--copy"
        onClose={onClose}
        onBack={() => setStep('new')}
        footer={
          <>
            <Button variant="secondary" size="lg" onClick={() => setStep('new')}>
              이전
            </Button>
            <Button variant="primary" size="lg" onClick={copy}>
              복사해서 편집하기
            </Button>
          </>
        }
      >
        <SearchInput label="제품명 · 품번으로 검색" placeholder="제품명 · 품번으로 검색" value={q} onChange={setQ} />
        <div className="bo-new__list" role="radiogroup" aria-label="복사할 제품">
          {list.map((p) => (
            <div key={p.id} className={`bo-new__item ${p.id === sourceId ? 'is-picked' : ''}`}>
              <RadioItem name="copy-source" checked={p.id === sourceId} onChange={() => pickSource(p.id)} label={p.name} description={categoryPath(categories, p.categoryId)} />
              <Badge tone={statusBadge[p.status]}>{statusLabel[p.status]}</Badge>
            </div>
          ))}
          {list.length === 0 && <p className="t-supporting bo-muted bo-new__none">찾는 제품이 없어요</p>}
        </div>
        {source && (
          <div className="bo-new__copy is-static">
            <BoIcon name="copy" size={16} />
            <span className="bo-new__copy-text">
              <span className="bo-new__copy-title">{source.name}에서 가져옵니다</span>
              <span className="bo-new__copy-desc">
                사진 {source.photos.length}장 · 규격 {source.specRows.length}줄 · 소개 문구
              </span>
            </span>
          </div>
        )}
        <TextField className="bo-field-lg" label="새 제품명" required placeholder="예) OSTEON™ Xeno" value={copyName} onValueChange={setCopyName} error={tried && !copyName.trim() ? '새 제품명을 입력해 주세요.' : undefined} />
        <div className="bo-field-lg bo-new__select">
          <SelectField
            label="카테고리"
            required
            options={catOptions.map((o) => o.label)}
            value={catOptions.find((o) => o.value === copyCategory)?.label ?? ''}
            onValueChange={(label) => setCopyCategory(catOptions.find((o) => o.label === label)?.value ?? '')}
            placeholder="카테고리 선택"
          />
          <p className="t-supporting bo-muted bo-new__desc">원본 제품의 카테고리가 먼저 들어갑니다. 공개하기 전까지 사이트에는 보이지 않습니다.</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title="새 제품 등록"
      className="bo-new"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="lg" onClick={onClose}>
            취소
          </Button>
          <Button variant="primary" size="lg" onClick={create}>
            만들고 편집하기
          </Button>
        </>
      }
    >
      <p className="bo-new__lead">
        이름과 카테고리만 정하면 바로 편집 화면으로 넘어갑니다.
        <br />
        공개하기 전까지 사이트에는 보이지 않습니다.
      </p>
      <TextField className="bo-field-lg" label="제품명" required placeholder="예) OSTEON™ Xeno" value={name} onValueChange={setName} error={tried && !name.trim() ? '제품명을 입력해 주세요.' : undefined} />
      <div className="bo-field-lg">
        <SelectField
          label="카테고리"
          required
          options={catOptions.map((o) => o.label)}
          value={catOptions.find((o) => o.value === category)?.label ?? ''}
          onValueChange={(label) => setCategory(catOptions.find((o) => o.label === label)?.value ?? '')}
          placeholder="카테고리 선택"
          error={tried && !category ? '카테고리를 골라 주세요.' : undefined}
        />
      </div>
      <button type="button" className="bo-new__copy" onClick={() => (setTried(false), setStep('copy'))}>
        <BoIcon name="copy" size={16} />
        <span className="bo-new__copy-text">
          <span className="bo-new__copy-title">기존 제품을 복사해서 시작</span>
          <span className="bo-new__copy-desc">기존 제품 정보를 그대로 가져옵니다</span>
        </span>
        <BoIcon name="chevron-right" size={16} />
      </button>
    </Modal>
  );
}
