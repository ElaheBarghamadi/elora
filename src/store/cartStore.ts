import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { productById, variantOf } from '@/data/catalog';
import type { CartLine, ColorKey, Product } from '@/types';

export type AddResult = { ok: true; clamped: boolean } | { ok: false; message: string };
const keyOf = (id: string, color: ColorKey, size: string): string => `${id}:${color}:${size}`;
const stockFor = (productId: string, color: ColorKey, size: string): number => {
  const p = productById.get(productId);
  return p ? variantOf(p, color, size)?.stock ?? 0 : 0;
};

interface CartState {
  lines: CartLine[];
  add: (p: Product, color: ColorKey, size: string, qty: number) => AddResult;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  changeVariant: (key: string, color: ColorKey, size: string) => AddResult;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (p, color, size, qty) => {
        const stock = stockFor(p.id, color, size);
        if (stock <= 0) return { ok: false, message: 'این رنگ و سایز در حال حاضر موجود نیست.' };
        const key = keyOf(p.id, color, size);
        const existing = get().lines.find((l) => l.key === key);
        const wanted = (existing?.qty ?? 0) + qty;
        const final = Math.min(wanted, stock);
        set((s) => ({
          lines: existing
            ? s.lines.map((l) => (l.key === key ? { ...l, qty: final } : l))
            : [...s.lines, { key, productId: p.id, color, size, qty: final }],
        }));
        return { ok: true, clamped: wanted > stock };
      },
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(Math.max(1, qty), Math.max(1, stockFor(l.productId, l.color, l.size))) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      changeVariant: (key, color, size) => {
        const line = get().lines.find((l) => l.key === key);
        if (!line) return { ok: false, message: 'ردیف سبد پیدا نشد.' };
        const stock = stockFor(line.productId, color, size);
        if (stock <= 0) return { ok: false, message: 'این ترکیب رنگ و سایز موجود نیست.' };
        const nextKey = keyOf(line.productId, color, size);
        set((s) => {
          const target = s.lines.find((l) => l.key === nextKey && l.key !== key);
          const qty = Math.min(line.qty + (target?.qty ?? 0), stock);
          const merged: CartLine = { ...line, key: nextKey, color, size, qty };
          const rest = s.lines.filter((l) => l.key !== key && l.key !== nextKey);
          // موقعیت ردیف حفظ می‌شود
          const idx = s.lines.findIndex((l) => l.key === key);
          rest.splice(Math.min(idx, rest.length), 0, merged);
          return { lines: rest };
        });
        return { ok: true, clamped: false };
      },
      clear: () => set({ lines: [] }),
    }),
    { name: 'elora.cart.v1', version: 1 },
  ),
);
