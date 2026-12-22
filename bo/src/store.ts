import { useSyncExternalStore } from 'react';
import { initialCategories, initialProducts, nowStamp, today, type Category, type Product, type Status } from './data';

/**
 * 화면 사이에서 함께 쓰는 상태 — 목업이라 새로고침하면 처음 데이터로 돌아갑니다.
 */
type State = { products: Product[]; categories: Category[]; toast: { id: number; text: string } | null };

let state: State = { products: initialProducts, categories: initialCategories, toast: null };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  emit();
};

export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pick(state),
  );
}
export const getState = () => state;

let toastTimer = 0;
export function toast(text: string) {
  window.clearTimeout(toastTimer);
  set({ toast: { id: Date.now(), text } });
  toastTimer = window.setTimeout(() => set({ toast: null }), 2400);
}

/* ---------- 제품 ---------- */
export function addProduct(p: Product) {
  const categories = state.categories.map((c) => (c.id === p.categoryId ? { ...c, productOrder: [...c.productOrder, p.id] } : c));
  set({ products: [p, ...state.products], categories });
}

export function updateProduct(id: string, patch: Partial<Product>, what?: string) {
  set({
    products: state.products.map((p) =>
      p.id === id ? { ...p, ...patch, updatedAt: today(), history: what ? [{ at: nowStamp(), who: '김프로', what }, ...p.history] : p.history } : p,
    ),
  });
}

export function setStatus(ids: string[], status: Status, what: string) {
  set({
    products: state.products.map((p) => (ids.includes(p.id) ? { ...p, status, updatedAt: today(), history: [{ at: nowStamp(), who: '김프로', what }, ...p.history] } : p)),
  });
}

/** 제품을 다른 분류로 — 새 분류의 노출 순서 맨 뒤에 붙습니다. */
export function moveProducts(ids: string[], categoryId: string) {
  const products = state.products.map((p) =>
    ids.includes(p.id) && p.categoryId !== categoryId
      ? { ...p, categoryId, updatedAt: today(), history: [{ at: nowStamp(), who: '김프로', what: '카테고리 변경' }, ...p.history] }
      : p,
  );
  const categories = state.categories.map((c) => {
    const rest = c.productOrder.filter((id) => !ids.includes(id));
    return c.id === categoryId ? { ...c, productOrder: [...rest, ...ids.filter((id) => !rest.includes(id))] } : { ...c, productOrder: rest };
  });
  set({ products, categories });
}

/* ---------- 분류 ---------- */
export function updateCategory(id: string, patch: Partial<Category>) {
  set({ categories: state.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
}

export function setCategories(categories: Category[]) {
  set({ categories });
}

export function addCategory(c: Category) {
  set({ categories: [...state.categories, c] });
}

/** 하위 분류도 제품도 없는 분류만 지웁니다(화면에서 먼저 확인). */
export function removeCategory(id: string) {
  set({ categories: state.categories.filter((c) => c.id !== id) });
}
