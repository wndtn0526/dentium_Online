import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { DropdownMenu, DropdownMenuItem } from '../../../src/components/ui/DropdownMenu';
import { FieldLabel } from '../../../src/components/ui/Field';
import { axisHint, axisName, specLeaves, specNode, type Product, type SpecNode } from '../data';
import { toast } from '../store';
import { BoIcon } from '../ui/BoIcon';
import { Grip, useDismiss, useReorder } from '../ui/controls';
import './SpecEditor.css';

/* ---------- 트리 고치기 (원본은 두고 새로 만듭니다) ---------- */
const mapNode = (nodes: SpecNode[], id: string, fn: (n: SpecNode) => SpecNode): SpecNode[] =>
  nodes.map((n) => (n.id === id ? fn(n) : n.children.length ? { ...n, children: mapNode(n.children, id, fn) } : n));
const dropNode = (nodes: SpecNode[], id: string): SpecNode[] => nodes.filter((n) => n.id !== id).map((n) => (n.children.length ? { ...n, children: dropNode(n.children, id) } : n));
/** 가져오기 — 이름만 가져오고 품번은 비워 둡니다 */
const copyNames = (nodes: SpecNode[]): SpecNode[] => nodes.map((n) => specNode(n.name, '', copyNames(n.children)));
/** 단계 하나 빼기 — 그 단계의 줄은 없어지고 아래 단계가 올라옵니다(이름이 같으면 하나로 — 품번이 서로 다르면 비움) */
function dropLevel(nodes: SpecNode[], level: number, depth: number): SpecNode[] {
  if (level === 1 && depth === 2) return nodes.map((n) => ({ ...n, children: [] }));
  if (level > 0) return nodes.map((n) => ({ ...n, children: dropLevel(n.children, level - 1, depth - 1) }));
  return mergeSame(nodes.flatMap((n) => n.children));
}
function mergeSame(nodes: SpecNode[]): SpecNode[] {
  const out: SpecNode[] = [];
  for (const n of nodes) {
    const i = out.findIndex((x) => x.name === n.name);
    if (i < 0) out.push(n);
    else out[i] = { ...out[i], code: out[i].code === n.code ? n.code : '', children: mergeSame([...out[i].children, ...n.children]) };
  }
  return out;
}
/** 쉼표 · 줄바꿈으로 나눈 이름 — 빈 값과 이미 있는 이름은 뺍니다 */
const splitNames = (text: string, taken: SpecNode[]) => [...new Set(text.split(/[,、，\n]/).map((s) => s.trim()).filter(Boolean))].filter((s) => !taken.some((n) => n.name === s));
/** 받침에 맞는 조사 — 숫자로 끝나면 읽는 소리(영 · 일 · 삼 · 육 · 칠 · 팔은 받침이 있음)에 맞춥니다 */
const josa = (word: string, withFinal: string, without: string) => {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  return word + ((c >= 0 && c < 11172 && c % 28) || /[013678]$/.test(word) ? withFinal : without);
};

export type OpenState = Record<string, boolean>;

/**
 * 규격 — Figma 3397:61569 · 추가 3776:128217 · 가져오기 3776:128315 · 단계 없음 3776:128569
 *  단계 이름 칸(156 × 32) … 단계 추가 → 표(874: 이름 400 | 품번 300 | 지우기 142, 줄 37)
 *  단계가 없으면 품번 칸 하나만 나옵니다.
 */
