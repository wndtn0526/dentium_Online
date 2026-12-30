import { useRef, useState } from 'react';
import { Divider } from '../../../src/components/ui/Divider';
import { TextAreaField, TextField } from '../../../src/components/ui/Field';
import type { Lang } from '../data';
import { toast } from '../store';
import type { L10n } from './linesData';
import { setSite, useSite } from './siteData';
import { ColHead, DraftButtons, LangSeg, problemsOf, useKeptDraft, useRequired } from './siteUi';
import type { Notices } from './tabsData';
import './noticesTab.css';

/**
 * 안내 문구 — Figma 40000075:38790
 *  [언어 … 취소 · 저장하기] → 상단 안내 띠 배너(모든 페이지) → 선 → 주문 안내(제목 · 설명 · 네 단계)
 */
export function NoticesTab() {
  const saved = useSite((s) => s.notices);
  const { draft, setDraft, dirty, done, reset } = useKeptDraft('notices', saved);
  const [lang, setLang] = useState<Lang>('ja');
  const box = useRef<HTMLDivElement>(null);
  const ja = lang === 'ja';
  const need = useRequired(problemsOf([!!draft.strip.ja.trim(), 'strip', '띠 배너 내용을 입력해 주세요'], [!!draft.title.ja.trim(), 'title', '주문 안내 제목을 입력해 주세요']), box, () => setLang('ja'));
  const patch = (p: Partial<Notices>) => setDraft({ ...draft, ...p });
  /** 다른 언어의 빈 칸에는 대표 언어 글자를 흐리게 보여 줍니다 */
  const field = (t: L10n, put: (t: L10n) => void, example = '') => ({ value: t[lang], placeholder: (!ja && t.ja) || example, onValueChange: (v: string) => put({ ...t, [lang]: v }) });

  return (
    <div className="bo-line bo-notices" ref={box}>
      <div className="bo-notices__bar">
        <LangSeg value={lang} onChange={setLang} />
        <DraftButtons
          dirty={dirty}
          check={need.check}
          onReset={() => {
            reset();
            need.clear();
          }}
          onSave={() => {
            setSite({ notices: draft });
            done();
            toast('안내 문구를 저장했어요');
          }}
        />
      </div>
      <ColHead title="상단 안내 띠 배너" desc="모든 페이지 맨 위에 보이는 문구에요" />
      <TextField className="bo-field-lg bo-notices__strip" label="띠 배너 내용" required={ja} {...field(draft.strip, (strip) => patch({ strip }), '예시) 가격과 주문은 메일로 안내드립니다.')} error={ja ? need.err('strip') : undefined} />
      <Divider />
      <ColHead title="주문 안내" desc="메인 사이트 하단에 ‘메일로 문의하기’ 버튼과 함께 보여요" />
      <div className="bo-notices__guide">
        <div className="bo-notices__pair">
          <TextField className="bo-field-lg" label="제목" required={ja} {...field(draft.title, (title) => patch({ title }), '예시) 주문은 이렇게 진행됩니다.')} error={ja ? need.err('title') : undefined} />
          <TextField className="bo-field-lg" label="설명" {...field(draft.desc, (desc) => patch({ desc }), '예시) 메일로 문의하시면 견적을 보내드립니다.')} />
        </div>
        <ol className="bo-notices__steps">
          {draft.steps.map((s, i) => {
            const put = (p: Partial<typeof s>) => patch({ steps: draft.steps.map((x, j) => (j === i ? { ...x, ...p } : x)) });
            return (
              <li key={i}>
                <span className="t-h2">{String(i + 1).padStart(2, '0')}</span>
                <TextField className="bo-field-lg" aria-label={`${i + 1}단계 제목`} {...field(s.title, (title) => put({ title }), '제목을 입력해 주세요')} />
                <TextAreaField aria-label={`${i + 1}단계 설명`} {...field(s.desc, (desc) => put({ desc }), '설명을 입력해 주세요')} />
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
