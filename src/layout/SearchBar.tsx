import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type FormEvent, type Ref } from 'react';
import { searchKeywords, searchPromotions } from '../data/header';
import { Divider } from '../components/ui/Divider';
import { useDismiss } from '../hooks/useDismiss';
import { navigate, searchHref, useSearchQuery } from '../router';
import './SearchBar.css';

/**
 * GNB 검색바 — Figma 상태 프레임
 *  - Default  : placeholder + [chevron-down | search]
 *  - Pressed  : 드롭다운 펼침(최근 검색어 · 프로모션 칩 · 자동저장 끄기 / 닫기) + chevron-up
 *  - Typing   : 입력 텍스트 + [clear | chevron-up | search] + 추천 검색어 목록(호버 시 Wash 배경)
 * compact(헤더 · 스크롤 중): 검색 아이콘만 두고, 드롭다운 토글은 없습니다(입력창을 누르면 같은 패널이 펼쳐짐).
 *   글자를 넣으면 지우기(원형 ×, 24)가 검색 아이콘 왼쪽에 나옵니다 (Figma 3081:14425 "입력 중").
 */
export type SearchBarHandle = {
  /** 검색어를 지우고 패널을 닫습니다 — 헤더 · 스크롤 중의 뒤로(‹) */
  reset: () => void;
};

type SearchBarProps = {
  /** 입력 요소 id — 한 화면에 검색바가 둘(GNB · 스크롤 중 헤더) 있을 때 구분합니다. */
  id?: string;
  /** 헤더 · 스크롤 중(56) 안의 검색바: 높이 41 · 검색 아이콘만 */
  compact?: boolean;
  /** 패널이 열리고 닫힐 때 — 모바일 스크롤 중 헤더가 검색창을 넓힐 때 씁니다. */
  onOpenChange?: (open: boolean) => void;
  ref?: Ref<SearchBarHandle>;
};

