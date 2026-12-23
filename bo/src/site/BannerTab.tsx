import { useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { today, uid, type Lang } from '../data';
import { NewProductModal } from '../pages/NewProductModal';
import { toast } from '../store';
import { Grip, Select, useReorder } from '../ui/controls';
import { linkOptions, periodText, setSite, useSite, type Banner } from './siteData';
import { ColHead, DescField, DetailHead, HeadActions, ImageBox, ImageInput, LangSeg, LiveBadge, PeriodField, PickRow, Split, plusIcon, useDraft } from './siteUi';

/** 올린 파일 이름 — 목업이라 화면에서만 기억합니다 */
const fileNames = new Map<string, string>();
const nameOf = (src?: string) => (src ? (fileNames.get(src) ?? src.split('/').pop()) : undefined);

/**
 * 배너 — Figma 3509:48286
 *  왼쪽 479: "배너" · "드래그해서 순서를 변경할 수 있어요" · [배너 추가 SM]
 *           줄 56(안쪽 0/40 · 아래 선): 손잡이 · [이름 / 기간] … 스위치 · 배지(노출 중 Green · 예약 Neutral)
 *  오른쪽: [이름 · 배지 / "첨부 이미지가 없는 언어는 대표 언어 이미지로 노출돼요"] … 취소 · 저장
 *         언어(SegmentedControl) → 미리보기 1092×240 → [배너 이미지 · 배너 이름 · 연결 페이지 | 노출 기간 248] 한 줄(간격 16)
 *  머리 오른쪽: [+ 새 제품 등록]
 */
export function BannerTab() {
  const banners = useSite((s) => s.banners);
  const [selId, setSelId] = useState(banners[0]?.id ?? '');
  const sel = banners.find((b) => b.id === selId) ?? banners[0];
  const now = today();
  const [creating, setCreating] = useState(false);
  const { rowProps, handleProps } = useReorder(banners, (next) => {
    setSite({ banners: next });
    toast('배너 순서를 저장했어요');
  });

  const add = () => {
    const b: Banner = { id: uid('bn'), name: '새 배너', images: {}, link: '', from: '', to: '', visible: false };
    setSite((s) => ({ banners: [...s.banners, b] }));
    setSelId(b.id);
    toast('배너를 추가했어요 · 이미지와 이름을 넣고 저장해 주세요');
  };

  return (
    <>
      <HeadActions>
        <Button variant="primary" size="md" icon={plusIcon} onClick={() => setCreating(true)}>
          새 제품 등록
        </Button>
      </HeadActions>
      {creating && <NewProductModal onClose={() => setCreating(false)} />}
      <Split
        list={
          <>
            <ColHead
              title="배너"
              desc="드래그해서 순서를 변경할 수 있어요"
              action={
                <Button variant="secondary" size="sm" icon={plusIcon} onClick={add}>
                  배너 추가
                </Button>
              }
            />
            <ol className="bo-rows" aria-label="배너 순서">
              {banners.map((b) => (
                <li key={b.id} {...rowProps(b.id)}>
                  <PickRow
                    selected={b.id === sel?.id}
                    onSelect={() => setSelId(b.id)}
                    grip={<Grip {...handleProps(b.id, b.name)} />}
                    title={b.name}
                    sub={periodText(b.from, b.to)}
                    switchLabel={`${b.name} 사이트에 표시`}
                    checked={b.visible}
                    onToggle={(v) => {
                      setSite((s) => ({ banners: s.banners.map((x) => (x.id === b.id ? { ...x, visible: v } : x)) }));
                      toast(v ? `${b.name} 배너를 켰어요` : `${b.name} 배너를 껐어요`);
                    }}
                    badge={<LiveBadge visible={b.visible} from={b.from} to={b.to} today={now} />}
                  />
                </li>
              ))}
            </ol>
          </>
        }
        detail={sel ? <BannerDetail key={sel.id} banner={sel} today={now} /> : null}
      />
    </>
  );
}

function BannerDetail({ banner, today: now }: { banner: Banner; today: string }) {
  const { draft, setDraft, dirty, reset } = useDraft(banner, banner.id);
  const [lang, setLang] = useState<Lang>('ja');
  const [tried, setTried] = useState(false);
  const patch = (p: Partial<Banner>) => setDraft((d) => ({ ...d, ...p }));
  const shown = draft.images[lang] ?? draft.images.ja;
  const fallback = !draft.images[lang] && !!draft.images.ja && lang !== 'ja';

  const save = () => {
    setTried(true);
    if (!draft.images.ja || !draft.name.trim() || !draft.link) {
      toast(!draft.images.ja ? '日本語 배너 이미지를 올려 주세요' : !draft.name.trim() ? '배너 이름을 입력해 주세요' : '연결 페이지를 선택해 주세요');
      return;
    }
    if (!dirty) return toast('바뀐 내용이 없어요');
    setSite((s) => ({ banners: s.banners.map((b) => (b.id === draft.id ? { ...draft, name: draft.name.trim() } : b)) }));
    setTried(false);
    toast('배너를 저장했어요');
  };

  return (
    <>
      <DetailHead
        title={draft.name || '이름 없음'}
        badge={<LiveBadge visible={banner.visible} from={draft.from} to={draft.to} today={now} />}
        desc="첨부 이미지가 없는 언어는 대표 언어 이미지로 노출돼요"
        onCancel={() => {
          reset();
          setTried(false);
          if (dirty) toast('바꾼 내용을 되돌렸어요');
        }}
        onSave={save}
      />
      <LangSeg value={lang} onChange={setLang} filled={(l) => !!draft.images[l]} />
      <ImageBox
        className="bo-banner-preview"
        src={shown}
        label="배너 이미지"
        size="1920 × 422"
        action={fallback ? <span className="bo-imgbox__note t-supporting">日本語 이미지로 보여요</span> : undefined}
      />
      <div className="bo-frow bo-frow--banner">
        <ImageInput
          className="bo-grow"
          label="배너 이미지"
          required={lang === 'ja'}
          description="세로로 긴 이미지 · 언어별로 다르게 올릴 수 있습니다"
          fileName={nameOf(draft.images[lang])}
          onFile={(url, name) => {
            fileNames.set(url, name);
            patch({ images: { ...draft.images, [lang]: url } });
          }}
        />
        <DescField
          className="bo-grow"
          label="배너 이름"
          required
          description="배너 이름을 입력해주세요"
          value={draft.name}
          placeholder="예) bright Implant"
          onValueChange={(v) => patch({ name: v })}
          error={tried && !draft.name.trim() ? '배너 이름을 입력해 주세요.' : undefined}
        />
        <Select
          className="bo-grow"
          label="연결 페이지"
          required
          description="배너를 클릭했을 때 랜딩되는 페이지를 선택해요"
          placeholder="이동할 페이지를 선택해 주세요"
          options={linkOptions}
          value={draft.link}
          onChange={(v) => patch({ link: v })}
          error={tried && !draft.link ? '연결 페이지를 선택해 주세요.' : undefined}
        />
        <PeriodField
          className="bo-w-248"
          label="노출 기간"
          description="날짜를 선택하지 않으면 상시노출 돼요"
          value={{ from: draft.from, to: draft.to }}
          onChange={(v) => patch({ from: v.from, to: v.to })}
        />
      </div>
    </>
  );
}
