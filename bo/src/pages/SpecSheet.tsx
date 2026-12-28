import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../../src/components/ui/Button';
import { DropdownMenu, DropdownMenuDivider, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { hasSheet, uid, type SheetCell, type SheetRow, type SheetRowKind, type SpecSheet as Sheet } from '../data';
import { toast } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Grip, useDismiss, useReorder } from '../ui/controls';
import './SpecSheet.css';

const KINDS: readonly { value: SheetRowKind; label: string; hint: string }[] = [
  { value: 'text', label: '글자', hint: '값' },
  { value: 'color', label: '색 + 글자', hint: '색 이름' },
  { value: 'image', label: '이미지 + 글자', hint: '값' },
  { value: 'merged', label: '한 칸으로 합치기', hint: '값' },
];
const NO_COLOR = '#e5e5e5';
const blankRow = (cols: number): SheetRow => ({ id: uid('row'), name: '', kind: 'text', cells: Array.from({ length: cols }, () => ({ text: '' })) });
const blankCol = () => ({ id: uid('col'), name: '' });
const insertAt = <T,>(xs: T[], i: number, x: T) => [...xs.slice(0, i), x, ...xs.slice(i)];
const without = <T,>(xs: T[], i: number) => xs.filter((_, j) => j !== i);

/**
 * 규격 표 — 제품 편집 3776:126869 · 주력 라인 3639:96498. 상세페이지 '규격표'에 그대로 나옵니다.
 *  머리(제목 · 설명 … 행 추가 · 열 추가) · 8 → 표: 첫 칸 180 + 나머지는 남는 폭을 똑같이(간격 8 · 칸 32) · 줄 53 · 왼쪽 grip · 오른쪽 더보기 버튼 32
 *  더보기: 머리 칸 → '열 수정하기' 3808:23649 / 줄 끝 → '행 수정하기' 3805:21149
 *  empty를 주면 표가 없을 때 머리 버튼 대신 그 화면을 보입니다(주력 라인 '규격표 만들기').
 */
