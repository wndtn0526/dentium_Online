import { useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { langLabel, type Product } from '../data';
import { href } from '../router';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { SearchInput, Switch } from '../ui/controls';
import { setSite, useSite } from './siteData';
import { ColHead, OrderList, ProductFinder, Split } from './siteUi';

const MAX_PICKS = 10;
const MAX_MANUALS = 5;

function useCategoryName() {
  const cats = useStore((s) => s.categories);
  return (p: Product) => {
    let c = cats.find((x) => x.id === p.categoryId);
    while (c?.parentId) c = cats.find((x) => x.id === c!.parentId);
    return c?.name.ko ?? '';
  };
}

/** 오른쪽 머리 — 제목 · 설명 … 사이트에 표시(바로 저장) */
function ShowSwitch({ checked, onChange, what }: { checked: boolean; onChange: (v: boolean) => void; what: string }) {
  return (
    <Switch
      label="사이트에 표시"
      checked={checked}
      onChange={(v) => {
        onChange(v);
        toast(v ? `${what}을 메인에 다시 보여요` : `${what}을 메인에서 숨겼어요`);
      }}
    />
  );
}

/**
 * 추천 제품 — 와이어프레임 3466:8773 · 메인 "이번 주 추천 제품"에 5개씩 넘겨 가며 보입니다.
 *  왼쪽: 제품 찾기(공개 중인 제품만 · 추가 / 추가됨)  오른쪽: 이번 주 추천 제품 10개 — 첫 화면(1 ~ 5) · 넘기면 보이는 화면(6 ~ 10)
 *  순서 · 추가 · 빼기는 바로 저장됩니다.
 */
export function PicksTab() {
  const products = useStore((s) => s.products);
  const { picks, picksVisible } = useSite((s) => s);
  const catName = useCategoryName();
  const items = picks.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const save = (next: Product[], what: string) => {
    setSite({ picks: next.map((p) => p.id) });
    toast(what);
  };
  return (
    <Split
      list={
        <ProductFinder
          products={products}
          categoryName={catName}
          added={picks}
          full={picks.length >= MAX_PICKS ? `${MAX_PICKS}개까지 고를 수 있어요` : null}
          onAdd={(id) => {
            const p = products.find((x) => x.id === id)!;
            save([...items, p], `${p.name}을(를) 추천 제품에 넣었어요`);
          }}
        />
      }
      detail={
        <>
          <ColHead
            title="이번 주 추천 제품"
            desc={`${items.length}개 · 메인 '이번 주 추천 제품'에 5개씩 넘겨 가며 보입니다 · 끌어서 순서를 바꿉니다`}
            action={<ShowSwitch checked={picksVisible} onChange={(v) => setSite({ picksVisible: v })} what="이번 주 추천 제품" />}
          />
          {items.length ? (
            <OrderList
              label="이번 주 추천 제품 순서"
              items={items}
              sections={[
                { at: 0, label: '첫 화면 (1 ~ 5)' },
                { at: 5, label: '넘기면 보이는 화면 (6 ~ 10)' },
              ]}
              onChange={(next) => save(next, next.length < items.length ? '추천 제품에서 뺐어요' : '추천 순서를 저장했어요')}
              render={(p) => ({ thumb: p.photos[0]?.src ?? null, name: p.name, sub: catName(p), link: href.edit(p.id) })}
            />
          ) : (
            <p className="bo-cat__none t-body bo-muted">왼쪽에서 제품을 추가해 주세요. 메인에는 5개씩 보입니다.</p>
          )}
        </>
      }
    />
  );
}

/**
 * 사용설명서 — 와이어프레임 3498:8874
 *  메인 "제품 사용설명서를 바로 확인하세요"에 보일 5개를 고릅니다. 파일은 제품 편집의 "자료 다운로드"에서 올리고(종류 사용설명서 (IFU)),
 *  사용설명서(IFU) 페이지에는 올린 것이 모두 보입니다.
 */
export function ManualsTab() {
  const products = useStore((s) => s.products);
  const { manuals, manualsVisible } = useSite((s) => s);
  const catName = useCategoryName();
  const [q, setQ] = useState('');
  const all = products.flatMap((p) => p.files.filter((f) => f.kind === 'ifu').map((f) => ({ id: `${p.id}/${f.id}`, p, f })));
  const chosen = manuals.map((id) => all.find((x) => x.id === id)).filter((x): x is (typeof all)[number] => !!x);
  const found = all.filter((x) => (x.f.title + x.p.name + x.f.fileName).toLowerCase().includes(q.trim().toLowerCase()));
  const sub = (x: (typeof all)[number]) => [catName(x.p), x.f.rev && `개정 ${x.f.rev}`, langLabel[x.f.lang]].filter(Boolean).join(' · ');
  const full = chosen.length >= MAX_MANUALS;
  return (
    <Split
      list={
        <section className="bo-finder" aria-label="사용설명서 찾기">
          <ColHead title="사용설명서 찾기" desc="제품 편집에서 올린 사용설명서만 나옵니다" />
          <div className="bo-finder__search">
            <SearchInput value={q} onChange={setQ} placeholder="사용설명서 또는 제품명" label="사용설명서 검색" />
          </div>
          <ul className="bo-finder__list">
            {found.map((x) => (
              <li key={x.id} className="bo-finder__row">
                <span className="bo-finder__icon" aria-hidden>
                  <BoIcon name="file-text" size={16} />
                </span>
                <span className="bo-finder__text">
                  <a className="t-label bo-finder__name" href={href.edit(x.p.id)}>
                    {x.f.title || x.f.fileName}
                  </a>
                  <span className="t-supporting bo-muted">{sub(x)}</span>
                </span>
                {manuals.includes(x.id) ? (
                  <span className="t-supporting bo-muted bo-finder__done">추가됨</span>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={full}
                    title={full ? `${MAX_MANUALS}개까지 고를 수 있어요` : undefined}
                    onClick={() => {
                      setSite({ manuals: [...manuals, x.id] });
                      toast(`${x.f.title}을(를) 메인에 넣었어요`);
                    }}
                  >
                    추가
                  </Button>
                )}
              </li>
            ))}
            {!found.length && <li className="bo-finder__none t-body bo-muted">찾는 사용설명서가 없어요</li>}
          </ul>
        </section>
      }
      detail={
        <>
          <ColHead
            title="메인에 보일 사용설명서"
            desc={`${chosen.length}개 · 메인 '제품 사용설명서를 바로 확인하세요'에 보일 ${MAX_MANUALS}개를 고릅니다 · 끌어서 순서를 바꿉니다`}
            action={<ShowSwitch checked={manualsVisible} onChange={(v) => setSite({ manualsVisible: v })} what="사용설명서" />}
          />
          <OrderList
            label="메인 사용설명서 순서"
            items={chosen}
            onChange={(next) => {
              setSite({ manuals: next.map((x) => x.id) });
              toast(next.length < chosen.length ? '메인에서 뺐어요' : '순서를 저장했어요');
            }}
            render={(x) => ({
              icon: (
                <span className="bo-finder__icon" aria-hidden>
                  <BoIcon name="file-text" size={16} />
                </span>
              ),
              name: x.f.title || x.f.fileName,
              sub: sub(x),
            })}
          />
          <p className="t-supporting bo-muted">파일은 제품 관리 › 제품 편집의 "자료 다운로드"에서 올립니다. 사용설명서(IFU) 페이지에는 올린 사용설명서가 모두 보입니다.</p>
        </>
      }
    />
  );
}
