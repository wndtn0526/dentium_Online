import { useMemo, useState } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { Checkbox } from '../../../src/components/ui/Checkbox';
import { DropdownMenu, DropdownMenuDivider, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { TextField } from '../../../src/components/ui/Field';
import { SelectFilterToken } from '../../../src/components/ui/FilterToken';
import { Pagination } from '../../../src/components/ui/Pagination';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { TokenButton } from '../../../src/components/ui/Token';
import { Token } from '../../../src/components/ui/Token';
import { categoryPath, formatDate, hasLang, LANGS, langCode, STATUSES, statusLabel, vendors, type Lang, type Product, type Status } from '../data';
import { href } from '../router';
import { moveProducts, setStatus, toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { RadioItem, SearchInput, useDismiss } from '../ui/controls';
import { PageHead } from './PageHead';
import { NewProductModal } from './NewProductModal';
import './ProductListPage.css';

type SortKey = 'updated' | 'name' | 'inquiries';
const sortLabel: Record<SortKey, string> = { updated: '최근 수정순', name: '제품명순', inquiries: '문의 많은순' };
type Col = 'image' | 'category' | 'langs' | 'inquiries' | 'status' | 'updated';
const colLabel: Record<Col, string> = { image: '제품 이미지', category: '카테고리', langs: '입력 언어', inquiries: '문의 수 (30일)', status: '상태', updated: '최근 수정일' };
type Extra = 'missingLang' | 'hasInquiry';
const extraLabel: Record<Extra, string> = { missingLang: '입력 언어', hasInquiry: '문의' };
const statusTone: Record<Status, 'green' | 'yellow' | 'gray'> = { public: 'green', ready: 'yellow', hidden: 'gray' };

/**
 * 제품 목록 — Figma 3364:3011 (선택 · 하단 플로팅 바 3397:40605 · 3397:57930, 작업하기 메뉴 3387:39218, 카테고리 변경 3397:57883)
 */
export function ProductListPage() {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const [status, setStatusFilter] = useState<Status | null>(null);
  const [query, setQuery] = useState('');
  const [vendor, setVendor] = useState<string | null>('덴티움');
  const [category, setCategory] = useState<string | null>(null);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [missingLang, setMissingLang] = useState<Lang | null>(null);
  const [hasInquiry, setHasInquiry] = useState<'yes' | null>(null);
  const [sort, setSort] = useState<SortKey>('updated');
  const [cols, setCols] = useState<Col[]>(['image', 'category', 'langs', 'inquiries', 'status', 'updated']);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState<null | 'sort' | 'view' | 'extra' | 'size' | 'work' | 'move'>(null);
  const [creating, setCreating] = useState(false);
  const closeMenu = () => setMenu(null);

  // 상태 칩의 개수는 다른 조건(검색 · 필터)을 적용한 뒤의 개수입니다.
  const base = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.code.toLowerCase().includes(q)) return false;
      if (vendor && p.vendor !== vendor) return false;
      if (category) {
        const c = categories.find((x) => x.id === p.categoryId);
        if (p.categoryId !== category && c?.parentId !== category) return false;
      }
      if (missingLang && hasLang(p, missingLang)) return false;
      if (hasInquiry && p.inquiries30d === 0) return false;
      return true;
    });
  }, [products, categories, query, vendor, category, missingLang, hasInquiry]);

  const rows = useMemo(() => {
    const list = status ? base.filter((p) => p.status === status) : [...base];
    list.sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name) : sort === 'inquiries' ? b.inquiries30d - a.inquiries30d : b.updatedAt.localeCompare(a.updatedAt),
    );
    return list;
  }, [base, status, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);
  const allOnPage = visible.length > 0 && visible.every((p) => selected.includes(p.id));
  const resetPage = () => setPage(1);

  const toggle = (id: string, on: boolean) => setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)));
  const toggleAll = (on: boolean) =>
    setSelected((s) => (on ? [...new Set([...s, ...visible.map((p) => p.id)])] : s.filter((id) => !visible.some((p) => p.id === id))));

  const reset = () => {
    setQuery('');
    setVendor('덴티움');
    setCategory(null);
    setStatusFilter(null);
    setExtras([]);
    setMissingLang(null);
    setHasInquiry(null);
    resetPage();
  };

  const download = (list: Product[]) => {
    const head = ['품번', '제품명', '카테고리', '입력 언어', '문의 수 (30일)', '상태', '최근 수정일'];
    const body = list.map((p) => [p.code, p.name, categoryPath(categories, p.categoryId), LANGS.filter((l) => hasLang(p, l)).map((l) => langCode[l]).join(' '), p.inquiries30d, statusLabel[p.status], formatDate(p.updatedAt)]);
    const csv = '\ufeff' + [head, ...body].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `제품목록_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`${list.length}개 제품을 엑셀(CSV)로 내려받았어요`);
  };

  const catOptions = categories
    .filter((c) => !c.parentId)
    .flatMap((c) => [c, ...categories.filter((x) => x.parentId === c.id)])
    .map((c) => ({ id: c.id, label: categoryPath(categories, c.id) }));

  const sortRef = useDismiss(menu === 'sort', closeMenu);
  const viewRef = useDismiss(menu === 'view', closeMenu);
  const extraRef = useDismiss(menu === 'extra', closeMenu);
  const sizeRef = useDismiss(menu === 'size', closeMenu);

  return (
    <div className="bo-page bo-list">
      <PageHead
        tab="list"
        actions={
          <>
            <Button variant="secondary" size="md" icon={<BoIcon name="download" size={16} />} onClick={() => download(rows)}>
              엑셀 다운로드
            </Button>
            <Button variant="primary" size="md" icon={<BoIcon name="plus" size={16} />} onClick={() => setCreating(true)}>
              새 제품 등록
            </Button>
          </>
        }
      />

      <div className="bo-list__chips" role="group" aria-label="상태">
        <StatusChip label="전체" count={base.length} active={status === null} tone="info" onClick={() => (setStatusFilter(null), resetPage())} />
        {STATUSES.map((s) => (
          <StatusChip
            key={s}
            label={statusLabel[s]}
            count={base.filter((p) => p.status === s).length}
            active={status === s}
            tone={statusTone[s]}
            onClick={() => (setStatusFilter(status === s ? null : s), resetPage())}
          />
        ))}
      </div>

      <div className="bo-list__search">
        <div className="bo-list__query">
          <TextField
            className="bo-field-md bo-list__field"
            label="제품명 또는 코드"
            placeholder="입력 내용"
            value={query}
            onValueChange={(v) => (setQuery(v), resetPage())}
          />
          <Button variant="ghost" size="md" icon={<BoIcon name="rotate-ccw" size={16} />} onClick={reset}>
            초기화
          </Button>
        </div>
        <div className="bo-list__tools">
          <div className="bo-pop-anchor" ref={sortRef}>
            <Button variant="ghost" size="sm" icon={<BoIcon name="arrow-up-down" size={16} />} aria-expanded={menu === 'sort'} onClick={() => setMenu(menu === 'sort' ? null : 'sort')}>
              정렬
            </Button>
            {menu === 'sort' && (
              <DropdownMenu className="bo-menu bo-menu--end" role="group" aria-label="정렬">
                {(Object.keys(sortLabel) as SortKey[]).map((k) => (
                  <DropdownMenuItem key={k} highlighted={sort === k} aria-pressed={sort === k} onClick={() => (setSort(k), closeMenu())}>
                    {sortLabel[k]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenu>
            )}
          </div>
          <div className="bo-pop-anchor" ref={viewRef}>
            <Button variant="ghost" size="sm" icon={<BoIcon name="funnel" size={16} />} aria-expanded={menu === 'view'} onClick={() => setMenu(menu === 'view' ? null : 'view')}>
              화면설정
            </Button>
            {menu === 'view' && (
              <DropdownMenu className="bo-menu bo-menu--end bo-menu--checks" role="group" aria-label="보이는 열">
                <p className="bo-menu__title t-supporting">보이는 열</p>
                {(Object.keys(colLabel) as Col[]).map((c) => (
                  <Checkbox key={c} listItem checked={cols.includes(c)} onChange={(on) => setCols((v) => (on ? [...v, c] : v.filter((x) => x !== c)))}>
                    {colLabel[c]}
                  </Checkbox>
                ))}
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>

      <div className="bo-list__body">
        <div className="bo-list__filters">
          <SelectFilterToken label="입점사" options={vendors.map((v) => ({ id: v, label: v }))} value={vendor as (typeof vendors)[number] | null} onChange={(v) => (setVendor(v), resetPage())} />
          <SelectFilterToken label="카테고리" options={catOptions} value={category} onChange={(v) => (setCategory(v), resetPage())} />
          <SelectFilterToken label="상태" options={STATUSES.map((s) => ({ id: s, label: statusLabel[s] }))} value={status} onChange={(v) => (setStatusFilter(v), resetPage())} />
          {extras.includes('missingLang') && (
            <SelectFilterToken
              label="미입력 언어"
              options={LANGS.filter((l) => l !== 'ja').map((l) => ({ id: l, label: langCode[l] }))}
              value={missingLang}
              onChange={(v) => (setMissingLang(v), resetPage())}
            />
          )}
          {extras.includes('hasInquiry') && (
            <SelectFilterToken label="문의 (30일)" options={[{ id: 'yes' as const, label: '있음' }]} value={hasInquiry} onChange={(v) => (setHasInquiry(v), resetPage())} />
          )}
          {extras.length < 2 && (
            <div className="bo-pop-anchor" ref={extraRef}>
              <TokenButton tone="default" size="md" className="bo-add-token" aria-expanded={menu === 'extra'} onClick={() => setMenu(menu === 'extra' ? null : 'extra')}>
                <BoIcon name="plus" size={12} />
                <b>추가</b>
              </TokenButton>
              {menu === 'extra' && (
                <DropdownMenu className="bo-menu" role="group" aria-label="필터 추가">
                  {(Object.keys(extraLabel) as Extra[])
                    .filter((x) => !extras.includes(x))
                    .map((x) => (
                      <DropdownMenuItem key={x} onClick={() => (setExtras((v) => [...v, x]), closeMenu())}>
                        {extraLabel[x]}
                      </DropdownMenuItem>
                    ))}
                </DropdownMenu>
              )}
            </div>
          )}
        </div>

        <div className="bo-table-wrap">
          <table className="bo-table">
            <colgroup>
              <col style={{ width: 48 }} />
              {cols.includes('image') && <col style={{ width: 120 }} />}
              <col />
              {cols.includes('category') && <col style={{ width: 120 }} />}
              {(['langs', 'inquiries', 'status', 'updated'] as Col[]).filter((c) => cols.includes(c)).map((c) => (
                <col key={c} className="bo-table__col" />
              ))}
              <col className="bo-table__col" />
            </colgroup>
            <thead>
              <tr>
                <th>
                  <Checkbox checked={allOnPage} onChange={toggleAll}>
                    <span className="bo-sr">이 페이지 전체 선택</span>
                  </Checkbox>
                </th>
                {cols.includes('image') && <th className="t-label">제품 이미지</th>}
                <th className="t-label">제품 명</th>
                {(['category', 'langs', 'inquiries', 'status', 'updated'] as Col[]).filter((c) => cols.includes(c)).map((c) => (
                  <th key={c} className="t-label">
                    {colLabel[c]}
                  </th>
                ))}
                <th className="t-label">상세보기</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => {
                const on = selected.includes(p.id);
                return (
                  <tr key={p.id} className={on ? 'is-selected' : ''}>
                    <td>
                      <Checkbox checked={on} onChange={(v) => toggle(p.id, v)}>
                        <span className="bo-sr">{p.name} 선택</span>
                      </Checkbox>
                    </td>
                    {cols.includes('image') && (
                      <td>
                        <Thumbnail className="bo-thumb-32" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} alt="" />
                      </td>
                    )}
                    <td className="t-body">
                      <a className="bo-table__name" href={href.edit(p.id)}>
                        {p.name}
                      </a>
                    </td>
                    {cols.includes('category') && <td className="t-body">{categories.find((c) => c.id === p.categoryId)?.name.ko}</td>}
                    {cols.includes('langs') && (
                      <td>
                        <span className="bo-langs">
                          {LANGS.map((l) => (
                            <Token key={l} tone={hasLang(p, l) ? 'blue' : 'default'} size="sm" className={hasLang(p, l) ? '' : 'is-empty'}>
                              <span aria-label={`${langCode[l]} ${hasLang(p, l) ? '입력' : '미입력'}`}>{langCode[l]}</span>
                            </Token>
                          ))}
                        </span>
                      </td>
                    )}
                    {cols.includes('inquiries') && <td className="t-body">{p.inquiries30d}</td>}
                    {cols.includes('status') && <td className="t-body">{statusLabel[p.status]}</td>}
                    {cols.includes('updated') && <td className="t-body">{formatDate(p.updatedAt)}</td>}
                    <td>
                      <a className="xds-button xds-button--secondary xds-button--sm" href={href.edit(p.id)}>
                        <span className="xds-button__label t-label">상세보기</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={9} className="bo-table__empty t-body">
                    조건에 맞는 제품이 없어요. 필터를 바꾸거나 초기화해 보세요.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bo-list__foot">
          <p className="t-supporting bo-muted">
            {rows.length}개 중 {rows.length ? (current - 1) * pageSize + 1 : 0}–{Math.min(current * pageSize, rows.length)}
          </p>
          <div className="bo-list__pager">
            <div className="bo-pop-anchor" ref={sizeRef}>
              <Button variant="secondary" size="md" aria-expanded={menu === 'size'} onClick={() => setMenu(menu === 'size' ? null : 'size')}>
                {pageSize}개씩 보기
                <BoIcon name="chevron-down" size={16} />
              </Button>
              {menu === 'size' && (
                <DropdownMenu className="bo-menu bo-menu--up" role="group" aria-label="한 페이지에 보기">
                  {[10, 20, 50].map((n) => (
                    <DropdownMenuItem key={n} highlighted={pageSize === n} onClick={() => (setPageSize(n), resetPage(), closeMenu())}>
                      {n}개씩 보기
                    </DropdownMenuItem>
                  ))}
                </DropdownMenu>
              )}
            </div>
            <Pagination page={current} total={pages} onChange={setPage} label="제품 목록 페이지" />
          </div>
        </div>
      </div>

      {selected.length > 0 && (
        <FloatingBar
          ids={selected}
          menu={menu}
          setMenu={setMenu}
          onDownload={() => download(products.filter((p) => selected.includes(p.id)))}
          onClear={() => setSelected([])}
        />
      )}
      {creating && <NewProductModal onClose={() => setCreating(false)} />}
    </div>
  );
}

/** 상태 칩 — Token MD + 개수 Badge(전체 Info · 공개 Green · 준비 중 Yellow · 숨김 Gray) */
function StatusChip({ label, count, active, tone, onClick }: { label: string; count: number; active: boolean; tone: 'info' | 'green' | 'yellow' | 'gray'; onClick: () => void }) {
  const badgeTone = tone === 'info' && !active ? 'gray' : tone;
  return (
    <TokenButton
      tone={active ? 'blue' : 'default'}
      size="md"
      aria-pressed={active}
      onClick={onClick}
      endIcon={<span className={`ds-badge ds-badge--${badgeTone} t-supporting`}>{count}</span>}
    >
      {label}
    </TokenButton>
  );
}

/** 하단 플로팅 바 — 선택한 제품에 한꺼번에 하는 작업 */
function FloatingBar({
  ids,
  menu,
  setMenu,
  onDownload,
  onClear,
}: {
  ids: string[];
  menu: string | null;
  setMenu: (m: null | 'work' | 'move') => void;
  onDownload: () => void;
  onClear: () => void;
}) {
  const close = () => setMenu(null);
  const workRef = useDismiss(menu === 'work', close);
  const moveRef = useDismiss(menu === 'move', close);
  return (
    <div className="bo-bar" role="region" aria-label="선택한 제품 작업">
      <span className="bo-bar__count">
        <Badge tone="info">{ids.length}개</Badge>
        <span className="t-body">선택됨</span>
      </span>
      <span className="bo-bar__divider" aria-hidden />
      <div className="bo-bar__actions">
        <div className="bo-pop-anchor" ref={workRef}>
          <Button variant="ghost" size="md" selected={menu === 'work'} aria-expanded={menu === 'work'} aria-haspopup="true" onClick={() => setMenu(menu === 'work' ? null : 'work')}>
            작업하기
            <BoIcon name="chevron-down" size={16} />
          </Button>
          {menu === 'work' && (
            <DropdownMenu className="bo-menu bo-menu--up bo-menu--work" role="group" aria-label="작업하기">
              <p className="bo-menu__title t-label">상태 변경</p>
              <DropdownMenuDivider />
              {STATUSES.map((s) => (
                <DropdownMenuItem
                  key={s}
                  onClick={() => {
                    setStatus(ids, s, `상태를 ${statusLabel[s]}(으)로 변경`);
                    toast(`${ids.length}개 제품을 ${statusLabel[s]}(으)로 바꿨어요`);
                    close();
                  }}
                >
                  {statusLabel[s]}
                </DropdownMenuItem>
              ))}
            </DropdownMenu>
          )}
        </div>
        <div className="bo-pop-anchor" ref={moveRef}>
          <Button variant="ghost" size="md" selected={menu === 'move'} aria-expanded={menu === 'move'} aria-haspopup="dialog" onClick={() => setMenu(menu === 'move' ? null : 'move')}>
            카테고리 변경
          </Button>
          {menu === 'move' && <MovePopover ids={ids} onClose={close} />}
        </div>
        <Button variant="secondary" size="md" icon={<BoIcon name="download" size={16} />} onClick={onDownload}>
          엑셀 다운로드
        </Button>
      </div>
      <span className="bo-bar__divider" aria-hidden />
      <Button variant="ghost" size="md" onClick={onClear}>
        선택 해제
      </Button>
    </div>
  );
}

/** 카테고리 변경 팝오버 — Figma 3397:57883 */
function MovePopover({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const [q, setQ] = useState('');
  const [target, setTarget] = useState<string | null>(null);
  const picked = products.filter((p) => ids.includes(p.id));
  const now = Object.entries(
    picked.reduce<Record<string, number>>((acc, p) => {
      const name = categories.find((c) => c.id === p.categoryId)?.name.ko ?? '-';
      acc[name] = (acc[name] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .map(([k, v]) => `${k} ${v}`)
    .join(' · ');
  const count = (id: string) => products.filter((p) => p.categoryId === id || categories.find((c) => c.id === p.categoryId)?.parentId === id).length;
  const list = categories
    .filter((c) => !c.parentId)
    .flatMap((c) => [c, ...categories.filter((x) => x.parentId === c.id)])
    .filter((c) => !q.trim() || c.name.ko.includes(q.trim()) || c.name.ja.includes(q.trim()) || c.name.en.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="bo-popover bo-move" role="dialog" aria-label="카테고리 변경">
      <div className="bo-move__head">
        <p className="t-label">카테고리 변경</p>
        <p className="t-supporting bo-muted">선택한 {ids.length}개 제품을 옮길 카테고리를 고르세요</p>
        <SearchInput size="md" label="카테고리 검색" placeholder="카테고리 검색" value={q} onChange={setQ} autoFocus />
      </div>
      <div className="bo-move__list">
        {list.map((c) => (
          <div key={c.id} className={`bo-move__row ${c.parentId ? 'is-child' : ''} ${target === c.id ? 'is-picked' : ''}`}>
            <RadioItem name="move-target" checked={target === c.id} onChange={() => setTarget(c.id)} label={c.name.ko} />
            <span className="bo-move__badges">
              {!c.visible && <Badge tone="gray">숨김</Badge>}
              <Badge tone={target === c.id ? 'info' : 'gray'}>{count(c.id)}</Badge>
            </span>
          </div>
        ))}
        {list.length === 0 && <p className="t-supporting bo-muted bo-move__none">찾는 카테고리가 없어요</p>}
      </div>
      <div className="bo-move__foot">
        <p className="t-supporting bo-muted">선택됨 : {now}</p>
        <span className="bo-move__btns">
          <Button variant="secondary" size="lg" onClick={onClose}>
            취소
          </Button>
          <Button
            variant="primary"
            size="lg"
            disabled={!target}
            onClick={() => {
              if (!target) return;
              moveProducts(ids, target);
              toast(`${ids.length}개 제품을 ${categoryPath(categories, target)}(으)로 옮겼어요`);
              onClose();
            }}
          >
            변경
          </Button>
        </span>
      </div>
    </div>
  );
}
