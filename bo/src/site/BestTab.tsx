import { useMemo, useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { Divider } from '../../../src/components/ui/Divider';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { SelectFilterToken } from '../../../src/components/ui/FilterToken';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { TokenButton } from '../../../src/components/ui/Token';
import { vendors, type Category, type Product } from '../data';
import { go, href } from '../router';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { PagerGroup, Select, Switch, useDismiss } from '../ui/controls';
import { TitleHead } from '../pages/PageHead';
import { basisOptions, dot, periodOptions, setSite, statsFor, updateOptions, useSite, type BestPeriod, type BestSettings } from './siteData';
import { useDraft } from './siteUi';

const rootOf = (cats: Category[], id: string) => {
  let c = cats.find((x) => x.id === id);
  while (c?.parentId) c = cats.find((x) => x.id === c!.parentId);
  return c;
};

/** 순위 — 공개 중인 제품 중 제외하지 않은 것을 집계 기준으로 줄 세우고, 순위를 고정한 제품은 그 자리에 둡니다. */
function useRanking(period: BestPeriod) {
  const products = useStore((s) => s.products);
  const { excluded, pinned, best } = useSite((s) => s);
  return useMemo(() => {
    const score = (p: Product) => {
      const [q, v] = statsFor(p.id, period);
      return best.basis === 'inquiries' ? q : best.basis === 'views' ? v : q + v;
    };
    const pool = products.filter((p) => p.status === 'public' && !excluded.includes(p.id)).sort((a, b) => score(b) - score(a));
    const out: (Product | undefined)[] = new Array(pool.length);
    const fixed = pool.filter((p) => pinned[p.id]).sort((a, b) => pinned[a.id] - pinned[b.id]);
    for (const p of fixed) {
      let i = Math.min(pinned[p.id], pool.length) - 1;
      while (out[i]) i++;
      out[i] = p;
    }
    const rest = pool.filter((p) => !pinned[p.id]);
    for (let i = 0, j = 0; i < out.length; i++) if (!out[i]) out[i] = rest[j++];
    return (out as Product[]).map((p, i) => ({ p, rank: i + 1, stats: statsFor(p.id, period) }));
  }, [products, excluded, pinned, best.basis, period]);
}

type Extra = 'vendor' | 'pinned';
const extraLabel: Record<Extra, string> = { vendor: '입점사', pinned: '순위 고정' };

/**
 * BEST — Figma 3562:34348
 *  왼쪽: 필터(카테고리 · 집계 기간 · + 추가) → 표(순위 64 · 제품 이미지 88 · 제품 명 370 · 카테고리 240 · 문의 수 · 조회 수 · 순위 고정 · 제외 각 92)
 *        → "N개 중 a–b" … [Pagination · 10개씩 보기 Ghost SM]
 *  Divider · 오른쪽 360: BEST 집계 설정(저장) · 집계 기준 · [집계 기간 · 순위 업데이트 기간] · Divider · 마지막 업데이트
 */
export function BestTab() {
  const cats = useStore((s) => s.categories);
  const { best, pinned, excluded } = useSite((s) => s);
  const [category, setCategory] = useState<string | null>(null);
  const [period, setPeriod] = useState<BestPeriod | null>(null);
  const [vendor, setVendor] = useState<string | null>(null);
  const [onlyPinned, setOnlyPinned] = useState<'yes' | null>(null);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [menu, setMenu] = useState(false);
  const menuRef = useDismiss(menu, () => setMenu(false));
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const ranking = useRanking(period ?? best.period);

  const rows = ranking.filter(
    ({ p }) => (!category || rootOf(cats, p.categoryId)?.id === category) && (!vendor || p.vendor === vendor) && (!onlyPinned || pinned[p.id]),
  );
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * size, current * size);
  const roots = cats.filter((c) => !c.parentId);

  const pin = (p: Product, rank: number, on: boolean) => {
    setSite((s) => {
      const next = { ...s.pinned };
      if (on) next[p.id] = rank;
      else delete next[p.id];
      return { pinned: next };
    });
    toast(on ? `${p.name}을(를) ${rank}위에 고정했어요` : `${p.name}의 순위 고정을 풀었어요`);
  };
  const exclude = (p: Product) => {
    setSite((s) => {
      const next = { ...s.pinned };
      delete next[p.id];
      return { excluded: [...s.excluded, p.id], pinned: next };
    });
    toast(`${p.name}을(를) BEST에서 뺐어요 · 제외한 제품에서 되돌릴 수 있어요`);
  };

  return (
    <div className="bo-best">
      <div className="bo-best__main">
        <div className="bo-best__filters">
          <div className="bo-list__filters">
            <SelectFilterToken label="카테고리" options={roots.map((c) => ({ id: c.id, label: c.name.ko }))} value={category} onChange={(v) => (setCategory(v), setPage(1))} />
            <SelectFilterToken label="집계 기간" options={periodOptions.map((o) => ({ id: o.value as BestPeriod, label: o.label }))} value={period} onChange={(v) => (setPeriod(v), setPage(1))} />
            {extras.includes('vendor') && <SelectFilterToken label="입점사" options={vendors.map((v) => ({ id: v, label: v }))} value={vendor} onChange={(v) => (setVendor(v), setPage(1))} />}
            {extras.includes('pinned') && (
              <SelectFilterToken label="순위 고정" options={[{ id: 'yes' as const, label: '고정한 제품' }]} value={onlyPinned} onChange={(v) => (setOnlyPinned(v), setPage(1))} />
            )}
            {extras.length < 2 && (
              <div className="bo-pop-anchor" ref={menuRef}>
                <TokenButton tone="default" size="md" className="bo-add-token" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
                  <BoIcon name="plus" size={12} />
                  <b>추가</b>
                </TokenButton>
                {menu && (
                  <DropdownMenu className="bo-menu" role="group" aria-label="필터 추가">
                    {(Object.keys(extraLabel) as Extra[])
                      .filter((x) => !extras.includes(x))
                      .map((x) => (
                        <DropdownMenuItem key={x} onClick={() => (setExtras((v) => [...v, x]), setMenu(false))}>
                          {extraLabel[x]}
                        </DropdownMenuItem>
                      ))}
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={() => go(href.excluded)}>
            제외한 제품 {excluded.length}개
            <BoIcon name="chevron-right" size={16} />
          </Button>
        </div>

        <div className="bo-table-wrap">
          <table className="bo-table bo-best__table">
            <colgroup>
              <col style={{ width: 64 }} />
              <col style={{ width: 88 }} />
              <col style={{ width: 370 }} />
              <col style={{ width: 240 }} />
              <col style={{ width: 92 }} />
              <col style={{ width: 92 }} />
              <col style={{ width: 92 }} />
              <col style={{ width: 92 }} />
            </colgroup>
            <thead>
              <tr className="t-label">
                <th scope="col">순위</th>
                <th scope="col">제품 이미지</th>
                <th scope="col">제품 명</th>
                <th scope="col">카테고리</th>
                <th scope="col">문의 수</th>
                <th scope="col">조회 수</th>
                <th scope="col">순위 고정</th>
                <th scope="col">제외</th>
              </tr>
            </thead>
            <tbody className="t-body">
              {shown.map(({ p, rank, stats }) => (
                <tr key={p.id}>
                  <td>{rank}</td>
                  <td>
                    <Thumbnail className="bo-thumb-32" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} alt="" />
                  </td>
                  <td className="bo-best__name">
                    <a className="bo-table__name" href={href.edit(p.id)}>
                      {p.name}
                    </a>
                  </td>
                  <td>{cats.find((c) => c.id === p.categoryId)?.name.ko}</td>
                  <td>{stats[0]}</td>
                  <td>{stats[1]}</td>
                  <td>
                    <Switch label={`${p.name} ${rank}위에 고정`} hideLabel checked={!!pinned[p.id]} onChange={(v) => pin(p, rank, v)} />
                  </td>
                  <td>
                    <Button variant="secondary" size="sm" onClick={() => exclude(p)}>
                      제외
                    </Button>
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={8} className="bo-best__none bo-muted">
                    조건에 맞는 제품이 없어요
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="bo-list__foot">
          <p className="t-supporting bo-muted">
            {rows.length}개 중 {rows.length ? (current - 1) * size + 1 : 0}–{Math.min(current * size, rows.length)}
          </p>
          <PagerGroup page={current} total={pages} onPage={setPage} pageSize={size} onPageSize={setSize} label="BEST 페이지" buttonSize="sm" />
        </div>
      </div>
      <span className="bo-split__vr" aria-hidden />
      <BestSettingsPanel best={best} />
    </div>
  );
}

function BestSettingsPanel({ best }: { best: BestSettings }) {
  const { draft, setDraft, dirty } = useDraft(best, 'best');
  const save = () => {
    if (!dirty) return toast('바뀐 내용이 없어요');
    setSite({ best: draft });
    toast(`BEST 집계 설정을 저장했어요 · ${updateOptions.find((o) => o.value === draft.update)?.label}에 순위가 바뀌어요`);
  };
  return (
    <aside className="bo-best__side" aria-labelledby="best-settings-title">
      <div className="bo-best__side-head">
        <h2 id="best-settings-title" className="t-h2">
          BEST 집계 설정
        </h2>
        <Button variant="primary" size="md" onClick={save}>
          저장
        </Button>
      </div>
      <Select label="집계 기준" options={basisOptions} value={draft.basis} onChange={(v) => setDraft((d) => ({ ...d, basis: v as BestSettings['basis'] }))} />
      <div className="bo-best__pair">
        <Select label="집계 기간" options={periodOptions} value={draft.period} onChange={(v) => setDraft((d) => ({ ...d, period: v as BestPeriod }))} />
        <Select label="순위 업데이트 기간" options={updateOptions} value={draft.update} onChange={(v) => setDraft((d) => ({ ...d, update: v as BestSettings['update'] }))} />
      </div>
      <Divider />
      <p className="bo-best__last">
        <span className="t-body">마지막 업데이트</span>
        <span className="t-h4">{dot(best.lastUpdated)}</span>
      </p>
    </aside>
  );
}

/**
 * 제외한 제품 — 와이어프레임 3581:11857
 *  브레드크럼(홈 › 사이트 관리 › BEST › 제외한 제품) · 제목 "제외한 제품 N개" … [← BEST로 돌아가기]
 *  설명 · 표(제품 · 카테고리 · 문의 수 · 조회 수 · 제외 해제)
 */
export function ExcludedPage() {
  const products = useStore((s) => s.products);
  const cats = useStore((s) => s.categories);
  const { excluded, best } = useSite((s) => s);
  const list = excluded.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const restore = (p: Product) => {
    setSite((s) => ({ excluded: s.excluded.filter((x) => x !== p.id) }));
    toast(`${p.name}을(를) BEST 순위에 다시 넣었어요`);
  };
  return (
    <div className="bo-page bo-page--flush bo-excl">
      <TitleHead
        crumbs={[
          { label: '홈', href: href.home },
          { label: '사이트 관리', href: href.site() },
          { label: 'BEST', href: href.site('best') },
          { label: '제외한 제품' },
        ]}
        pages={[{ id: 'excluded', label: `제외한 제품 ${list.length}개`, to: href.excluded }]}
        current="excluded"
        actions={
          <Button variant="secondary" size="md" icon={<BoIcon name="arrow-left" size={16} />} onClick={() => go(href.site('best'))}>
            BEST로 돌아가기
          </Button>
        }
      />
      <div className="bo-excl__body">
        <p className="t-body bo-muted">제외한 제품은 BEST에 나오지 않습니다. 제외를 해제하면 바로 순위에 다시 들어갑니다.</p>
        {list.length ? (
          <div className="bo-table-wrap">
            <table className="bo-table bo-best__table">
              <colgroup>
                <col />
                <col style={{ width: 240 }} />
                <col style={{ width: 120 }} />
                <col style={{ width: 120 }} />
                <col style={{ width: 120 }} />
              </colgroup>
              <thead>
                <tr className="t-label">
                  <th scope="col">제품</th>
                  <th scope="col">카테고리</th>
                  <th scope="col">문의 수</th>
                  <th scope="col">조회 수</th>
                  <th scope="col">제외 해제</th>
                </tr>
              </thead>
              <tbody className="t-body">
                {list.map((p) => {
                  const [q, v] = statsFor(p.id, best.period);
                  return (
                    <tr key={p.id}>
                      <td>
                        <span className="bo-excl__product">
                          <Thumbnail className="bo-thumb-32" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} iconSize={16} alt="" />
                          <a className="bo-table__name" href={href.edit(p.id)}>
                            {p.name}
                          </a>
                        </span>
                      </td>
                      <td>{cats.find((c) => c.id === p.categoryId)?.name.ko}</td>
                      <td>{q}</td>
                      <td>{v}</td>
                      <td>
                        <Button variant="secondary" size="sm" onClick={() => restore(p)}>
                          제외 해제
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bo-empty">
            <div>
              <p className="t-h3">제외한 제품이 없어요</p>
              <p className="t-body">BEST 표에서 "제외"를 누르면 여기에 모여요.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
