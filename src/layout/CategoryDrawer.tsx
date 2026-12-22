import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { categories, featuredPromotion, type Depth2, type Depth3 } from '../data/categories';
import { Button } from '../components/ui/Button';
import { MEDIA, useMediaQuery } from '../hooks/useMediaQuery';
import './CategoryDrawer.css';
import { categoryHref } from '../router';

/** 호버로 패널을 띄울 수 없거나 패널이 들어갈 폭이 없는 환경: 태블릿 이하 · 터치 기기 */
const COMPACT_QUERY = `${MEDIA.tablet}, ${MEDIA.touch}`;

type Props = { open: boolean; onClose: () => void };

/**
 * 카테고리 LNB — Figma "[브라이트몰] Main" 페이지 정리 내용 · 프로토타입(1220:4306) 기준
 *  - 카테고리 클릭 → Drawer 열림 (닫힘 상태 x = −320, ease-out 0.3s)
 *  - 1Depth 클릭 → 해당 1Depth 펼침/접힘 토글 (여러 개 동시 펼침 가능)
 *  - 1Depth 마우스 진입 → 열린 패널 모두 닫힘
 *  - 2Depth 마우스 진입 → 해당 2Depth 패널만 열림
 *  - 패널 영역에서 마우스 이탈 → 패널 닫힘
 *  - 딤 · 헤더 닫기 버튼 클릭 / Esc → 전체 닫힘
 * 태블릿 이하 · 터치 기기: 2Depth를 누르면 3·4Depth가 Drawer 안에서 아래로 펼쳐집니다(한 번에 하나).
 */
export function CategoryDrawer({ open, onClose }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [hovered, setHovered] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const compact = useMediaQuery(COMPACT_QUERY);

  // 닫히면 패널 정리
  useEffect(() => {
    if (!open) setHovered(null);
  }, [open]);

  // Esc 닫기 · 스크롤 잠금 · 포커스 이동
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus({ preventScroll: true }); // 닫히면 카테고리 버튼으로 포커스 복귀
    };
  }, [open, onClose]);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className={`lnb ${open ? 'is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <button type="button" className="lnb__dim" aria-label="카테고리 닫기" tabIndex={-1} onClick={onClose} />

      <aside id="category-drawer" className="lnb__drawer" role="dialog" aria-modal="true" aria-label="카테고리">
        <div className="lnb__header">
          <div className="lnb__profile">
            <span className="lnb__avatar" aria-hidden>
              김브
            </span>
            <span className="lnb__who">
              <strong className="lnb__name">김브라이트</strong>
              <span className="lnb__clinic t-supporting">청담이튼튼치과</span>
            </span>
          </div>
          <Button
            ref={closeRef}
            iconOnly
            aria-label="카테고리 닫기"
            className="lnb__close"
            icon={<img src="assets/lnb/close.svg" alt="" width={16} height={16} />}
            onClick={onClose}
          />
        </div>

        <nav className="lnb__children" aria-label="상품 카테고리" onScroll={() => !compact && setHovered(null)}>
          <div className="side-nav-section">
            <p className="side-nav-section__title t-label">Category</p>
            <p className="side-nav-section__subtitle t-supporting">찾는 상품이 있으신가요?</p>
          </div>

          <ul className="lnb__list">
            {categories.map((d1) => {
              const isOpen = expanded.has(d1.id);
              return (
                <li key={d1.id}>
                  <button
                    type="button"
                    className="side-nav-item"
                    aria-expanded={isOpen}
                    aria-controls={`lnb-${d1.id}`}
                    onClick={() => toggle(d1.id)}
                    onMouseEnter={() => !compact && setHovered(null)}
                  >
                    <img src={isOpen ? 'assets/lnb/chevron-up.svg' : 'assets/lnb/chevron-down.svg'} alt="" width={20} height={20} />
                    <span className="side-nav-item__label t-label">{d1.label}</span>
                  </button>

                  {isOpen && (
                    <ul id={`lnb-${d1.id}`}>
                      {d1.children.map((d2) =>
                        compact ? (
                          <Depth2Accordion
                            key={d2.id}
                            item={d2}
                            open={hovered === d2.id}
                            onToggle={() => setHovered((h) => (h === d2.id ? null : d2.id))}
                          />
                        ) : (
                          <Depth2Item
                            key={d2.id}
                            item={d2}
                            active={hovered === d2.id}
                            onEnter={() => setHovered(d2.id)}
                            onLeave={() => setHovered((h) => (h === d2.id ? null : h))}
                          />
                        ),
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </div>
  );
}

function Depth2Item({ item, active, onEnter, onLeave }: { item: Depth2; active: boolean; onEnter: () => void; onLeave: () => void }) {
  const rowRef = useRef<HTMLAnchorElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);

  // 패널 상단을 호버한 2Depth 행에 맞추고, 화면 아래로 넘치면 위로 보정
  useLayoutEffect(() => {
    if (!active || !rowRef.current || !panelRef.current) return;
    const rowTop = rowRef.current.getBoundingClientRect().top;
    const h = panelRef.current.offsetHeight;
    const max = window.innerHeight - h - 8;
    setTop(Math.max(8, Math.min(rowTop, max)));
  }, [active]);

  return (
    <li className="lnb__d2" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <a
        ref={rowRef}
        href={categoryHref(item.id)}
        className={`side-nav-item side-nav-item--d2 ${active ? 'is-active' : ''}`}
        aria-haspopup="true"
        aria-expanded={active}
        onFocus={onEnter}
      >
        <span className="side-nav-item__indent" aria-hidden />
        <span className="side-nav-item__label t-body">{item.label}</span>
        <img className="side-nav-item__expand" src="assets/lnb/chevron-right.svg" alt="" width={20} height={20} />
      </a>
      {active && <Depth3Panel ref={panelRef} item={item} top={top} />}
    </li>
  );
}

/** 태블릿 이하 · 터치: 2Depth를 누르면 아래로 3·4Depth 목록을 펼칩니다. */
function Depth2Accordion({ item, open, onToggle }: { item: Depth2; open: boolean; onToggle: () => void }) {
  const panelId = `lnb-panel-${item.id}`;
  return (
    <li className="lnb__d2">
      <button
        type="button"
        className={`side-nav-item side-nav-item--d2 ${open ? 'is-active' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="side-nav-item__indent" aria-hidden />
        <span className="side-nav-item__label t-body">{item.label}</span>
        <img
          className="side-nav-item__expand"
          src={open ? 'assets/lnb/chevron-up.svg' : 'assets/lnb/chevron-down.svg'}
          alt=""
          width={20}
          height={20}
        />
      </button>
      {open && <Depth3Columns item={item} id={panelId} inline />}
    </li>
  );
}