export function SearchBar({ id = 'gnb-search', compact = false, onOpenChange, ref }: SearchBarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  // 통합검색 결과 주소의 검색어를 입력창에 남겨 둡니다(다른 페이지로 옮기면 비움).
  const routeQ = useSearchQuery();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(routeQ ?? '');
  const [recent, setRecent] = useState<string[]>([]);
  const [autoSave, setAutoSave] = useState(true);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [syncedQ, setSyncedQ] = useState(routeQ);
  if (routeQ !== syncedQ) {
    setSyncedQ(routeQ);
    setQuery(routeQ ?? '');
  }

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);
  useDismiss(rootRef, open, close);

  useEffect(() => onOpenChange?.(open), [open, onOpenChange]);
  useImperativeHandle(
    ref,
    () => ({
      reset: () => {
        setQuery('');
        close();
        inputRef.current?.blur();
      },
    }),
    [close],
  );

  const typing = query.trim().length > 0;
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchKeywords.filter((k) => k.toLowerCase().includes(q)).slice(0, 5);
  }, [query]);

  const submit = (keyword: string) => {
    const k = keyword.trim();
    if (!k) return;
    if (autoSave) setRecent((prev) => [k, ...prev.filter((p) => p !== k)].slice(0, 5));
    setQuery(k);
    close();
    inputRef.current?.blur();
    navigate(searchHref(k));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(activeIndex >= 0 && suggestions[activeIndex] ? suggestions[activeIndex] : query);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!typing || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    }
  };

  const scrollChips = () => {
    const el = chipsRef.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + 240, behavior: 'smooth' });
  };

  const tools = typing ? 'typing' : open ? 'open' : 'default';

  return (
    <div className={`search ${compact ? 'search--compact' : ''}`} ref={rootRef}>
      <form className={`search__box ${open ? 'is-open' : ''}`} role="search" onSubmit={onSubmit}>
        <div className="search__row">
          <label className="sr-only" htmlFor={id}>
            상품 검색
          </label>
          <input
            id={id}
            ref={inputRef}
            className="search__input t-h3"
            type="text"
            autoComplete="off"
            placeholder="검색어를 입력해 주세요"
            value={query}
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            aria-activedescendant={activeIndex >= 0 ? `${id}-suggest-${activeIndex}` : undefined}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(-1);
              setOpen(true);
            }}
            onMouseDown={() => setOpen(true)}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
          />
          {compact ? (
            <div className="search__tools search__tools--compact">
              {typing && (
                <button
                  type="button"
                  className="search__tool search__tool--clear"
                  aria-label="검색어 지우기"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                >
                  <img src="assets/icons/circle-x.svg" alt="" width={24} height={24} />
                </button>
              )}
              <button type="submit" className="search__tool search__tool--submit" aria-label="검색">
                <img src="assets/icons/search-primary.svg" alt="" width={24} height={24} />
              </button>
            </div>
          ) : (
            <div className={`search__tools search__tools--${tools}`}>
              {typing && (
                <button
                  type="button"
                  className="search__tool search__tool--clear"
                  aria-label="검색어 지우기"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                />
              )}
              <button
                type="button"
                className="search__tool search__tool--toggle"
                aria-label={open ? '검색 패널 닫기' : '검색 패널 열기'}
                aria-expanded={open}
                onClick={() => (open ? close() : setOpen(true))}
              />
              <button type="submit" className="search__tool search__tool--submit" aria-label="검색" />
            </div>
          )}
        </div>

        {open && (
          <div className="search__panel" id={`${id}-panel`}>
            <Divider tone="emphasized" />

            {typing ? (
              <ul className="search__suggestions" role="listbox" aria-label="추천 검색어">
                {suggestions.length === 0 && <li className="search__empty t-label">추천 검색어가 없습니다.</li>}
                {suggestions.map((s, i) => (
                  <li key={s} id={`${id}-suggest-${i}`} role="option" aria-selected={i === activeIndex}>
                    <button
                      type="button"
                      className={`search__suggest ${i === activeIndex ? 'is-active' : ''}`}
                      onMouseEnter={() => setActiveIndex(i)}
                      onClick={() => submit(s)}
                    >
                      <span className="search__suggest-main">
                        <img src="assets/icons/search.svg" alt="" width={16} height={16} />
                        <span className="t-label">{s}</span>
                      </span>
                      <img src="assets/icons/arrow-up-right.svg" alt="" width={16} height={16} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="search__recent">
                <p className="search__label t-label">최근 검색어</p>
                {recent.length === 0 ? (
                  <div className="search__empty-state">
                    <img src="assets/header/empty-search.svg" alt="" width={24} height={24} />
                    <p className="t-label">{autoSave ? '최근 검색어 내역이 없습니다.' : '검색어 자동저장 기능이 꺼져 있습니다.'}</p>
                  </div>
                ) : (
                  <ul className="search__suggestions">
                    {recent.map((r) => (
                      <li key={r}>
                        <button type="button" className="search__suggest" onClick={() => submit(r)}>
                          <span className="search__suggest-main">
                            <img src="assets/icons/search.svg" alt="" width={16} height={16} />
                            <span className="t-label">{r}</span>
                          </span>
                          <img src="assets/icons/arrow-up-right.svg" alt="" width={16} height={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="search__promos">
                  <div className="search__chips t-h6" ref={chipsRef}>
                    {searchPromotions.map((p) => (
                      <a key={p.id} href="#" className="search__chip">
                        <span className={`search__chip-label search__chip-label--${p.tone}`}>{p.label}</span>
                        <span className="search__chip-text">{p.text}</span>
                      </a>
                    ))}
                  </div>
                  <span className="search__chips-fade" aria-hidden />
                  <button type="button" className="search__chips-next" aria-label="프로모션 더보기" onClick={scrollChips}>
                    <img className="search__chips-next-bg" src="assets/header/squircle-24.svg" alt="" />
                    <img className="search__chips-next-icon" src="assets/header/chevron-right-sm.svg" alt="" width={16} height={16} />
                  </button>
                </div>
              </div>
            )}

            <div className="search__footer">
              <Divider tone="emphasized" />
              <div className="search__footer-row t-h5">
                <button
                  type="button"
                  onClick={() => {
                    setAutoSave((v) => !v);
                    if (autoSave) setRecent([]);
                  }}
                >
                  {autoSave ? '자동저장 끄기' : '자동저장 켜기'}
                </button>
                <button type="button" onClick={close}>
                  닫기
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
