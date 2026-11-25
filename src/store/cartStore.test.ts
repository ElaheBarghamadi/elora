import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './cartStore';
import { productById } from '@/data/catalog';
import type { Product } from '@/types';

const p01 = productById.get('p01')!; // مانتو کتان رِز — bone/M موجودی ۵
const p09 = productById.get('p09')!; // پیراهن سروین — کاملاً ناموجود

beforeEach(() => {
  useCartStore.setState({ lines: [] });
});

describe('add', () => {
  it('ردیف جدید اضافه می‌کند', () => {
    const r = useCartStore.getState().add(p01, 'bone', 'M', 2);
    expect(r).toEqual({ ok: true, clamped: false });
    expect(useCartStore.getState().lines).toHaveLength(1);
    expect(useCartStore.getState().lines[0].qty).toBe(2);
  });
  it('افزودن تکراری، تعداد را جمع می‌کند', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    useCartStore.getState().add(p01, 'bone', 'M', 2);
    const lines = useCartStore.getState().lines;
    expect(lines).toHaveLength(1);
    expect(lines[0].qty).toBe(3);
  });
  it('تعداد را به موجودی محدود می‌کند و clamped=true برمی‌گرداند', () => {
    const r = useCartStore.getState().add(p01, 'bone', 'M', 99);
    expect(r).toEqual({ ok: true, clamped: true });
    expect(useCartStore.getState().lines[0].qty).toBe(5);
  });
  it('واریانت ناموجود را اضافه نمی‌کند', () => {
    const r = useCartStore.getState().add(p01, 'charcoal', 'M', 1); // موجودی ۰
    expect(r.ok).toBe(false);
    expect(useCartStore.getState().lines).toHaveLength(0);
  });
  it('محصول کاملاً ناموجود را اضافه نمی‌کند', () => {
    const r = useCartStore.getState().add(p09, 'charcoal', 'M', 1);
    expect(r.ok).toBe(false);
    expect(useCartStore.getState().lines).toHaveLength(0);
  });
  it('رنگ‌های متفاوت، ردیف‌های جدا می‌سازند', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    useCartStore.getState().add(p01, 'charcoal', 'L', 1);
    expect(useCartStore.getState().lines).toHaveLength(2);
  });
});

describe('setQty', () => {
  it('تعداد را تغییر می‌دهد', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    const key = useCartStore.getState().lines[0].key;
    useCartStore.getState().setQty(key, 3);
    expect(useCartStore.getState().lines[0].qty).toBe(3);
  });
  it('تعداد را به موجودی محدود می‌کند', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    const key = useCartStore.getState().lines[0].key;
    useCartStore.getState().setQty(key, 999);
    expect(useCartStore.getState().lines[0].qty).toBe(5);
  });
  it('تعداد را کمتر از ۱ نمی‌گذارد', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 2);
    const key = useCartStore.getState().lines[0].key;
    useCartStore.getState().setQty(key, 0);
    expect(useCartStore.getState().lines[0].qty).toBe(1);
  });
});

describe('remove / clear', () => {
  it('ردیف را حذف می‌کند', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    useCartStore.getState().add(p01, 'charcoal', 'L', 1);
    const key = useCartStore.getState().lines[0].key;
    useCartStore.getState().remove(key);
    expect(useCartStore.getState().lines).toHaveLength(1);
  });
  it('clear همه را خالی می‌کند', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    useCartStore.getState().clear();
    expect(useCartStore.getState().lines).toHaveLength(0);
  });
});

describe('changeVariant', () => {
  it('رنگ و سایز ردیف را عوض می‌کند', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 2);
    const key = useCartStore.getState().lines[0].key;
    const r = useCartStore.getState().changeVariant(key, 'charcoal', 'L');
    expect(r.ok).toBe(true);
    const lines = useCartStore.getState().lines;
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ color: 'charcoal', size: 'L', qty: 2 });
  });
  it('اگر واریانت مقصد ناموجود باشد، خطا برمی‌گرداند و تغییر نمی‌دهد', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    const key = useCartStore.getState().lines[0].key;
    const r = useCartStore.getState().changeVariant(key, 'charcoal', 'M');
    expect(r.ok).toBe(false);
    expect(useCartStore.getState().lines[0].color).toBe('bone');
  });
  it('اگر ردیف مقصد وجود داشته باشد، ادغام می‌کند', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 2);
    useCartStore.getState().add(p01, 'bone', 'L', 1); // موجودی bone/L = ۵
    const mKey = useCartStore.getState().lines.find((l) => l.size === 'M')!.key;
    const r = useCartStore.getState().changeVariant(mKey, 'bone', 'L');
    expect(r.ok).toBe(true);
    const lines = useCartStore.getState().lines;
    expect(lines).toHaveLength(1);
    expect(lines[0].qty).toBe(3);
  });
  it('ادغام هم به موجودی محدود می‌شود', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 4);
    useCartStore.getState().add(p01, 'charcoal', 'L', 2); // موجودی charcoal/L = ۲
    const boneKey = useCartStore.getState().lines.find((l) => l.color === 'bone')!.key;
    useCartStore.getState().changeVariant(boneKey, 'charcoal', 'L');
    const lines = useCartStore.getState().lines;
    expect(lines).toHaveLength(1);
    expect(lines[0].qty).toBe(2);
  });
  it('برای کلید ناموجود خطا برمی‌گرداند', () => {
    const r = useCartStore.getState().changeVariant('ناموجود', 'bone', 'M');
    expect(r.ok).toBe(false);
  });
});

describe('persist', () => {
  it('سبد در localStorage ذخیره می‌شود', () => {
    useCartStore.getState().add(p01, 'bone', 'M', 1);
    const raw = localStorage.getItem('elora.cart.v1');
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.state.lines).toHaveLength(1);
  });
});

describe('نوع Product', () => {
  it('p01 همان محصول مورد انتظار است', () => {
    const p: Product = p01;
    expect(p.slug).toBe('rez-linen-mantou');
  });
});