export function SpecSheet({ title, sheet, onChange, empty }: { title: ReactNode; sheet: Sheet; onChange: (s: Sheet) => void; empty?: ReactNode }) {
  const { cols, rows } = sheet;
  const { rowProps, handleProps } = useReorder(rows, (next) => onChange({ ...sheet, rows: next }));
  const made = hasSheet(sheet);

  const addRow = (at = rows.length) => {
    const base = cols.length ? cols : [blankCol()];
    onChange({ ...sheet, cols: base, rows: insertAt(rows, at, blankRow(base.length)) });
  };
  const addCol = (at = cols.length) =>
    onChange({ ...sheet, cols: insertAt(cols, at, blankCol()), rows: rows.length ? rows.map((r) => ({ ...r, cells: insertAt(r.cells, at, { text: '' }) })) : [blankRow(cols.length + 1)] });
  const removeCol = (i: number) => {
    onChange({ ...sheet, cols: without(cols, i), rows: rows.map((r) => ({ ...r, cells: r.kind === 'merged' && i === 0 ? [r.cells[0], ...r.cells.slice(2)] : without(r.cells, i) })) });
    toast('열을 지웠어요');
  };
  const moveCol = (i: number, to: number) => {
    const swap = <T,>(xs: T[]) => xs.map((x, j) => (j === i ? xs[to] : j === to ? xs[i] : x));
    onChange({ ...sheet, cols: swap(cols), rows: rows.map((r) => (r.kind === 'merged' ? r : { ...r, cells: swap(r.cells) })) });
  };
  const setRow = (id: string, p: Partial<SheetRow>) => onChange({ ...sheet, rows: rows.map((r) => (r.id === id ? { ...r, ...p } : r)) });
  const setCell = (r: SheetRow, i: number, p: Partial<SheetCell>) => setRow(r.id, { cells: r.cells.map((c, j) => (j === i ? { ...c, ...p } : c)) });
  const grid = { gridTemplateColumns: `180px${cols.length ? ` repeat(${cols.length}, minmax(88px, 1fr))` : ''}` };

  return (
    <div className={`bo-sheetbox ${made || !empty ? '' : 'is-empty'}`.trim()}>
      <div className="bo-sheet__top">
        <div>
          {title}
          <p className="t-supporting bo-muted">규격표를 생성하면 상세페이지에 노출돼요</p>
        </div>
        {(made || !empty) && (
          <span className="bo-sheet__btns">
            <Button variant="secondary" size="md" icon={<BoIcon name="plus" size={16} />} onClick={() => addRow()}>
              행 추가
            </Button>
            <Button variant="secondary" size="md" icon={<BoIcon name="plus" size={16} />} onClick={() => addCol()}>
              열 추가
            </Button>
          </span>
        )}
      </div>
      {!made && empty}
      {made && (
        <div className="bo-sheet" role="group" aria-label="규격표 입력">
          <div className="bo-sheet__row bo-sheet__row--head">
            <span className="bo-sheet__cells" style={grid}>
              <span className="ds-field__control bo-sheet__cell">
                <input aria-label="첫 칸 제목" placeholder="항목" value={sheet.head} onChange={(e) => onChange({ ...sheet, head: e.target.value })} />
                <CellMenu label="첫 칸 더보기" title="열 수정하기">
                  <DropdownMenuItem role="menuitem" onClick={() => addCol(0)}>
                    오른쪽에 열 추가
                  </DropdownMenuItem>
                </CellMenu>
              </span>
              {cols.map((c, i) => {
                const name = c.name || `${i + 1}번째 열`;
                return (
                  <span key={c.id} className="ds-field__control bo-sheet__cell">
                    <input
                      aria-label={`${i + 1}번째 열 이름`}
                      placeholder="열 이름"
                      value={c.name}
                      onChange={(e) => onChange({ ...sheet, cols: cols.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)) })}
                    />
                    <CellMenu label={`${name} 더보기`} title="열 수정하기">
                      <DropdownMenuItem role="menuitem" disabled={i === 0} onClick={() => moveCol(i, i - 1)}>
                        왼쪽으로 옮기기
                      </DropdownMenuItem>
                      <DropdownMenuItem role="menuitem" disabled={i === cols.length - 1} onClick={() => moveCol(i, i + 1)}>
                        오른쪽으로 옮기기
                      </DropdownMenuItem>
                      <DropdownMenuDivider />
                      <DropdownMenuItem role="menuitem" onClick={() => addCol(i)}>
                        왼쪽에 열 추가
                      </DropdownMenuItem>
                      <DropdownMenuItem role="menuitem" onClick={() => addCol(i + 1)}>
                        오른쪽에 열 추가
                      </DropdownMenuItem>
                      <DropdownMenuItem role="menuitem" onClick={() => removeCol(i)}>
                        열 삭제
                      </DropdownMenuItem>
                    </CellMenu>
                  </span>
                );
              })}
            </span>
          </div>
          {rows.map((r, ri) => {
            const name = r.name || `${ri + 1}번째 행`;
            const cells = r.kind === 'merged' ? r.cells.slice(0, 1) : r.cells;
            const hint = KINDS.find((k) => k.value === r.kind)?.hint;
            return (
              <div key={r.id} className="bo-sheet__row" {...rowProps(r.id)}>
                <Grip {...handleProps(r.id, name)} />
                <span className="bo-sheet__cells" style={grid}>
                  <span className="ds-field__control bo-sheet__cell">
                    <input aria-label={`${ri + 1}번째 행 이름`} placeholder="항목" value={r.name} onChange={(e) => setRow(r.id, { name: e.target.value })} />
                  </span>
                  {cells.map((c, i) => {
                    const at = r.kind === 'merged' ? name : `${name} · ${cols[i]?.name || `${i + 1}번째 열`}`;
                    return (
                      <span key={cols[i]?.id ?? i} className="ds-field__control bo-sheet__cell" style={r.kind === 'merged' ? { gridColumn: '2 / -1' } : undefined}>
                        {r.kind === 'color' && (
                          <label className="bo-sheet__dot" style={{ background: c.color ?? NO_COLOR }}>
                            <input type="color" className="bo-sr" aria-label={`${at} 색`} value={c.color ?? NO_COLOR} onChange={(e) => setCell(r, i, { color: e.target.value })} />
                          </label>
                        )}
                        {r.kind === 'image' && (
                          <label className="bo-sheet__img" title={c.image ? '이미지 바꾸기' : '이미지 올리기'}>
                            {c.image ? <img src={c.image} alt="" /> : <BoIcon name="image" size={16} />}
                            <input
                              type="file"
                              accept="image/*"
                              className="bo-sr"
                              aria-label={`${at} 이미지`}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) setCell(r, i, { image: URL.createObjectURL(f) });
                                e.target.value = '';
                              }}
                            />
                          </label>
                        )}
                        <input aria-label={at} placeholder={hint} value={c.text} onChange={(e) => setCell(r, i, { text: e.target.value })} />
                      </span>
                    );
                  })}
                </span>
                <CellMenu label={`${name} 더보기`} title="행 수정하기" button>
                  {KINDS.map((k) => (
                    <DropdownMenuItem key={k.value} role="menuitemradio" aria-checked={r.kind === k.value} highlighted={r.kind === k.value} onClick={() => setRow(r.id, { kind: k.value })}>
                      {k.label}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuDivider />
                  <DropdownMenuItem role="menuitem" onClick={() => addRow(ri)}>
                    위에 행 추가
                  </DropdownMenuItem>
                  <DropdownMenuItem role="menuitem" onClick={() => addRow(ri + 1)}>
                    아래에 행 추가
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    role="menuitem"
                    onClick={() => {
                      onChange({ ...sheet, rows: without(rows, ri) });
                      toast('행을 지웠어요');
                    }}
                  >
                    행 삭제
                  </DropdownMenuItem>
                </CellMenu>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** 더보기(…) — 표가 가로로 스크롤돼도 잘리지 않게 화면 기준으로 띄웁니다. 항목을 누르거나 스크롤하면 닫힙니다. button: 줄 끝의 32 버튼 */
function CellMenu({ label, title, button = false, children }: { label: string; title: string; button?: boolean; children: ReactNode }) {
  const [at, setAt] = useState<{ right: number; top?: number; bottom?: number } | null>(null);
  const close = () => setAt(null);
  const ref = useDismiss(at !== null, close);
  useEffect(() => {
    if (!at) return;
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [at]);
  return (
    <span className="bo-sheet__menu" ref={ref}>
      <button
        type="button"
        className={`bo-sheet__dots ${button ? 'bo-sheet__dots--row' : ''}`.trim()}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={at !== null}
        onClick={(e) => {
          if (at) return close();
          const r = e.currentTarget.getBoundingClientRect();
          const right = Math.max(8, document.documentElement.clientWidth - r.right);
          setAt(r.bottom + 315 > window.innerHeight ? { right, bottom: window.innerHeight - r.top + 8 } : { right, top: r.bottom + 8 });
        }}
      >
        <BoIcon name="ellipsis" size={16} />
      </button>
      {at && (
        <DropdownMenu className="bo-menu bo-menu--edit bo-sheet__pop" role="menu" aria-label={label} style={at} onClick={close}>
          <p className="bo-menu__cap" aria-hidden onClick={(e) => e.stopPropagation()}>
            {title}
          </p>
          {children}
        </DropdownMenu>
      )}
    </span>
  );
}