export function SpecEditor({ draft, patch, open, setOpen }: { draft: Product; patch: (p: Partial<Product>) => void; open: OpenState; setOpen: (o: OpenState) => void }) {
  const axes = draft.specAxes;
  const tree = draft.specTree;
  const depth = axes.length;
  const setTree = (specTree: SpecNode[]) => patch({ specTree });
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const [focusLeaf, setFocusLeaf] = useState<string | null>(null);

  // 하위가 없는 묶음은 추가 칸이 보이도록 늘 펼쳐 둡니다. 처음에는 첫 묶음만 펼칩니다.
  const isOpen = (n: SpecNode, level: number) => !n.children.length || (open[n.id] ?? (level > 0 || n.id === tree[0]?.id));
  const groups = (nodes: SpecNode[], level = 0): { n: SpecNode; level: number }[] => (level >= depth - 1 ? [] : nodes.flatMap((n) => [{ n, level }, ...groups(n.children, level + 1)]));
  const filled = groups(tree).filter((g) => g.n.children.length);
  const anyOpen = filled.some((g) => isOpen(g.n, g.level));
  const toggleAll = () => setOpen(Object.fromEntries(filled.map((g) => [g.n.id, !anyOpen])));

  useEffect(() => {
    if (!focusLeaf) return;
    const el = inputs.current.get(focusLeaf);
    el?.focus();
    el?.select();
    setFocusLeaf(null);
  }, [focusLeaf]);

  /** 품번 칸 Enter — 다음 줄로(접혀 있으면 펼침) */
  const goNext = (id: string) => {
    const leaves = specLeaves(tree, depth);
    const next = leaves[leaves.findIndex((l) => l.id === id) + 1];
    if (!next) return;
    const parents = groups(tree).filter((g) => specLeaves(g.n.children, depth - g.level - 1).some((l) => l.id === next.id));
    if (parents.some((g) => !isOpen(g.n, g.level))) setOpen({ ...open, ...Object.fromEntries(parents.map((g) => [g.n.id, true])) });
    setFocusLeaf(next.id);
  };
  /** 엑셀에서 복사한 품번 여러 줄 — 이 줄부터 차례로 채웁니다(여러 칸이면 마지막 칸) */
  const pasteCodes = (e: ClipboardEvent, id: string) => {
    const lines = e.clipboardData.getData('text').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
    if (lines.length < 2) return;
    e.preventDefault();
    const leaves = specLeaves(tree, depth);
    const from = leaves.findIndex((l) => l.id === id);
    const codes = new Map(lines.slice(0, leaves.length - from).map((l, i) => [leaves[from + i].id, l.split('\t').at(-1)!.trim()]));
    const fill = (nodes: SpecNode[]): SpecNode[] => nodes.map((n) => (codes.has(n.id) ? { ...n, code: codes.get(n.id)! } : { ...n, children: fill(n.children) }));
    setTree(fill(tree));
    toast(`품번 ${codes.size}개를 붙여 넣었어요`);
  };

  const removeAxis = (i: number) => {
    const name = axisName(axes, i);
    // 이름을 비워 둔 뒤 단계는 자리가 당겨지면서 이름이 바뀌지 않도록 지금 보이는 이름을 적어 둡니다
    const names = axes.map((a, j) => (j > i ? axisName(axes, j) : a));
    patch({ specAxes: names.filter((_, j) => j !== i), specTree: depth === 1 ? [] : dropLevel(tree, i, depth) });
    toast(`${name} 단계를 뺐어요`);
  };
  const addAxis = (
    <Button variant="ghost" size="md" icon={<BoIcon name="plus" size={16} />} onClick={() => patch({ specAxes: [...axes, ''] })}>
      단계 추가
    </Button>
  );

  if (!depth) {
    return (
      <>
        <div className="bo-steps">
          {addAxis}
          <span className="t-body bo-soft bo-steps__note">품번마다 규격을 넣으려면 단계를 추가해 주세요 (ex 직경, 길이)</span>
        </div>
        <div className="bo-spec-single">
          <div className="ds-field">
            <div>
              <FieldLabel htmlFor="spec-single">품번</FieldLabel>
              <p className="t-supporting bo-muted">규격이 없는 제품은 품번만 입력해요</p>
            </div>
            <input id="spec-single" className="ds-field__control bo-ph-soft" placeholder="품번을 입력해 주세요" value={draft.code} onChange={(e) => patch({ code: e.target.value })} />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="bo-steps">
        <span className="bo-steps__list">
          {axes.map((a, i) => (
            <span key={i} className="bo-steps__item">
              <input
                className="ds-field__control bo-ph-soft"
                aria-label={`${i + 1}번째 단계 이름`}
                placeholder={axisHint(i)}
                value={a}
                onChange={(e) => patch({ specAxes: axes.map((x, j) => (j === i ? e.target.value : x)) })}
              />
              <button type="button" className="bo-steps__x" aria-label={`${axisName(axes, i)} 단계 빼기`} onClick={() => removeAxis(i)}>
                <BoIcon name="x" size={16} />
              </button>
            </span>
          ))}
        </span>
        {addAxis}
      </div>
      <div className="bo-spec" role="group" aria-label="규격과 품번">
        <div className="bo-spec__row bo-spec__row--head t-h4">
          <span>{axes.map((_, i) => axisName(axes, i)).join(' › ')}</span>
          <span>품번</span>
          <span className="bo-spec__end">
            {depth > 1 && (
              <button type="button" className="bo-text-btn t-h4" disabled={!filled.length} onClick={toggleAll}>
                {anyOpen || !filled.length ? '모두 접기' : '모두 펼치기'}
              </button>
            )}
          </span>
        </div>
        <Level
          nodes={tree}
          level={0}
          ctx={{
            axes,
            depth,
            isOpen,
            toggle: (n, level) => setOpen({ ...open, [n.id]: !isOpen(n, level) }),
            update: (id, fn) => setTree(mapNode(tree, id, fn)),
            remove: (n) => {
              setTree(dropNode(tree, n.id));
              toast(`${josa(n.name || '이름 없는 줄', '을', '를')} 지웠어요`);
            },
            inputRef: (id) => (el) => {
              if (el) inputs.current.set(id, el);
              else inputs.current.delete(id);
            },
            goNext,
            pasteCodes,
          }}
          onChange={setTree}
        />
        <p className="bo-spec__note t-body bo-soft">이름을 누르면 바로 고칩니다 · 끌어서 순서를 바꿉니다 · 품번 칸에서 Enter를 누르면 다음 줄로 넘어갑니다</p>
      </div>
    </>
  );
}

type Ctx = {
  axes: string[];
  depth: number;
  isOpen: (n: SpecNode, level: number) => boolean;
  toggle: (n: SpecNode, level: number) => void;
  update: (id: string, fn: (n: SpecNode) => SpecNode) => void;
  remove: (n: SpecNode) => void;
  inputRef: (id: string) => (el: HTMLInputElement | null) => void;
  goNext: (id: string) => void;
  pasteCodes: (e: ClipboardEvent, id: string) => void;
};

/** 같은 묶음 안의 줄들 — 끌어서 바꾸는 순서도 이 안에서만 */
function Level({ nodes, level, ctx, onChange, addExtra }: { nodes: SpecNode[]; level: number; ctx: Ctx; onChange: (next: SpecNode[]) => void; addExtra?: ReactNode }) {
  const { rowProps, handleProps } = useReorder(nodes, onChange);
  const { axes, depth, isOpen } = ctx;
  const last = level === depth - 1;
  const rename = (id: string, name: string) => ctx.update(id, (n) => ({ ...n, name }));
  return (
    <>
      {nodes.map((n) => {
        const label = `${axisName(axes, level)} ${n.name}`;
        const del = (
          <span className="bo-spec__end">
            <button type="button" className="bo-text-btn t-body" aria-label={`${label} 삭제`} onClick={() => ctx.remove(n)}>
              삭제
            </button>
          </span>
        );
        if (last) {
          return (
            <div key={n.id} className="bo-spec__row t-body" data-level={level} {...rowProps(n.id)}>
              <span className="bo-spec__name bo-spec__name--leaf">
                <Grip {...handleProps(n.id, label)} />
                <NameEdit value={n.name} label={label} onCommit={(v) => rename(n.id, v)} />
              </span>
              <span>
                <input
                  ref={ctx.inputRef(n.id)}
                  className="ds-field__control bo-spec__code"
                  aria-label={`${label} 품번`}
                  value={n.code}
                  onChange={(e) => ctx.update(n.id, (x) => ({ ...x, code: e.target.value }))}
                  onPaste={(e) => ctx.pasteCodes(e, n.id)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    ctx.goNext(n.id);
                  }}
                />
              </span>
              {del}
            </div>
          );
        }
        const open = isOpen(n, level);
        const empty = !n.children.length;
        const leaves = specLeaves(n.children, depth - level - 1);
        const done = leaves.filter((l) => l.code.trim()).length;
        const sources = nodes.filter((x) => x.id !== n.id && x.children.length);
        return [
          <div key={n.id} className="bo-spec__row t-body" data-level={level} {...rowProps(n.id)}>
            <span className="bo-spec__name">
              <Grip {...handleProps(n.id, label)} />
              <button type="button" className="bo-spec__toggle" aria-expanded={open} aria-label={`${label} ${open ? '접기' : '펼치기'}`} disabled={empty} onClick={() => ctx.toggle(n, level)}>
                <BoIcon name={open && !empty ? 'chevron-up' : 'chevron-down'} size={16} />
              </button>
              <NameEdit value={n.name} label={label} strong onCommit={(v) => rename(n.id, v)} />
              <span className="bo-muted">{n.children.length}개</span>
            </span>
            <span className="bo-spec__state">
              {leaves.length > 0 && (
                <>
                  <span className="bo-muted bo-spec__count">
                    품번 {done}/{leaves.length}
                  </span>
                  <Badge tone={done === leaves.length ? 'green' : 'red'}>{done === leaves.length ? '입력 완료' : `미입력 ${leaves.length - done}건`}</Badge>
                </>
              )}
            </span>
            {del}
          </div>,
          open && (
            <Level
              key={`${n.id}-in`}
              nodes={n.children}
              level={level + 1}
              ctx={ctx}
              onChange={(children) => ctx.update(n.id, (x) => ({ ...x, children }))}
              addExtra={
                empty && sources.length ? (
                  <CopyFrom
                    axis={axisName(axes, level)}
                    child={axisName(axes, level + 1)}
                    sources={sources}
                    onPick={(src) => {
                      ctx.update(n.id, (x) => ({ ...x, children: copyNames(src.children) }));
                      toast(`${src.name}의 ${axisName(axes, level + 1)} ${src.children.length}개를 가져왔어요. 품번을 채워 주세요`);
                    }}
                  />
                ) : undefined
              }
            />
          ),
        ];
      })}
      <AddRow axis={axisName(axes, level)} level={level} taken={nodes} extra={addExtra} onAdd={(names) => onChange([...nodes, ...names.map((x) => specNode(x))])} />
    </>
  );
}

