import { useState } from 'react';
import { variantOf } from '@/data/catalog';
import { useCartStore } from '@/store/cartStore';
import { useUiStore } from '@/store/uiStore';
import type { ColorKey, Product } from '@/types';

export function useVariantSelection(p: Product) {
  const firstAvailable = p.variants.find((v) => v.stock > 0);
  const [color, setColorState] = useState<ColorKey>(firstAvailable?.color ?? p.colors[0]);
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 && p.sizes[0] === 'FREE' ? 'FREE' : null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCartStore((s) => s.add);
  const toast = useUiStore((s) => s.toast);
  const setCart = useUiStore((s) => s.setCart);

  const stockOf = (c: ColorKey, s: string): number => variantOf(p, c, s)?.stock ?? 0;
  const stock = size ? stockOf(color, size) : 0;

  const setColor = (c: ColorKey) => {
    setColorState(c);
    setQty(1);
    if (size && stockOf(c, size) === 0) setSize(null);
  };
  const pickSize = (s: string) => { setSize(s); setQty(Math.min(qty, Math.max(1, stockOf(color, s)))); };

  const submit = (openDrawer = true): boolean => {
    if (!size) { toast('لطفاً سایز را انتخاب کنید.', 'error'); return false; }
    const r = add(p, color, size, qty);
    if (!r.ok) { toast(r.message, 'error'); return false; }
    if (r.clamped) toast('به‌اندازهٔ موجودی به سبد اضافه شد.');
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    if (openDrawer) setCart(true);
    return true;
  };
  return { color, setColor, size, pickSize, qty, setQty, stock, stockOf, submit, added };
}
export type VariantSelection = ReturnType<typeof useVariantSelection>;
