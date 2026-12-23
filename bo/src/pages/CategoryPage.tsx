import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { TextField } from '../../../src/components/ui/Field';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { LANGS, langLabel, statusLabel, uid, type Category, type Status } from '../data';
import { go, href } from '../router';
import { addCategory, removeCategory, setCategories, toast, updateCategory, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Grip, Modal, Switch, useDismiss, useReorder } from '../ui/controls';
import { NewProductModal } from './NewProductModal';
import { PageHead } from './PageHead';
import './CategoryPage.css';

const statusTone: Record<Status, 'green' | 'gray'> = { public: 'green', ready: 'gray', hidden: 'gray' };

/**
 * 카테고리(분류 · 노출 순서) — Figma 3397:60669
 *  왼쪽 분류 목록: 끌어서 순서와 단계를 바꿉니다(바로 저장) / 스위치를 끄면 사이트 메뉴와 첫 화면에서 빠집니다
 *                 줄 끝 더보기(…) → 삭제하기 (하위 분류나 제품이 있으면 지우지 않고 이유를 알려 줍니다)
 *  오른쪽: 머리 [사이트에 표시 · 16 · 취소 · 8 · 저장] — 이름(세 언어)은 저장을 눌러야 반영, 취소는 되돌림
 *         제품 노출 순서 — 드래그로 바꾸면 바로 저장
 */
export function CategoryPage({ selectedId }: { selectedId: string | null }) {
  const categories = useStore((s) => s.categories);
  const [creating, setCreating] = useState(false);
  const selected = categories.find((c) => c.id === selectedId) ?? categories.find((c) => c.id === 'membrane') ?? categories[0];
  const [focusName, setFocusName] = useState<string | null>(null);

  const add = () => {
    const c: Category = { id: uid('cat'), parentId: null, name: { ja: '', en: '', ko: '새 분류' }, visible: false, productOrder: [] };
    addCategory(c);
    setFocusName(c.id);
    go(href.categories(c.id), { replace: true });
    toast('새 분류를 맨 아래에 추가했어요. 이름을 채운 뒤 스위치를 켜 주세요');
  };

  return (
    <div className="bo-page bo-page--flush bo-cat-page">
      <PageHead
        tab="categories"
        actions={
          <Button variant="primary" size="md" icon={<BoIcon name="plus" size={16} />} onClick={() => setCreating(true)}>
            새 제품 등록
          </Button>
        }
      />
      <div className="bo-cat">
        <CategoryTree selectedId={selected?.id ?? null} onAdd={add} />
        <span className="bo-cat__divider" aria-hidden />
        {selected && <CategoryDetail key={selected.id} category={selected} autoFocus={focusName === selected.id} />}
      </div>
      {creating && <NewProductModal onClose={() => setCreating(false)} />}
    </div>
  );
}