/** 이름 — 누르면 그 자리에서 입력(Enter · 바깥을 누르면 반영, Esc는 되돌림) */
function NameEdit({ value, label, strong = false, onCommit }: { value: string; label: string; strong?: boolean; onCommit: (v: string) => void }) {
  const [text, setText] = useState<string | null>(null);
  const style = strong ? 't-label' : 't-body';
  if (text === null) {
    return (
      <button type="button" className={`bo-spec__label ${style}`} aria-label={`${label} 이름 고치기`} onClick={() => setText(value)}>
        {value}
      </button>
    );
  }
  const close = (save: boolean) => {
    const v = text.trim();
    if (save && v && v !== value) onCommit(v);
    setText(null);
  };
  return (
    <input
      autoFocus
      className={`ds-field__control bo-spec__rename ${strong ? 'is-strong' : ''}`}
      size={Math.max(6, text.length + 2)}
      aria-label={`${label} 이름`}
      value={text}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => close(true)}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === 'Enter') close(true);
        if (e.key === 'Escape') close(false);
      }}
    />
  );
}

/** 추가 줄 — 쉼표로 나눠 한 번에 여러 개, Enter로 추가 */
function AddRow({ axis, level, taken, extra, onAdd }: { axis: string; level: number; taken: SpecNode[]; extra?: ReactNode; onAdd: (names: string[]) => void }) {
  const [text, setText] = useState('');
  const names = splitNames(text, taken);
  return (
    <div className="bo-spec__row bo-spec__row--add" data-level={level}>
      <span className="bo-spec__name bo-spec__name--add">
        <BoIcon name="plus" size={12} />
        <input
          className="ds-field__control bo-ph-soft bo-spec__add"
          aria-label={`${axis} 추가`}
          placeholder={`${axis} 추가 · 쉼표로 여러 개 구분`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing || !text.trim()) return;
            e.preventDefault();
            if (names.length) onAdd(names);
            else toast(`이미 있는 ${josa(axis, '이에요', '예요')}`);
            setText('');
          }}
        />
        {text.trim() ? <span className="t-body bo-spec__hint">Enter를 누르면 {names.length}개가 추가됩니다</span> : extra}
      </span>
    </div>
  );
}

/** 하위가 없는 묶음 — 같은 단계의 다른 묶음에서 이름을 가져옵니다(품번은 비움) */
function CopyFrom({ axis, child, sources, onPick }: { axis: string; child: string; sources: SpecNode[]; onPick: (n: SpecNode) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const short = (n?: SpecNode) => n?.name.replace(/\s+/g, '') ?? '';
  return (
    <div className="bo-pop-anchor" ref={ref}>
      <Button variant="ghost" size="sm" icon={<BoIcon name="copy" size={16} />} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        또는 다른 {axis}에서 가져오기
      </Button>
      {open && (
        <DropdownMenu className="bo-menu bo-spec__from" role="menu" aria-label={`${josa(child, '을', '를')} 가져올 ${axis}`}>
          <p className="bo-spec__from-title t-h5">
            {josa(child, '을', '를')} 가져올 {axis}
          </p>
          {sources.map((s) => (
            <DropdownMenuItem
              key={s.id}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onPick(s);
              }}
            >
              {s.name}
              <span className="bo-spec__from-sub">
                {'   '}
                {s.children.length}개 ･ {short(s.children[0])}
                {s.children.length > 1 && ` ~ ${short(s.children.at(-1))}`}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenu>
      )}
    </div>
  );
}
