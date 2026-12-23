import { useState } from 'react';
import { TextAreaField, TextField } from '../../../src/components/ui/Field';
import type { Lang } from '../data';
import { toast } from '../store';
import { setSite, useSite, type Notices, type Pair } from './siteData';
import { DetailHead, LangSeg, SubHead, useDraft } from './siteUi';

/**
 * 안내 문구 — 와이어프레임 3498:9314 · 메인에 늘 보이는 안내 문구를 고칩니다.
 *  언어(언어마다 따로 입력) · 저장
 *  맨 위 띠(모든 페이지 맨 위) · 신뢰 정보 4칸(메인 배너 바로 아래) · 주문 안내(제목 · 설명 · 단계 4, 메인 아래쪽 "메일로 문의하기"와 함께)
 */
export function NoticesTab() {
  const notices = useSite((s) => s.notices);
  const { draft, setDraft, dirty, reset } = useDraft(notices, 'notices');
  const [lang, setLang] = useState<Lang>('ja');
  const [tried, setTried] = useState(false);
  const setPair = (key: 'trust' | 'steps', i: number, p: Partial<Pair>) =>
    setDraft((d) => ({ ...d, [key]: { ...d[key], [lang]: d[key][lang].map((x, j) => (j === i ? { ...x, ...p } : x)) } }));
  const setText = (key: 'top' | 'orderTitle' | 'orderDesc', v: string) => setDraft((d) => ({ ...d, [key]: { ...d[key], [lang]: v } }));
  const save = () => {
    setTried(true);
    if (!draft.top.ja.trim() || !draft.orderTitle.ja.trim()) return toast('日本語 필수 문구를 입력해 주세요');
    if (!dirty) return toast('바뀐 내용이 없어요');
    setSite({ notices: draft as Notices });
    setTried(false);
    toast('안내 문구를 저장했어요');
  };
  const need = (v: string) => (tried && lang === 'ja' && !v.trim() ? '내용을 입력해 주세요.' : undefined);

  return (
    <div className="bo-single">
      <DetailHead
        title="안내 문구"
        desc="메인에 늘 보이는 안내 문구를 고칩니다"
        onCancel={() => {
          reset();
          setTried(false);
          if (dirty) toast('바꾼 내용을 되돌렸어요');
        }}
        onSave={save}
      />
      <LangSeg value={lang} onChange={setLang} note="아래 문구는 언어마다 따로 입력합니다" filled={(l) => !!draft.top[l].trim()} />

      <section className="bo-site-sec" aria-label="맨 위 띠">
        <SubHead title="맨 위 띠" desc="모든 페이지 맨 위에 보입니다" />
        <TextField className="bo-field-lg" aria-label="맨 위 띠 문구" required={lang === 'ja'} value={draft.top[lang]} onValueChange={(v) => setText('top', v)} error={need(draft.top[lang])} />
      </section>

      <section className="bo-site-sec" aria-label="신뢰 정보">
        <SubHead title="신뢰 정보" desc="메인 배너 바로 아래에 4칸으로 보입니다" />
        <div className="bo-cards4">
          {draft.trust[lang].map((t, i) => (
            <div key={i} className="bo-card bo-card--tight">
              <span className="t-supporting bo-muted">{i + 1}칸</span>
              <TextField className="bo-field-lg" label="제목" value={t.title} onValueChange={(v) => setPair('trust', i, { title: v })} />
              <TextAreaField label="설명" value={t.desc} onValueChange={(v) => setPair('trust', i, { desc: v })} />
            </div>
          ))}
        </div>
      </section>

      <section className="bo-site-sec" aria-label="주문 안내">
        <SubHead title="주문 안내" desc="메인 아래쪽에 '메일로 문의하기' 버튼과 함께 보입니다" />
        <TextField
          className="bo-field-lg"
          label="제목"
          required={lang === 'ja'}
          value={draft.orderTitle[lang]}
          onValueChange={(v) => setText('orderTitle', v)}
          error={need(draft.orderTitle[lang])}
        />
        <TextAreaField label="설명" value={draft.orderDesc[lang]} onValueChange={(v) => setText('orderDesc', v)} />
        <div className="bo-cards4">
          {draft.steps[lang].map((t, i) => (
            <div key={i} className="bo-card bo-card--tight">
              <span className="bo-step t-label" aria-hidden>
                {i + 1}
              </span>
              <TextField className="bo-field-lg" label={`${i + 1}단계 제목`} value={t.title} onValueChange={(v) => setPair('steps', i, { title: v })} />
              <TextAreaField label="설명" value={t.desc} onValueChange={(v) => setPair('steps', i, { desc: v })} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