/* ---------- 왼쪽: 분류 목록 ---------- */
function CategoryTree({ selectedId, onAdd }: { selectedId: string | null; onAdd: () => void }) {
  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [armed, setArmed] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<{ id: string; after: boolean } | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const menuRef = useDismiss(menuFor !== null, () => setMenuFor(null));

  const tops = categories.filter((c) => !c.parentId);
  const kids = (id: string) => categories.filter((c) => c.parentId === id);
  const rows = tops.flatMap((t) => [t, ...(collapsed.includes(t.id) ? [] : kids(t.id))]);
  const countOf = (c: Category) => products.filter((p) => p.categoryId === c.id || kids(c.id).some((k) => k.id === p.categoryId)).length;

  /** 순서 · 단계 바꾸기: 놓은 줄과 같은 단계(같은 상위 분류)로 들어갑니다. 하위 분류가 있는 분류는 1단계에만 둡니다. */
  const place = (dragId: string, targetId: string, after: boolean) => {
    if (dragId === targetId) return;
    const drag = categories.find((c) => c.id === dragId)!;
    let target = categories.find((c) => c.id === targetId)!;
    if (kids(dragId).length && target.parentId) {
      target = categories.find((c) => c.id === target.parentId)!;
      after = true;
    }
    if (target.parentId === dragId) return;
    const parentId = target.parentId;
    const rest = categories.filter((c) => c.id !== dragId);
    const moved = { ...drag, parentId };
    // 대상 줄(1단계라면 그 하위 분류까지) 뒤 · 앞에 끼워 넣습니다.
    let idx = rest.findIndex((c) => c.id === target.id);
    if (after) {
      idx += 1;
      if (!target.parentId) while (idx < rest.length && rest[idx].parentId === target.id) idx++;
    }
    rest.splice(idx, 0, moved);
    setCategories(rest);
    toast(parentId !== drag.parentId ? `${drag.name.ko}의 단계를 바꿨어요` : '분류 순서를 저장했어요');
  };

  const onKey = (e: KeyboardEvent, c: Category) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const siblings = categories.filter((x) => x.parentId === c.parentId);
    const i = siblings.findIndex((x) => x.id === c.id);
    const j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= siblings.length) return;
    place(c.id, siblings[j].id, e.key === 'ArrowDown');
    const btn = e.currentTarget as HTMLElement;
    requestAnimationFrame(() => btn.focus());
  };

  return (
    <section className="bo-cat__tree" aria-labelledby="bo-cat-tree-title">
      <div className="bo-cat__tree-head">
        <div className="bo-sec-head">
          <h2 id="bo-cat-tree-title" className="t-h2">
            분류
          </h2>
          <p className="t-body bo-muted">끌어서 순서와 단계를 바꿉니다</p>
        </div>
        <Button variant="secondary" size="md" icon={<BoIcon name="plus" size={16} />} onClick={onAdd}>
          분류 추가
        </Button>
      </div>
      <ul className="bo-cat__list">
        {rows.map((c) => {
          const n = countOf(c);
          const hasKids = kids(c.id).length > 0;
          const open = !collapsed.includes(c.id);
          return (
            <li
              key={c.id}
              className={`bo-cat__row ${c.parentId ? 'is-child' : ''} ${c.id === selectedId ? 'is-selected' : ''} ${c.visible ? '' : 'is-off'}`}
              draggable={armed === c.id}
              data-dragging={dragging === c.id || undefined}
              data-drop={over && over.id === c.id && dragging !== c.id ? (over.after ? 'after' : 'before') : undefined}
              onDragStart={(e: DragEvent) => {
                setDragging(c.id);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', c.id);
              }}
              onDragOver={(e) => {
                if (!dragging) return;
                e.preventDefault();
                const r = e.currentTarget.getBoundingClientRect();
                setOver({ id: c.id, after: e.clientY > r.top + r.height / 2 });
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragging && over) place(dragging, over.id, over.after);
              }}
              onDragEnd={() => (setDragging(null), setOver(null), setArmed(null))}
            >
              <button
                type="button"
                className="bo-grip"
                aria-label={`${c.name.ko} 순서 옮기기 (↑ ↓)`}
                onPointerDown={() => setArmed(c.id)}
                onPointerUp={() => setArmed(null)}
                onKeyDown={(e) => onKey(e, c)}
              >
                <BoIcon name="grip-vertical" size={16} />
              </button>
              {!c.parentId &&
                (hasKids ? (
                  <button
                    type="button"
                    className="bo-cat__fold"
                    aria-label={`${c.name.ko} 하위 분류 ${open ? '접기' : '펼치기'}`}
                    aria-expanded={open}
                    onClick={() => setCollapsed((v) => (open ? [...v, c.id] : v.filter((x) => x !== c.id)))}
                  >
                    <BoIcon name={open ? 'chevron-down' : 'chevron-right'} size={16} />
                  </button>
                ) : (
                  <span className="bo-cat__fold-space" aria-hidden />
                ))}
              <a className="bo-cat__name" href={href.categories(c.id)} aria-current={c.id === selectedId ? 'true' : undefined}>
                <span className="t-label">{c.name.ko || '이름 없음'}</span>
                <span className="t-supporting bo-muted">
                  제품 {n}개{!c.visible && ` · 숨김 ${n}개`}
                </span>
              </a>
              <Switch
                label={`${c.name.ko} 사이트에 표시`}
                hideLabel
                checked={c.visible}
                onChange={(v) => {
                  updateCategory(c.id, { visible: v });
                  toast(v ? `${c.name.ko}을(를) 사이트에 표시해요` : `${c.name.ko}을(를) 사이트 메뉴와 첫 화면에서 뺐어요`);
                }}
              />
              <div className="bo-pop-anchor bo-cat__more" ref={menuFor === c.id ? menuRef : undefined}>
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  icon={<BoIcon name="ellipsis-vertical" size={16} />}
                  aria-label={`${c.name.ko || '이름 없음'} 더보기`}
                  aria-haspopup="menu"
                  aria-expanded={menuFor === c.id}
                  selected={menuFor === c.id}
                  onClick={() => setMenuFor(menuFor === c.id ? null : c.id)}
                />
                {menuFor === c.id && (
                  <DropdownMenu className="bo-menu bo-menu--end" role="menu" aria-label={`${c.name.ko || '이름 없음'} 더보기`}>
                    <DropdownMenuItem role="menuitem" onClick={() => (setMenuFor(null), setDeleting(c))}>
                      삭제하기
                    </DropdownMenuItem>
                  </DropdownMenu>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {deleting && <DeleteCategory category={deleting} selectedId={selectedId} onClose={() => setDeleting(null)} />}
    </section>
  );
}

/** 분류 삭제 — 하위 분류나 제품이 남아 있으면 지우지 않고 먼저 옮기라고 알려 줍니다. */
function DeleteCategory({ category, selectedId, onClose }: { category: Category; selectedId: string | null; onClose: () => void }) {
  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const name = category.name.ko || '이름 없음';
  const subs = categories.filter((c) => c.parentId === category.id).length;
  const items = products.filter((p) => p.categoryId === category.id).length;
  const blocked = subs > 0 || items > 0;

  const remove = () => {
    removeCategory(category.id);
    onClose();
    toast(`${name}을(를) 삭제했어요`);
    if (category.id === selectedId) {
      const next = categories.find((c) => c.id !== category.id && c.id === category.parentId) ?? categories.find((c) => c.id !== category.id);
      go(href.categories(next?.id), { replace: true });
    }
  };

  if (blocked) {
    return (
      <Modal
        title="아직 삭제할 수 없어요"
        onClose={onClose}
        footer={
          <Button variant="primary" size="lg" onClick={onClose}>
            확인
          </Button>
        }
      >
        <p className="bo-new__lead">
          {subs > 0 ? `${name} 아래에 하위 분류 ${subs}개가 있어요. 하위 분류를 다른 곳으로 옮기거나 먼저 삭제해 주세요.` : `${name}에 제품 ${items}개가 있어요. 제품 목록에서 다른 분류로 옮긴 뒤 삭제해 주세요.`}
        </p>
      </Modal>
    );
  }
  return (
    <Modal
      title={`${name}을(를) 삭제할까요?`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="lg" onClick={onClose}>
            취소
          </Button>
          <Button variant="primary" size="lg" onClick={remove}>
            삭제하기
          </Button>
        </>
      }
    >
      <p className="bo-new__lead">삭제한 분류는 되돌릴 수 없어요.</p>
    </Modal>
  );
}

/* ---------- 오른쪽: 선택한 분류 ---------- */
function CategoryDetail({ category, autoFocus }: { category: Category; autoFocus: boolean }) {
  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const parent = category.parentId ? categories.find((c) => c.id === category.parentId) : null;
  const [names, setNames] = useState(category.name);
  const firstRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) firstRef.current?.focus();
  }, [autoFocus]);

  const items = category.productOrder.map((id) => products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
  const { rowProps, handleProps } = useReorder(items, (next) => {
    updateCategory(category.id, { productOrder: next.map((p) => p.id) });
    toast('노출 순서를 저장했어요');
  });

  const dirty = LANGS.some((l) => names[l].trim() !== category.name[l]);
  const save = () => {
    const empty = LANGS.find((l) => !names[l].trim());
    if (empty) {
      toast(`${langLabel[empty]} 이름은 비워 둘 수 없어요`);
      return;
    }
    if (!dirty) {
      toast('바뀐 내용이 없어요');
      return;
    }
    const next = { ja: names.ja.trim(), en: names.en.trim(), ko: names.ko.trim() };
    setNames(next);
    updateCategory(category.id, { name: next });
    toast('저장했어요');
  };
  const cancel = () => {
    setNames(category.name);
    if (dirty) toast('바꾼 내용을 되돌렸어요');
  };

  return (
    <section className="bo-cat__detail" aria-labelledby="bo-cat-detail-title">
      <div className="bo-cat__detail-head">
        <div className="bo-cat__title">
          {parent && <span className="t-supporting bo-muted">{parent.name.ko} ›</span>}
          <h2 id="bo-cat-detail-title" className="t-h2">
            {category.name.ko || '이름 없음'}
          </h2>
        </div>
        <div className="bo-cat__detail-actions">
          <Switch
            label="사이트에 표시"
            checked={category.visible}
            onChange={(v) => {
              updateCategory(category.id, { visible: v });
              toast(v ? '사이트에 표시해요' : '사이트 메뉴와 첫 화면에서 뺐어요');
            }}
          />
          <span className="bo-cat__detail-buttons">
            <Button variant="secondary" size="md" onClick={cancel}>
              취소
            </Button>
            <Button variant="primary" size="md" onClick={save}>
              저장
            </Button>
          </span>
        </div>
      </div>
      <div className="bo-cat__names">
        {LANGS.map((l) => (
          <TextField
            key={l}
            ref={l === 'ja' ? firstRef : undefined}
            className="bo-field-lg"
            label={`이름 · ${langLabel[l]}`}
            required
            value={names[l]}
            placeholder={l === 'ja' ? '例) メンブレン' : l === 'en' ? 'e.g. Membrane' : '예) 멤브레인'}
            onValueChange={(v) => setNames((n) => ({ ...n, [l]: v }))}
            onKeyDown={(e) => e.key === 'Enter' && save()}
          />
        ))}
      </div>
      <div className="bo-sec-head__row bo-cat__order-head">
        <div className="bo-sec-head">
          <h3 className="t-h2">제품 노출 순서</h3>
          <p className="t-body bo-muted">분류 안에 보이는 순서예요. 드래그로 위치를 바꾸면 바로 저장됩니다.</p>
        </div>
        <span className="t-body bo-muted">제품 {items.length}개</span>
      </div>
      {items.length ? (
        <ol className="bo-cat__products">
          {items.map((p, i) => (
            <li key={p.id} className="bo-order-row" {...rowProps(p.id)}>
              <span className="bo-order-row__main">
                <Grip {...handleProps(p.id, p.name)} />
                <span className="bo-order-row__index t-body">{i + 1}</span>
                <Thumbnail className="bo-thumb-40" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} alt="" />
                <a className="bo-order-row__name t-body" href={href.edit(p.id)}>
                  {p.name}
                </a>
              </span>
              <span className="bo-order-row__end">
                <Badge tone={statusTone[p.status]}>{statusLabel[p.status]}</Badge>
                <button
                  type="button"
                  className="bo-text-btn t-body"
                  disabled={i === 0}
                  onClick={() => {
                    updateCategory(category.id, { productOrder: [p.id, ...category.productOrder.filter((x) => x !== p.id)] });
                    toast(`${p.name}을(를) 맨 위로 옮겼어요`);
                  }}
                >
                  맨 위로 이동
                </button>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="bo-cat__none t-body bo-muted">이 분류에 바로 들어 있는 제품이 없어요. 제품 목록에서 카테고리 변경으로 옮겨 올 수 있어요.</p>
      )}
    </section>
  );
}
