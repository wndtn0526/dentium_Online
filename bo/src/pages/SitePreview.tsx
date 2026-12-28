import { useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { axisName, fileKinds, LANGS, langLabel, specLeaves, type Category, type Lang, type Product, type SpecNode, type SpecSheet } from '../data';
import { toast } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { SegmentedControl, useDismiss } from '../ui/controls';
import './SitePreview.css';

type View = 'card' | 'detail';

/**
 * 사이트 미리보기 — 목록 카드(3441:32678) · 상세(3414:17912)
 *  편집 중인 값(저장 전)을 그대로 그립니다. 고른 언어에 문구가 없으면 일본어(대표 언어)로 보여 줍니다.
 *  사이트 화면 안의 글자(구분 · 규격 · 문의 버튼 등)는 Figma 시안 문구 그대로입니다.
 */
export function SitePreview({
  product,
  categories,
  products,
  initialView = 'card',
  bare = false,
}: {
  product: Product;
  categories: Category[];
  products: Product[];
  initialView?: View;
  /** 모달 안에서 — 제목 없이 */
  bare?: boolean;
}) {
  const [view, setView] = useState<View>(initialView);
  const [lang, setLang] = useState<Lang>('ja');
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useDismiss(langOpen, () => setLangOpen(false));

  const pick = <K extends 'oneLine' | 'features'>(k: K) => product.intro[lang][k].trim() || product.intro.ja[k].trim();
  const points = (product.intro[lang].points.some((p) => p.title.trim() || p.desc.trim()) ? product.intro[lang].points : product.intro.ja.points).filter(
    (p) => p.title.trim() || p.desc.trim(),
  );
  const detailImage = product.intro[lang].detailImage ?? product.intro.ja.detailImage;

  const cat = categories.find((c) => c.id === product.categoryId);
  const parent = cat?.parentId ? categories.find((c) => c.id === cat.parentId) : null;
  const topName = (parent ?? cat)?.name[lang] ?? '';
  const pathName = [parent?.name[lang], cat?.name[lang]].filter(Boolean).join(' · ');
  const compat = product.compatible.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);

  return (
    <div className="bo-pv">
      <div className="bo-pv__top">
        <div className="bo-pv__head">
          {!bare && <h2 className="t-h2">사이트 미리보기</h2>}
          <div className="bo-pv__ctrl">
            <SegmentedControl
              label="미리볼 화면"
              options={[
                { value: 'card', label: '목록 카드' },
                { value: 'detail', label: '상세' },
              ]}
              value={view}
              onChange={setView}
            />
            <div className="bo-pop-anchor" ref={langRef}>
              <Button variant="secondary" size="md" selected={langOpen} aria-expanded={langOpen} aria-haspopup="menu" aria-label={`미리볼 언어: ${langLabel[lang]}`} onClick={() => setLangOpen((o) => !o)}>
                {langLabel[lang]}
                <BoIcon name="chevron-down" size={16} />
              </Button>
              {langOpen && (
                <DropdownMenu className="bo-menu bo-menu--end bo-pv__langs" role="menu" aria-label="미리볼 언어">
                  {LANGS.map((l) => (
                    <DropdownMenuItem
                      key={l}
                      role="menuitemradio"
                      aria-checked={l === lang}
                      highlighted={l === lang}
                      onClick={() => {
                        setLang(l);
                        setLangOpen(false);
                      }}
                    >
                      {langLabel[l]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
        {view === 'card' ? (
          <ListCard product={product} category={topName} oneLine={pick('oneLine')} />
        ) : (
          <DetailCard product={product} category={pathName} oneLine={pick('oneLine')} features={pick('features')} />
        )}
      </div>

      {view === 'detail' && (
        <>
          <section className="bo-pv__sec bo-pv__sec--info" aria-label="제품 정보">
            <h3 className="t-h2">제품 정보</h3>
            {detailImage ? (
              <img className="bo-pv__detail-img" src={detailImage} alt="상세 설명 이미지" />
            ) : (
              <div className="bo-pv__ph bo-pv__ph--detail">상세 설명 이미지</div>
            )}
            {points.map((p) => (
              <div key={p.id} className="bo-pv__box bo-pv__point">
                <p className="t-body">{p.title}</p>
                <p className="t-supporting">{p.desc}</p>
              </div>
            ))}
          </section>
          {product.specSheet.cols.length > 0 && product.specSheet.rows.length > 0 && <SheetTable sheet={product.specSheet} />}
          {compat.length > 0 && (
            <section className="bo-pv__sec" aria-label="호환 부품">
              <h3 className="t-h2">호환 부품</h3>
              <div className="bo-pv__compat">
                {compat.map((p) => {
                  const c = categories.find((x) => x.id === p.categoryId);
                  return (
                    <div key={p.id} className="bo-pv__box bo-pv__compat-card">
                      <div className="bo-pv__ph bo-pv__ph--square">{p.photos[0] ? <img src={p.photos[0].src} alt="" /> : '제품 사진'}</div>
                      <div className="bo-pv__compat-body">
                        <p className="t-supporting bo-pv__muted">{c?.name[lang]}</p>
                        <p className="t-supporting">{p.name}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {product.files.length > 0 && (
            <section className="bo-pv__sec" aria-label="자료 다운로드">
              <h3 className="t-h2">자료 다운로드</h3>
              <div className="bo-pv__files">
                {product.files.map((f) => (
                  <div key={f.id} className="bo-pv__box bo-pv__file">
                    <span className="bo-pv__file-name t-supporting">
                      <BoIcon name="file-text" size={16} />
                      {fileKinds.find((k) => k.value === f.kind)?.label ?? f.title}
                    </span>
                    <span className="t-supporting bo-pv__sub">PDF</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

const demo = () => toast('미리보기라 담기 · 문의는 되지 않아요');

/** 목록 카드 — Card(Padding default) · 사진 320 · 카테고리 · 제품명 · 한 줄 소개 · 品番 · 문의 리스트에 담기 */
function ListCard({ product, category, oneLine }: { product: Product; category: string; oneLine: string }) {
  return (
    <article className="bo-pv__card bo-pv__card--list" aria-label="목록 카드 미리보기">
      <Thumbnail className="bo-pv__main" src={product.photos[0]?.src} variant={product.photos[0] ? 'image' : 'placeholder'} alt="" />
      <p className="t-body bo-pv__muted">{category}</p>
      <p className="t-large bo-pv__title">{product.name || '제품명'}</p>
      <p className="t-body bo-pv__muted">{oneLine || '한 줄 소개'}</p>
      <p className="t-supporting bo-pv__muted">品番 {product.code || specLeaves(product.specTree, product.specAxes.length)[0]?.code || '-'}</p>
      <Button variant="secondary" size="md" className="bo-pv__add" icon={<BoIcon name="plus" size={16} />} onClick={demo}>
        문의 리스트에 담기
      </Button>
    </article>
  );
}

/** 상세 상단 — 사진 · 추가 사진 5 · 카테고리 · 제품명 · 소개 · 가격 안내 · 규격 선택 · 수량 · 버튼 */
function DetailCard({ product, category, oneLine, features }: { product: Product; category: string; oneLine: string; features: string }) {
  const [photo, setPhoto] = useState(0);
  const [qty, setQty] = useState(1);
  const axes = product.specAxes;
  const [picked, setPicked] = useState<string[]>([]);
  // 위 단계에서 고른 값의 하위만 보여 줍니다. 고른 값이 없어졌으면 첫 값
  const steps: { name: string; options: SpecNode[]; sel?: SpecNode }[] = [];
  for (let i = 0, nodes = product.specTree; i < axes.length && nodes.length; i++) {
    const sel = nodes.find((n) => n.name === picked[i]) ?? nodes[0];
    steps.push({ name: axisName(axes, i), options: nodes, sel });
    nodes = sel.children;
  }
  const leaf = steps.length === axes.length ? steps.at(-1)?.sel : undefined;
  const main = product.photos[Math.min(photo, product.photos.length - 1)];

  return (
    <article className="bo-pv__card" aria-label="상세 미리보기">
      <Thumbnail className="bo-pv__main" src={main?.src} variant={main ? 'image' : 'placeholder'} alt="" />
      {product.photos.length > 0 && (
        <div className="bo-pv__thumbs">
          {product.photos.slice(0, 5).map((p, i) => (
            <button key={p.id} type="button" className={`bo-pv__thumb ${i === photo ? 'is-selected' : ''}`} aria-label={`사진 ${i + 1}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}>
              <img src={p.src} alt="" />
            </button>
          ))}
        </div>
      )}
      <p className="t-body bo-pv__muted">{category}</p>
      <p className="t-large bo-pv__title">{product.name || '제품명'}</p>
      <p className="t-body bo-pv__muted">{oneLine || '한 줄 소개'}</p>
      {features ? (
        <p className="t-supporting bo-pv__sub bo-pv__features">{features}</p>
      ) : (
        <span className="bo-pv__skeleton" aria-label="핵심 특징 없음">
          <i style={{ width: 300 }} />
          <i style={{ width: 270 }} />
          <i style={{ width: 180 }} />
        </span>
      )}
      <p className="bo-pv__price t-body">가격은 문의하시면 메일로 안내드립니다</p>
      {steps.map((s, i) => (
        <div key={i} className="bo-pv__opt">
          <p className="t-supporting">{s.name}</p>
          <span className="bo-pv__opt-list">
            {s.options.map((o) => (
              <Button key={o.id} variant={o === s.sel ? 'primary' : 'secondary'} size="sm" aria-pressed={o === s.sel} onClick={() => setPicked([...steps.map((x) => x.sel?.name ?? '').slice(0, i), o.name, ...picked.slice(i + 1)])}>
                {o.name}
              </Button>
            ))}
          </span>
        </div>
      ))}
      {steps.length > 0 && (
        <>
          <p className="t-supporting bo-muted">선택한 규격</p>
          <div className="bo-pv__picked">
            <span className="bo-pv__picked-text">
              <span className="bo-pv__combo t-supporting">
                {steps.map((s, i) => (
                  <span key={i} className="bo-pv__combo-part">
                    {i > 0 && <BoIcon name="x" size={16} />}
                    {s.sel?.name}
                  </span>
                ))}
              </span>
              <span className="t-supporting bo-pv__sub">品番 {leaf?.code || '-'}</span>
            </span>
            <span className="bo-pv__qty">
              <button type="button" aria-label="수량 빼기" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <BoIcon name="minus" size={12} />
              </button>
              <span className="t-supporting" aria-live="polite">
                {qty}
              </span>
              <button type="button" aria-label="수량 더하기" onClick={() => setQty((q) => q + 1)}>
                <BoIcon name="plus" size={12} />
              </button>
            </span>
          </div>
        </>
      )}
      <div className="bo-pv__btns">
        <Button variant="secondary" size="lg" icon={<BoIcon name="plus" size={16} />} onClick={demo}>
          문의 리스트에 담기
        </Button>
        <Button variant="primary" size="lg" onClick={demo}>
          견적 바로 문의하기
        </Button>
      </div>
    </article>
  );
}

/**
 * 규격표 — Figma 3414:17912 Frame 133: 제목 · 16 · 표(Border/Default · r12)
 *  제품 편집 '규격 표' 탭의 표 그대로 — 칸은 같은 폭(76보다 좁아지면 가로 스크롤), 머리 TableHeaderCell(Core/Row Hover) · 줄 TableCell 36(마지막 줄 빼고 아래 선)
 */
function SheetTable({ sheet }: { sheet: SpecSheet }) {
  return (
    <section className="bo-pv__sec" aria-label="규격표">
      <h3 className="t-h2">규격표</h3>
      <div className="bo-pv__table-wrap">
        <table className="bo-pv__table" style={{ minWidth: (sheet.cols.length + 1) * 76 }}>
          <thead>
            <tr>
              <th className="t-label" scope="col">
                {sheet.head || '-'}
              </th>
              {sheet.cols.map((c) => (
                <th key={c.id} className="t-label" scope="col">
                  {c.name || '-'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((r) => (
              <tr key={r.id}>
                <td className="t-label">{r.name || '-'}</td>
                {(r.kind === 'merged' ? r.cells.slice(0, 1) : r.cells).map((c, i) => (
                  <td key={i} className="t-label" colSpan={r.kind === 'merged' ? sheet.cols.length : undefined}>
                    {r.kind === 'color' && <i className="bo-pv__dot" style={{ background: c.color ?? '#e5e5e5' }} aria-hidden />}
                    {r.kind === 'image' && c.image && <img className="bo-pv__cell-img" src={c.image} alt="" />}
                    {c.text.trim() || '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
