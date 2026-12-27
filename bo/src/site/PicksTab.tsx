import { useState, type ReactNode } from 'react';
import type { Product } from '../data';
import { href } from '../router';
import { toast, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Switch } from '../ui/controls';
import { PickFinder } from './PickFinder';
import { setSite, useSite } from './siteData';
import { ColHead, OrderList, SaveButtons, Split } from './siteUi';

const MAX_PICKS = 10;
const MAX_MANUALS = 5;
const SCREENS = [
  { at: 0, label: '첫 화면 (1~5)' },
  { at: 5, label: '두 번째 화면 (6~10)' },
];

/** 고른 목록의 사본 — "저장하기"를 눌러야 반영되고, "취소"는 저장된 목록으로 되돌립니다. 다른 탭에 다녀와도 남아 있게 들고 있습니다(새로고침하면 사라집니다). */
const kept = new Map<string, string[]>();
function useKeptIds(key: string, source: string[]) {
  const [ids, set] = useState(() => kept.get(key) ?? source);
  const setIds = (next: string[]) => {
    kept.set(key, next);
    set(next);
  };
  const saved = () => void kept.delete(key);
  const reset = () => {
    saved();
    set(source);
  };
  return { ids, setIds, dirty: ids.join() !== source.join(), saved, reset };
}

/** 목록 머리 오른쪽 — [사이트에 표시(바로 반영) · 16 · 취소 · 8 · 저장하기] */
function ListActions({ dirty, onReset, onSave, children }: { dirty: boolean; onReset: () => void; onSave: () => void; children: ReactNode }) {
  return (
    <SaveButtons
      extra={children}
      saveLabel="저장하기"
      onCancel={() => {
        onReset();
        if (dirty) toast('바꾼 내용을 되돌렸어요');
      }}
      onSave={() => (dirty ? onSave() : toast('바뀐 내용이 없어요'))}
    />
  );
}

/**
 * 추천 제품 — Figma 3636:67458 · 3601:51111 · 3636:68051. 메인 "이번 주 추천 제품"에 5개씩 넘겨 가며 보입니다.
 *  왼쪽 639: 제품 찾기(검색 + 분류 트리 → 체크)  |  오른쪽: 이번 주 추천 제품 — 첫 화면 (1~5) · 두 번째 화면 (6~10)
 */
export function PicksTab() {
  const products = useStore((s) => s.products);
  const { picks, picksVisible } = useSite((s) => s);
  const { ids, setIds, dirty, saved, reset } = useKeptIds('picks', picks);
  const items = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  return (
    <>
      <Split
        className="bo-split--find"
        list={
          <PickFinder
            title="제품 찾기"
            desc="공개 중인 제품만 조회할 수 있어요"
            items={products.filter((p) => p.status === 'public').map((p) => ({ id: p.id, categoryId: p.categoryId, name: p.name, keywords: p.code, thumb: p.photos[0]?.src ?? null }))}
            picked={ids}
            onToggle={(id, on) => setIds(on ? [...ids, id] : ids.filter((x) => x !== id))}
            max={MAX_PICKS}
          />
        }
        detail={
          <>
            <ColHead
              title="이번 주 추천 제품"
              desc={`${MAX_PICKS}개 까지 등록 가능해요`}
              action={
                <ListActions
                  dirty={dirty}
                  onReset={reset}
                  onSave={() => {
                    setSite({ picks: ids });
                    saved();
                    toast('추천 제품을 저장했어요');
                  }}
                >
                  <Switch
                    label="사이트에 표시"
                    checked={picksVisible}
                    onChange={(v) => {
                      setSite({ picksVisible: v });
                      toast(v ? '이번 주 추천 제품을 메인에 다시 보여요' : '이번 주 추천 제품을 메인에서 숨겼어요');
                    }}
                  />
                </ListActions>
              }
            />
            {items.length ? (
              <OrderList
                label="이번 주 추천 제품 순서"
                items={items}
                sections={SCREENS}
                onChange={(next) => setIds(next.map((p) => p.id))}
                render={(p) => ({ thumb: p.photos[0]?.src ?? null, name: p.name, link: href.edit(p.id) })}
              />
            ) : (
              <p className="bo-cat__none t-body bo-muted">왼쪽에서 제품을 골라 주세요.</p>
            )}
          </>
        }
      />
    </>
  );
}

/**
 * 사용설명서 — Figma 3639:69279 · 3636:68705 · 3639:93242. 추천 제품과 같은 틀이고, 사진 자리에 파일 아이콘이 들어갑니다.
 *  파일은 제품 편집의 "자료 다운로드"에서 올립니다(종류 사용설명서 (IFU)).
 */
export function ManualsTab() {
  const products = useStore((s) => s.products);
  const { manuals, manualsVisible } = useSite((s) => s);
  const { ids, setIds, dirty, saved, reset } = useKeptIds('manuals', manuals);
  const all = products.flatMap((p) => p.files.filter((f) => f.kind === 'ifu').map((f) => ({ id: `${p.id}/${f.id}`, p, name: f.title || f.fileName })));
  const items = ids.map((id) => all.find((x) => x.id === id)).filter((x): x is (typeof all)[number] => !!x);
  return (
    <>
      <Split
        className="bo-split--find"
        list={
          <PickFinder
            title="사용설명서 찾기"
            desc="제품 관리의 ‘자료 다운로드’에서 올린 사용설명서를 조회해요"
            items={all.map((x) => ({ id: x.id, categoryId: x.p.categoryId, name: x.name, keywords: `${x.p.name} ${x.p.code}` }))}
            picked={ids}
            onToggle={(id, on) => setIds(on ? [...ids, id] : ids.filter((x) => x !== id))}
            max={MAX_MANUALS}
          />
        }
        detail={
          <>
            <ColHead
              title="이번 주 추천 제품"
              desc={`${MAX_MANUALS}개 까지 등록 가능해요`}
              action={
                <ListActions
                  dirty={dirty}
                  onReset={reset}
                  onSave={() => {
                    setSite({ manuals: ids });
                    saved();
                    toast('사용설명서를 저장했어요');
                  }}
                >
                  <Switch
                    label="사이트에 표시"
                    checked={manualsVisible}
                    onChange={(v) => {
                      setSite({ manualsVisible: v });
                      toast(v ? '사용설명서를 메인에 다시 보여요' : '사용설명서를 메인에서 숨겼어요');
                    }}
                  />
                </ListActions>
              }
            />
            {items.length ? (
              <OrderList
                label="메인 사용설명서 순서"
                items={items}
                sections={SCREENS}
                onChange={(next) => setIds(next.map((x) => x.id))}
                render={(x) => ({ icon: <BoIcon name="file-text" size={16} className="bo-olist__file" />, name: x.name, sub: x.p.name, link: href.edit(x.p.id) })}
              />
            ) : (
              <p className="bo-cat__none t-body bo-muted">왼쪽에서 사용설명서를 골라 주세요.</p>
            )}
          </>
        }
      />
    </>
  );
}