function Depth3Panel({ item, top, ref }: { item: Depth2; top: number; ref: React.Ref<HTMLDivElement> }) {
  return (
    <div className="lnb-panel-area" style={{ top }} ref={ref}>
      <div className="lnb-panel">
        <Depth3Columns item={item} />

        <a href="#" className="lnb-featured">
          <span className="lnb-featured__image">
            <img src="assets/lnb/image.svg" alt="" width={20} height={20} />
          </span>
          <span className="lnb-featured__body">
            <span className="t-h4 lnb-featured__eyebrow">{featuredPromotion.eyebrow}</span>
            <span className="t-supporting lnb-featured__title">{featuredPromotion.title}</span>
            <span className="t-supporting lnb-featured__cta">{featuredPromotion.cta}</span>
          </span>
        </a>
      </div>
    </div>
  );
}

function Depth3Columns({ item, id, inline = false }: { item: Depth2; id?: string; inline?: boolean }) {
  // 3Depth 가 없으면 2Depth 이름을 제목으로 4Depth 를 바로 나열 (SuperLine Ⅱ)
  // 그 외: 4Depth 가 있는 3Depth 를 먼저, 단일 3Depth 는 마지막 열에 세로 나열
  const children = item.children ?? [];
  const grouped: Depth3[] = item.items
    ? [{ id: item.id, label: item.panelTitle ?? item.label, children: item.items }]
    : children.filter((d3) => d3.children && d3.children.length > 0);
  const singles = children.filter((d3) => !d3.children || d3.children.length === 0);

  return (
    <div id={id} className={`lnb-panel__columns${inline ? ' lnb-panel__columns--inline' : ''}`}>
      {grouped.map((d3) => (
        <div key={d3.id} className="lnb-panel__col">
          <a href={categoryHref(d3.id)} className="side-nav-item-selected t-label">
            {d3.label}
          </a>
          <ul>
            {d3.children!.map((d4) => (
              <li key={d4.id}>
                <a href={d4.href ?? categoryHref(d4.id)} className="side-nav-item side-nav-item--d4 t-body">
                  <span className="side-nav-item__label">{d4.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {singles.length > 0 && (
        <ul className="lnb-panel__col lnb-panel__col--singles">
          {singles.map((d3) => (
            <li key={d3.id}>
              <a href={categoryHref(d3.id)} className="side-nav-item-selected t-label">
                {d3.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
