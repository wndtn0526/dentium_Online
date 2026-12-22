import { useMemo, useState } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { Thumbnail } from '../../../src/components/ui/Thumbnail';
import { Token } from '../../../src/components/ui/Token';
import { LANGS, langLabel, type Category, type Lang, type Product } from '../data';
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
          {product.specRows.length > 0 && <SpecMatrix product={product} />}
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
                    <span className="t-supporting">{f.title || f.fileName}</span>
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
    <article className="bo-pv__card" aria-label="목록 카드 미리보기">
      <Thumbnail className="bo-pv__main" src={product.photos[0]?.src} variant={product.photos[0] ? 'image' : 'placeholder'} alt="" />
      <p className="t-body bo-pv__muted">{category}</p>
      <p className="t-large bo-pv__title">{product.name || '제품명'}</p>
      <p className="t-body bo-pv__muted">{oneLine || '한 줄 소개'}</p>
      <p className="t-supporting bo-pv__muted">品番 {product.code || product.specRows[0]?.code || '-'}</p>
      <Button variant="secondary" size="md" className="bo-pv__add" icon={<BoIcon name="plus" size={16} />} onClick={demo}>
        문의 리스트에 담기
      </Button>
    </article>
  );
}

/** 상세 상단 — 사진 · 추가 사진 5 · 카테고리 · 제품명 · 소개 · 술식 · 가격 안내 · 규격 선택 · 수량 · 버튼 */
function DetailCard({ product, category, oneLine, features }: { product: Product; category: string; oneLine: string; features: string }) {
  const [photo, setPhoto] = useState(0);
  const [qty, setQty] = useState(1);
  const axes = product.specAxes;
  const options = useMemo(() => axes.map((_, i) => [...new Set(product.specRows.map((r) => r.values[i]?.trim()).filter(Boolean))] as string[]), [axes, product.specRows]);
  const [picked, setPicked] = useState<string[]>([]);
  const sel = axes.map((_, i) => (picked[i] && options[i].includes(picked[i]) ? picked[i] : options[i][0] ?? ''));
  const row = product.specRows.find((r) => axes.every((_, i) => (r.values[i]?.trim() ?? '') === sel[i]));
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
      {product.techniques.length > 0 && (
        <span className="bo-pv__tags">
          {product.techniques.map((t) => (
            <Token key={t} tone="default" size="sm">
              {t}
            </Token>
          ))}
        </span>
      )}
      <p className="bo-pv__price t-body">가격은 문의하시면 메일로 안내드립니다</p>
      {product.specRows.length > 0 &&
        axes.map((a, i) => (
          <div key={`${a}-${i}`} className="bo-pv__opt">
            <p className="t-supporting">{a}</p>
            <span className="bo-pv__opt-list">
              {options[i].map((o) => (
                <Button
                  key={o}
                  variant={o === sel[i] ? 'primary' : 'secondary'}
                  size="sm"
                  aria-pressed={o === sel[i]}
                  onClick={() => {
                    const next = [...sel];
                    next[i] = o;
                    setPicked(next);
                  }}
                >
                  {o}
                </Button>
              ))}
            </span>
          </div>
        ))}
      {product.specRows.length > 0 && (
        <>
          <p className="t-supporting bo-muted">선택한 규격</p>
          <div className="bo-pv__picked">
            <span className="bo-pv__picked-text">
              <span className="bo-pv__combo t-supporting">
                {sel.filter(Boolean).map((v, i) => (
                  <span key={i} className="bo-pv__combo-part">
                    {i > 0 && <BoIcon name="x" size={16} />}
                    {v}
                  </span>
                ))}
              </span>
              <span className="t-supporting bo-pv__sub">品番 {row?.code || '없는 조합'}</span>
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

/** 규격표 — 첫 항목이 줄, 나머지 항목(여러 개면 · 로 묶음)이 칸, 칸 안은 品番 */
function SpecMatrix({ product }: { product: Product }) {
  const axes = product.specAxes;
  const rowKey = (r: Product['specRows'][number]) => r.values[0]?.trim() || '-';
  const colKey = (r: Product['specRows'][number]) => (axes.length > 1 ? r.values.slice(1).map((v) => v.trim()).filter(Boolean).join(' · ') || '-' : '品番');
  const rows = [...new Set(product.specRows.map(rowKey))];
  const cols = [...new Set(product.specRows.map(colKey))];
  const cell = (rk: string, ck: string) =>
    product.specRows
      .filter((r) => rowKey(r) === rk && colKey(r) === ck)
      .map((r) => r.code)
      .filter(Boolean)
      .join(', ');
  return (
    <section className="bo-pv__sec" aria-label="규격표">
      <h3 className="t-h2">규격표</h3>
      <div className="bo-pv__table-wrap">
        <table className="bo-pv__table">
          <thead>
            <tr>
              <th className="t-supporting" scope="col">
                {axes.length > 1 ? `${axes[0]} \\ ${axes.slice(1).join(' · ')}` : axes[0]}
              </th>
              {cols.map((c) => (
                <th key={c} className="t-supporting" scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r}>
                <th className="t-supporting" scope="row">
                  {r}
                </th>
                {cols.map((c) => (
                  <td key={c} className="t-supporting">
                    {cell(r, c) || '-'}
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
