import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Breadcrumbs } from '../../../src/components/ui/Breadcrumbs';
import { Button } from '../../../src/components/ui/Button';
import { Divider } from '../../../src/components/ui/Divider';
import { DropdownMenu, DropdownMenuDivider, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { FieldLabel, SelectField, TextAreaField, TextField } from '../../../src/components/ui/Field';
import { SideNavItem } from '../../../src/components/ui/SideNav';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { Token } from '../../../src/components/ui/Token';
import { categoryPath, LANGS, langLabel, STATUSES, statusLabel, techniqueOptions, uid, vendors, type Intro, type Lang, type Product, type Status } from '../data';
import { href } from '../router';
import { moveProducts, setStatus, toast, updateProduct, useStore } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { DropZone, Grip, Modal, SearchInput, SegmentedControl, useDismiss, useReorder } from '../ui/controls';
import { SitePreview } from './SitePreview';
import './ProductEditPage.css';

/** 왼쪽 네비게이션 — Figma에는 규격이 빠져 있어(가운데에는 있음) 소개 문구 다음에 넣었습니다. */
const SECTIONS = [
  { id: 'basic', label: '기본 정보' },
  { id: 'photos', label: '사진' },
  { id: 'intro', label: '소개 문구' },
  { id: 'spec', label: '규격' },
  { id: 'compat', label: '호환 부품' },
  { id: 'files', label: '자료 다운로드' },
] as const;
type SectionId = (typeof SECTIONS)[number]['id'];
const statusTone: Record<Status, 'green' | 'gray'> = { public: 'green', ready: 'gray', hidden: 'gray' };

/** 저장하지 않은 입력 — 다른 화면에 다녀와도 남아 있게 제품별로 들고 있습니다(새로고침하면 사라집니다). */
const drafts = new Map<string, Product>();
const comparable = (p: Product) => JSON.stringify({ ...p, status: '', updatedAt: '', history: [] });

/**
 * 제품 편집 — Figma 3397:61569 (사이트 미리보기: 목록 카드 3441:32678 · 상세 3414:17912)
 *  왼쪽 208: 네비게이션 + 공개 전 점검 / 가운데: 입력 / 오른쪽 344: 사이트 미리보기(입력하는 대로 반영) + 조회 통계
 *  입력은 "저장"을 눌러야 목록에 반영됩니다. 상태 변경은 바로 반영되고, 공개는 필수 점검 4개를 채워야 할 수 있습니다.
 */
export function ProductEditPage({ id }: { id: string }) {
  const saved = useStore((s) => s.products.find((p) => p.id === id));
  if (!saved) {
    return (
      <div className="bo-page">
        <div className="bo-empty">
          <div>
            <p className="t-h3">제품을 찾을 수 없어요</p>
            <p className="t-body">
              <a href={href.products}>제품 목록으로 돌아가기</a>
            </p>
          </div>
        </div>
      </div>
    );
  }
  return <Editor saved={saved} />;
}

function Editor({ saved }: { saved: Product }) {
  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const [draft, setDraftState] = useState<Product>(() => drafts.get(saved.id) ?? structuredClone(saved));
  const [lang, setLang] = useState<Lang>('ja');
  const [section, setSection] = useState<SectionId>('basic');
  const [statusOpen, setStatusOpen] = useState(false);
  const [dialog, setDialog] = useState<null | 'history' | 'preview' | 'blocked'>(null);
  const [tried, setTried] = useState(false);
  const refs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const holding = useRef(0);
  const statusRef = useDismiss(statusOpen, () => setStatusOpen(false));

  const dirty = useMemo(() => comparable(draft) !== comparable(saved), [draft, saved]);
  const setDraft = (fn: (d: Product) => Product) =>
    setDraftState((d) => {
      const next = fn(d);
      drafts.set(next.id, next);
      return next;
    });
  const patch = (p: Partial<Product>) => setDraft((d) => ({ ...d, ...p }));
  const patchIntro = (l: Lang, p: Partial<Intro>) => setDraft((d) => ({ ...d, intro: { ...d.intro, [l]: { ...d.intro[l], ...p } } }));

  // 공개 전 점검 — 필수 4개 + 선택 1개
  const checks = [
    { label: '제품명 · 카테고리', done: !!draft.name.trim() && !!draft.categoryId, required: true },
    { label: '대표 사진', done: draft.photos.length > 0, required: true },
    { label: '일본어 소개 문구', done: !!draft.intro.ja.oneLine.trim(), required: true },
    { label: '규격 1줄 이상', done: draft.specRows.some((r) => r.code.trim()), required: true },
    { label: '영어 · 한국어 문구 (선택)', done: !!draft.intro.en.oneLine.trim() && !!draft.intro.ko.oneLine.trim(), required: false },
  ];
  const requiredLeft = checks.filter((c) => c.required && !c.done).length;

  // 네비게이션: 화면 위쪽 120 선을 지난 마지막 섹션 (맨 아래까지 내리면 마지막 섹션)
  useEffect(() => {
    const onScroll = () => {
      if (Date.now() < holding.current) return;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let cur: SectionId = 'basic';
      for (const s of SECTIONS) {
        const el = refs.current[s.id];
        if (el && el.getBoundingClientRect().top <= 120) cur = s.id;
      }
      setSection(atEnd ? 'files' : cur);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const goTo = (sid: SectionId) => {
    setSection(sid);
    holding.current = Date.now() + 900;
    const el = refs.current[sid];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24, behavior: 'smooth' });
  };

  // 저장하지 않은 입력이 있으면 새로고침 · 창 닫기 때 브라우저가 확인합니다.
  useEffect(() => {
    if (!dirty) return;
    const on = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', on);
    return () => window.removeEventListener('beforeunload', on);
  }, [dirty]);

  const save = () => {
    setTried(true);
    if (!draft.name.trim() || !draft.categoryId) {
      goTo('basic');
      toast('제품명과 카테고리를 채워 주세요');
      return;
    }
    if (saved.status === 'public' && requiredLeft) {
      setDialog('blocked');
      return;
    }
    if (!dirty) {
      toast('바뀐 내용이 없어요');
      return;
    }
    if (draft.categoryId !== saved.categoryId) moveProducts([draft.id], draft.categoryId);
    const { history: _h, updatedAt: _u, status: _s, ...rest } = draft;
    void [_h, _u, _s];
    updateProduct(draft.id, rest, '제품 정보 저장');
    drafts.delete(draft.id);
    toast('저장했어요');
  };

  const changeStatus = (s: Status) => {
    setStatusOpen(false);
    if (s === saved.status) return;
    if (s === 'public' && requiredLeft) {
      setDialog('blocked');
      return;
    }
    setStatus([draft.id], s, `상태를 ${statusLabel[s]}(으)로 변경`);
    patch({ status: s });
    toast(`상태를 ${statusLabel[s]}(으)로 바꿨어요`);
  };

  const catOptions = categories
    .filter((c) => !c.parentId)
    .flatMap((c) => [c, ...categories.filter((x) => x.parentId === c.id)])
    .map((c) => ({ value: c.id, label: categoryPath(categories, c.id) }));
  const setRef = (sid: SectionId) => (el: HTMLElement | null) => void (refs.current[sid] = el);

  return (
    <div className="bo-page bo-edit">
      <div className="bo-edit__top">
        <div className="bo-head">
          <Breadcrumbs items={[{ label: '홈', href: href.products }, { label: '제품 관리', href: href.products }]} />
          <div className="bo-head__row">
            <h1 className="bo-head__title t-h1">
              <span className="bo-edit__name">{draft.name.trim() || '제품명 없음'}</span>
              <Badge tone={statusTone[saved.status]}>{statusLabel[saved.status]}</Badge>
              {dirty && <span className="bo-edit__dirty t-supporting">저장하지 않은 변경 있음</span>}
            </h1>
            <div className="bo-head__actions">
              <div className="bo-pop-anchor" ref={statusRef}>
                <Button variant="secondary" size="md" selected={statusOpen} aria-expanded={statusOpen} aria-haspopup="menu" onClick={() => setStatusOpen((o) => !o)}>
                  상태: {statusLabel[saved.status]}
                  <BoIcon name="chevron-down" size={16} />
                </Button>
                {statusOpen && (
                  <DropdownMenu className="bo-menu bo-menu--end" role="menu" aria-label="상태 변경">
                    <p className="bo-menu__title t-label">상태 변경</p>
                    <DropdownMenuDivider />
                    {STATUSES.map((s) => (
                      <DropdownMenuItem key={s} role="menuitemradio" aria-checked={saved.status === s} highlighted={saved.status === s} onClick={() => changeStatus(s)}>
                        {statusLabel[s]}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenu>
                )}
              </div>
              <Button variant="secondary" size="md" icon={<BoIcon name="external-link" size={16} />} onClick={() => setDialog('preview')}>
                미리보기
              </Button>
              <Button variant="primary" size="md" onClick={save}>
                저장
              </Button>
            </div>
          </div>
        </div>
        <Divider />
      </div>

      <div className="bo-edit__cols">
        {/* 왼쪽: 네비게이션 · 공개 전 점검 */}
        <aside className="bo-edit__nav" aria-label="입력 안내">
          <h2 className="t-h2">네비게이션</h2>
          <nav className="bo-edit__links" aria-label="입력 섹션">
            {SECTIONS.map((s) => (
              <SideNavItem key={s.id} label={s.label} labelStyle="t-body" tone="brand" selected={section === s.id} aria-current={section === s.id ? 'true' : undefined} onClick={() => goTo(s.id)} />
            ))}
          </nav>
          <Divider />
          <div className="bo-sec-head">
            <h2 className="t-h2">공개 전 점검</h2>
            <p className="t-body bo-muted">{requiredLeft ? `필수 ${requiredLeft}개 남음` : '필수 4개 모두 완료'}</p>
          </div>
          <ul className="bo-checks">
            {checks.map((c) => (
              <li key={c.label} className={`t-body ${c.done && c.required ? 'is-done' : ''}`}>
                <BoIcon name={c.done ? 'circle-check' : 'circle-dashed'} size={16} />
                {c.label}
                <span className="bo-sr">{c.done ? ' — 완료' : ' — 아직'}</span>
              </li>
            ))}
          </ul>
        </aside>
        <span className="bo-edit__vr" aria-hidden />

        {/* 가운데: 입력 */}
        <div className="bo-edit__form">
          <section ref={setRef('basic')} className="bo-edit__sec" aria-labelledby="sec-basic">
            <SecHead id="sec-basic" title="기본 정보" desc="제품 기본정보를 입력해주세요" />
            <div className="bo-edit__grid">
              <TextField
                className="bo-field-lg"
                label="제품명"
                required
                value={draft.name}
                onValueChange={(v) => patch({ name: v })}
                error={tried && !draft.name.trim() ? '제품명을 입력해 주세요.' : undefined}
              />
              <SelectField
                className="bo-field-lg"
                label="카테고리"
                required
                options={catOptions.map((o) => o.label)}
                value={catOptions.find((o) => o.value === draft.categoryId)?.label ?? ''}
                onValueChange={(l) => patch({ categoryId: catOptions.find((o) => o.label === l)?.value ?? '' })}
                placeholder="카테고리 선택"
              />
              <SelectField className="bo-field-lg" label="입점사" options={vendors} value={draft.vendor} onValueChange={(v) => patch({ vendor: v })} />
              <TechniqueInput value={draft.techniques} onChange={(v) => patch({ techniques: v })} />
            </div>
          </section>
          <Divider />

          <section ref={setRef('photos')} className="bo-edit__sec" aria-labelledby="sec-photos">
            <SecHead id="sec-photos" title="썸네일 등록" desc="제품의 썸네일 이미지를 등록해주세요" />
            <DropZone
              accept="image/jpeg,image/png,image/webp"
              label="사진을 끌어다 놓거나 클릭해서 올리기"
              description="여러 장 한 번에 · JPG · PNG · WebP"
              onFiles={(files) => {
                const added = files.filter((f) => f.type.startsWith('image/')).map((f) => ({ id: uid('ph'), src: URL.createObjectURL(f) }));
                if (!added.length) return toast('이미지 파일만 올릴 수 있어요');
                patch({ photos: [...draft.photos, ...added] });
                toast(`사진 ${added.length}장을 올렸어요`);
              }}
            />
            <PhotoGrid photos={draft.photos} onChange={(photos) => patch({ photos })} />
            <p className="t-body bo-muted">끌어서 순서변경 · 사진에 마우스를 올리면 삭제버튼 노출</p>
          </section>
          <Divider />

          <section ref={setRef('intro')} className="bo-edit__sec" aria-labelledby="sec-intro">
            <SecHead id="sec-intro" title="소개 문구" desc="입력하지 않은 언어는 대표언어로 노출됩니다" />
            <SegmentedControl label="입력 언어" options={LANGS.map((l) => ({ value: l, label: langLabel[l] }))} value={lang} onChange={setLang} />
            <IntroFields key={lang} lang={lang} draft={draft} patchIntro={patchIntro} />
          </section>
          <Divider />

          <section ref={setRef('spec')} className="bo-edit__sec" aria-labelledby="sec-spec">
            <SpecTable draft={draft} patch={patch} />
          </section>
          <Divider />

          <section ref={setRef('compat')} className="bo-edit__sec" aria-labelledby="sec-compat">
            <SecHead id="sec-compat" title="호환 부품" desc="상세페이지에 관련 제품으로 함께 노출됩니다" />
            <Compatible draft={draft} products={products} onChange={(compatible) => patch({ compatible })} />
          </section>
          <Divider />

          <section ref={setRef('files')} className="bo-edit__sec" aria-labelledby="sec-files">
            <SecHead id="sec-files" title="자료 다운로드" desc="상세페이지 첨부파일을 올릴 수 있습니다" />
            <Files draft={draft} patch={patch} />
          </section>
        </div>
        <span className="bo-edit__vr" aria-hidden />

        {/* 오른쪽: 사이트 미리보기 · 조회 통계 */}
        <aside className="bo-edit__side" aria-label="사이트 미리보기와 조회 통계">
          <SitePreview product={draft} categories={categories} products={products} />
          <Divider />
          <div className="bo-stats">
            <h2 className="t-h2">조회 통계</h2>
            <dl>
              <div>
                <dt className="t-large-regular">조회</dt>
                <dd className="t-large">{draft.views.toLocaleString()}회</dd>
              </div>
              <div>
                <dt className="t-large-regular">Q&amp;A</dt>
                <dd className="t-large">{draft.qna}건</dd>
              </div>
              <div>
                <dt className="t-large-regular">마지막 수정</dt>
                <dd className="t-large">{saved.updatedAt.replace(/-/g, '. ')}</dd>
              </div>
            </dl>
            <button type="button" className="bo-stats__history t-label" onClick={() => setDialog('history')}>
              변경 이력 보기
              <BoIcon name="chevron-right" size={16} />
            </button>
          </div>
        </aside>
      </div>

      {dialog === 'history' && (
        <Modal
          title="변경 이력"
          onClose={() => setDialog(null)}
          footer={
            <Button variant="primary" size="lg" onClick={() => setDialog(null)}>
              닫기
            </Button>
          }
        >
          <ol className="bo-history">
            {saved.history.map((h, i) => (
              <li key={i}>
                <span className="t-body">{h.what}</span>
                <span className="t-supporting bo-muted">
                  {h.at.replace(/-/g, '. ')} · {h.who}
                </span>
              </li>
            ))}
          </ol>
        </Modal>
      )}
      {dialog === 'blocked' && (
        <Modal
          title={saved.status === 'public' ? '공개 중인 제품이에요' : '아직 공개할 수 없어요'}
          onClose={() => setDialog(null)}
          footer={
            <Button variant="primary" size="lg" onClick={() => setDialog(null)}>
              확인
            </Button>
          }
        >
          <p className="bo-new__lead">
            {saved.status === 'public' ? '공개 중인 제품은 필수 항목을 비운 채 저장할 수 없어요. 아래 항목을 채워 주세요.' : '공개 전 점검의 필수 항목을 모두 채워야 공개할 수 있어요.'}
          </p>
          <ul className="bo-checks">
            {checks
              .filter((c) => c.required && !c.done)
              .map((c) => (
                <li key={c.label} className="t-body">
                  <BoIcon name="circle-dashed" size={16} />
                  {c.label}
                </li>
              ))}
          </ul>
        </Modal>
      )}
      {dialog === 'preview' && (
        <Modal title="사이트 미리보기" width={440} className="bo-preview-modal" onClose={() => setDialog(null)}>
          <SitePreview product={draft} categories={categories} products={products} initialView="detail" bare />
        </Modal>
      )}
    </div>
  );
}

function SecHead({ id, title, desc, action }: { id: string; title: string; desc: string; action?: ReactNode }) {
  return (
    <div className="bo-sec-head">
      <div className="bo-sec-head__row">
        <h2 id={id} className="t-h2">
          {title}
        </h2>
        {action}
      </div>
      <p className="t-body bo-muted">{desc}</p>
    </div>
  );
}

/** Tokenizer · sm — 적용 술식. 토큰 × 로 빼고, 입력 후 Enter 또는 목록에서 골라 더합니다. */
function TechniqueInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const suggestions = techniqueOptions.filter((t) => !value.includes(t) && t.includes(text.trim()));
  const add = (t: string) => {
    const v = t.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setText('');
  };
  return (
    <div className="ds-field bo-tags-field" ref={ref}>
      <FieldLabel htmlFor="bo-technique">적용 술식</FieldLabel>
      <div className="bo-tags">
        {value.map((t) => (
          <Token
            key={t}
            tone="default"
            size="sm"
            endIcon={
              <button type="button" className="bo-token-x" aria-label={`${t} 빼기`} onClick={() => onChange(value.filter((x) => x !== t))}>
                <BoIcon name="x" size={12} />
              </button>
            }
          >
            {t}
          </Token>
        ))}
        <input
          id="bo-technique"
          className="t-body"
          placeholder="술식 추가"
          autoComplete="off"
          value={text}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add(text);
            } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
          }}
        />
      </div>
      {open && suggestions.length > 0 && (
        <DropdownMenu className="bo-menu bo-tags__menu" aria-label="술식 목록">
          {suggestions.map((t) => (
            <DropdownMenuItem key={t} onClick={() => add(t)}>
              {t}
            </DropdownMenuItem>
          ))}
        </DropdownMenu>
      )}
    </div>
  );
}

/** Thumbnail 120 — 사진을 잡고 끌어서 순서 변경(← → 키도), 마우스를 올리면 삭제 버튼 */
function PhotoGrid({ photos, onChange }: { photos: Product['photos']; onChange: (v: Product['photos']) => void }) {
  const { rowProps, handleProps } = useReorder(photos, onChange, 'x');
  if (!photos.length) return null;
  return (
    <ol className="bo-photos">
      {photos.map((p, i) => (
        <li key={p.id} className="bo-photo" data-axis="x" {...rowProps(p.id)}>
          <Thumbnail className="bo-photo__img" src={p.src} alt="" />
          <button type="button" className="bo-photo__drag" {...handleProps(p.id, `사진 ${i + 1}${i === 0 ? '(대표)' : ''}`)} />
          <button type="button" className="bo-photo__remove" aria-label={`사진 ${i + 1} 삭제`} onClick={() => onChange(photos.filter((x) => x.id !== p.id))}>
            <BoIcon name="x" size={16} />
          </button>
        </li>
      ))}
    </ol>
  );
}

/** 소개 문구 — 언어별 입력. 일본어가 아닌 언어는 일본어 원문을 칸 아래에 보여 줍니다. */
function IntroFields({ lang, draft, patchIntro }: { lang: Lang; draft: Product; patchIntro: (l: Lang, p: Partial<Intro>) => void }) {
  const it = draft.intro[lang];
  const ja = draft.intro.ja;
  const ref = (text: string) =>
    lang !== 'ja' && (
      <p className="bo-ref">
        <Badge tone="gray">日本語</Badge>
        <span className="t-supporting bo-ref__text">{text || '일본어 원문이 아직 없어요'}</span>
      </p>
    );
  const setPoint = (i: number, p: { title?: string; desc?: string }) => {
    const points = [...it.points];
    while (points.length <= i) points.push({ id: uid('pt'), title: '', desc: '' });
    points[i] = { ...points[i], ...p };
    patchIntro(lang, { points });
  };
  // 포인트 칸은 최소 3줄 (Figma) — 빈 줄은 사이트에 나오지 않습니다.
  const rows = Math.max(3, it.points.length);
  return (
    <>
      <div className="bo-edit__stack">
        <div className="ds-field bo-field-lg bo-oneline">
          <div className="bo-oneline__label">
            <FieldLabel htmlFor={`oneline-${lang}`}>한 줄 소개</FieldLabel>
            <p className="t-supporting bo-muted">목록카드 · 상세 상단</p>
          </div>
          <input
            id={`oneline-${lang}`}
            className="ds-field__control t-body"
            value={it.oneLine}
            placeholder={lang === 'ja' ? '例) ウシ海綿骨 / Bovine Cancellous Bone' : ja.oneLine || '내용을 입력해주세요'}
            onChange={(e) => patchIntro(lang, { oneLine: e.target.value })}
          />
        </div>
        {ref(ja.oneLine)}
      </div>
      <div className="bo-edit__stack">
        <TextAreaField label="핵심 특징" value={it.features} placeholder="내용을 입력해주세요" onValueChange={(v) => patchIntro(lang, { features: v })} />
        {ref(ja.features)}
      </div>
      <div className="bo-points">
        <p className="t-label">특징 포인트</p>
        <ol className="bo-points__list">
          {Array.from({ length: rows }, (_, i) => {
            const pt = it.points[i];
            return (
              <li key={pt?.id ?? `empty-${i}`} className="bo-points__row">
                <span className="bo-points__head">
                  <span className="t-body bo-muted bo-points__no">{i + 1}</span>
                  <input
                    className="ds-field__control bo-points__title t-body"
                    aria-label={`포인트 ${i + 1} 제목`}
                    placeholder={lang === 'ja' ? '제목' : ja.points[i]?.title || '제목'}
                    value={pt?.title ?? ''}
                    onChange={(e) => setPoint(i, { title: e.target.value })}
                  />
                </span>
                <input
                  className="ds-field__control bo-points__desc t-body"
                  aria-label={`포인트 ${i + 1} 설명`}
                  placeholder={lang === 'ja' ? '설명' : ja.points[i]?.desc || '설명'}
                  value={pt?.desc ?? ''}
                  onChange={(e) => setPoint(i, { desc: e.target.value })}
                />
              </li>
            );
          })}
        </ol>
        <span>
          <Button
            variant="ghost"
            size="md"
            icon={<BoIcon name="plus" size={16} />}
            onClick={() => {
              const points = [...it.points];
              while (points.length < rows) points.push({ id: uid('pt'), title: '', desc: '' });
              patchIntro(lang, { points: [...points, { id: uid('pt'), title: '', desc: '' }] });
            }}
          >
            포인트 추가
          </Button>
        </span>
      </div>
      {it.detailImage ? (
        <div className="bo-detail-img">
          <FieldLabel>상세 설명 이미지 · {langLabel[lang]}</FieldLabel>
          <img src={it.detailImage} alt={`${langLabel[lang]} 상세 설명 이미지`} />
          <span>
            <Button variant="secondary" size="sm" onClick={() => patchIntro(lang, { detailImage: null })}>
              이미지 빼기
            </Button>
          </span>
        </div>
      ) : (
        <DropZone
          accept="image/*"
          multiple={false}
          label={
            <>
              상세 설명 이미지 <span className="bo-optional t-supporting">∙ 선택</span>
            </>
          }
          description="세로로 긴 이미지 · 언어별로 다르게 올릴 수 있습니다"
          onFiles={(f) => {
            if (!f[0].type.startsWith('image/')) return toast('이미지 파일만 올릴 수 있어요');
            patchIntro(lang, { detailImage: URL.createObjectURL(f[0]) });
            toast(`${langLabel[lang]} 상세 설명 이미지를 올렸어요`);
          }}
        />
      )}
    </>
  );
}

/** 규격 — 규격 항목(열) · 줄 추가 · 끌어서 순서 · 엑셀에서 복사한 표 붙여 넣기 */
function SpecTable({ draft, patch }: { draft: Product; patch: (p: Partial<Product>) => void }) {
  const rows = draft.specRows;
  const axes = draft.specAxes;
  const { rowProps, handleProps } = useReorder(rows, (specRows) => patch({ specRows }));
  const [newAxis, setNewAxis] = useState<string | null>(null);
  const cols = { gridTemplateColumns: `16px repeat(${axes.length + 1}, minmax(0, 1fr)) 16px` };
  const blankRow = () => ({ id: uid('row'), code: '', values: axes.map(() => '') });
  const setCell = (rid: string, col: number, v: string) =>
    patch({ specRows: rows.map((r) => (r.id === rid ? (col < 0 ? { ...r, code: v } : { ...r, values: r.values.map((x, i) => (i === col ? v : x)) }) : r)) });

  // 엑셀 붙여 넣기: 탭 · 줄바꿈이 있으면 그 칸부터 표로 채웁니다(모자라는 줄은 새로 만듭니다). col -1 = 품번
  const onPaste = (e: ClipboardEvent<HTMLInputElement>, rowIdx: number, col: number) => {
    const text = e.clipboardData.getData('text');
    if (!/[\t\n]/.test(text.trim())) return;
    e.preventDefault();
    const grid = text.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map((l) => l.split('\t'));
    const next = rows.map((r) => ({ ...r, values: [...r.values] }));
    grid.forEach((cells, i) => {
      const ri = rowIdx + i;
      if (!next[ri]) next[ri] = blankRow();
      cells.forEach((v, j) => {
        const c = col + j;
        if (c === -1) next[ri].code = v.trim();
        else if (c >= 0 && c < axes.length) next[ri].values[c] = v.trim();
      });
    });
    patch({ specRows: next });
    toast(`${grid.length}줄을 붙여 넣었어요`);
  };

  return (
    <>
      <SecHead
        id="sec-spec"
        title="규격"
        desc="상세페이지의 규격 선택을 만들 수 있습니다"
        action={
          <Button variant="secondary" size="md" icon={<BoIcon name="plus" size={16} />} onClick={() => patch({ specRows: [...rows, blankRow()] })}>
            줄 추가
          </Button>
        }
      />
      <div className="bo-axes">
        <span className="t-label">규격 항목</span>
        <span className="bo-axes__list">
          {axes.map((a, i) => (
            <Token
              key={`${a}-${i}`}
              tone="default"
              size="md"
              endIcon={
                axes.length > 1 && (
                  <button
                    type="button"
                    className="bo-token-x"
                    aria-label={`${a} 항목 빼기`}
                    onClick={() => patch({ specAxes: axes.filter((_, j) => j !== i), specRows: rows.map((r) => ({ ...r, values: r.values.filter((_, j) => j !== i) })) })}
                  >
                    <BoIcon name="x" size={12} />
                  </button>
                )
              }
            >
              {a}
            </Token>
          ))}
          {newAxis === null ? (
            axes.length < 3 && (
              <Button variant="ghost" size="sm" icon={<BoIcon name="plus" size={16} />} onClick={() => setNewAxis('')}>
                항목 추가
              </Button>
            )
          ) : (
            <input
              className="bo-axes__input ds-field__control t-supporting"
              autoFocus
              aria-label="새 규격 항목 이름"
              placeholder="예) 길이"
              value={newAxis}
              onChange={(e) => setNewAxis(e.target.value)}
              onBlur={() => {
                const v = newAxis.trim();
                if (v && !axes.includes(v)) patch({ specAxes: [...axes, v], specRows: rows.map((r) => ({ ...r, values: [...r.values, ''] })) });
                setNewAxis(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
                if (e.key === 'Escape') setNewAxis(null);
              }}
            />
          )}
        </span>
      </div>
      <div className="bo-spec" role="table" aria-label="규격표">
        <div className="bo-spec__head" role="row" style={cols}>
          <span />
          <span className="t-label" role="columnheader">
            품번
          </span>
          {axes.map((a, i) => (
            <span key={`${a}-${i}`} className="t-label" role="columnheader">
              {a}
            </span>
          ))}
          <span />
        </div>
        {rows.map((r, ri) => (
          <div key={r.id} className="bo-spec__row" role="row" style={cols} {...rowProps(r.id)}>
            <Grip {...handleProps(r.id, `${ri + 1}번째 줄`)} />
            <input className="ds-field__control t-body" aria-label={`${ri + 1}번째 줄 품번`} placeholder="품번" value={r.code} onChange={(e) => setCell(r.id, -1, e.target.value)} onPaste={(e) => onPaste(e, ri, -1)} />
            {axes.map((a, ci) => (
              <input
                key={`${a}-${ci}`}
                className="ds-field__control t-body"
                aria-label={`${ri + 1}번째 줄 ${a}`}
                placeholder={a}
                value={r.values[ci] ?? ''}
                onChange={(e) => setCell(r.id, ci, e.target.value)}
                onPaste={(e) => onPaste(e, ri, ci)}
              />
            ))}
            <button type="button" className="bo-icon-btn" aria-label={`${ri + 1}번째 줄 삭제`} onClick={() => patch({ specRows: rows.filter((x) => x.id !== r.id) })}>
              <BoIcon name="trash-2" size={16} />
            </button>
          </div>
        ))}
        {!rows.length && (
          <p className="bo-spec__empty t-body bo-muted">아직 규격이 없어요. 줄 추가를 누르거나, 엑셀에서 복사한 표를 첫 줄 품번 칸에 붙여 넣으세요.</p>
        )}
      </div>
    </>
  );
}

/** 호환 부품 — 제품명 · 품번으로 찾아 추가, 끌어서 순서 */
function Compatible({ draft, products, onChange }: { draft: Product; products: Product[]; onChange: (v: string[]) => void }) {
  const categories = useStore((s) => s.categories);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const items = draft.compatible.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const { rowProps, handleProps } = useReorder(items, (next) => onChange(next.map((p) => p.id)));
  const needle = q.trim().toLowerCase();
  const found = products.filter((p) => p.id !== draft.id && !draft.compatible.includes(p.id) && (!needle || p.name.toLowerCase().includes(needle) || p.code.toLowerCase().includes(needle)));
  return (
    <div className="bo-compat">
      <div className="bo-pop-anchor" ref={ref} onFocus={() => setOpen(true)}>
        <SearchInput label="호환 부품 찾기" placeholder="제품명 · 품번으로 검색" value={q} onChange={(v) => (setQ(v), setOpen(true))} />
        {open && (
          <DropdownMenu className="bo-menu bo-compat__menu" aria-label="찾은 제품">
            {found.slice(0, 6).map((p) => (
              <DropdownMenuItem
                key={p.id}
                onClick={() => {
                  onChange([...draft.compatible, p.id]);
                  setQ('');
                  setOpen(false);
                  toast(`${p.name}을(를) 더했어요`);
                }}
              >
                <span className="bo-compat__opt">
                  {p.name}
                  <span className="t-supporting bo-muted">
                    {p.code} · {categoryPath(categories, p.categoryId)}
                  </span>
                </span>
              </DropdownMenuItem>
            ))}
            {!found.length && <p className="bo-menu__title t-supporting bo-muted">찾는 제품이 없어요</p>}
          </DropdownMenu>
        )}
      </div>
      {items.map((p) => (
        <div key={p.id} className="bo-order-row bo-compat__row" {...rowProps(p.id)}>
          <span className="bo-order-row__main">
            <Grip {...handleProps(p.id, p.name)} />
            <Thumbnail className="bo-thumb-40" src={p.photos[0]?.src} variant={p.photos[0] ? 'image' : 'placeholder'} bordered iconSize={16} alt="" />
            <span className="bo-compat__text">
              <span className="t-body">{p.name}</span>
              <span className="t-supporting bo-compat__cat">{categoryPath(categories, p.categoryId)}</span>
            </span>
          </span>
          <button type="button" className="bo-icon-btn" aria-label={`${p.name} 빼기`} onClick={() => onChange(draft.compatible.filter((x) => x !== p.id))}>
            <BoIcon name="x" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

/** 자료 다운로드 — PDF 올리기 · 이름 고치기 · 순서 · 삭제 */
function Files({ draft, patch }: { draft: Product; patch: (p: Partial<Product>) => void }) {
  const { rowProps, handleProps } = useReorder(draft.files, (files) => patch({ files }));
  return (
    <>
      <DropZone
        accept="application/pdf"
        compact
        onFiles={(fs) => {
          const pdfs = fs.filter((f) => /\.pdf$/i.test(f.name));
          if (!pdfs.length) return toast('PDF 파일만 올릴 수 있어요');
          patch({ files: [...draft.files, ...pdfs.map((f) => ({ id: uid('file'), title: f.name.replace(/\.pdf$/i, ''), fileName: f.name }))] });
          toast(`파일 ${pdfs.length}개를 올렸어요`);
        }}
      />
      {draft.files.length > 0 && (
        <ol className="bo-files">
          {draft.files.map((f, i) => (
            <li key={f.id} className="bo-files__row" {...rowProps(f.id)}>
              <span className="bo-files__main">
                <Grip {...handleProps(f.id, f.title || `${i + 1}번째 자료`)} />
                <BoIcon name="file-text" size={16} />
                <TextField
                  className="bo-field-lg bo-files__title"
                  aria-label={`${i + 1}번째 자료 이름`}
                  value={f.title}
                  onValueChange={(v) => patch({ files: draft.files.map((x) => (x.id === f.id ? { ...x, title: v } : x)) })}
                />
                <span className="t-body bo-muted bo-files__name">{f.fileName}</span>
              </span>
              <button type="button" className="bo-icon-btn" aria-label={`${f.title || `${i + 1}번째 자료`} 삭제`} onClick={() => patch({ files: draft.files.filter((x) => x.id !== f.id) })}>
                <BoIcon name="trash-2" size={16} />
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
