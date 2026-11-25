import { describe, expect, it } from 'vitest';
import { computeTotals, priceLines } from './pricing';
import type { CartLine } from '@/types';

const line = (productId: string, qty: number, color: CartLine['color'] = 'bone', size = 'M'): CartLine => ({
  key: `${productId}:${color}:${size}`,
  productId,
  color,
  size,
  qty,
});

describe('priceLines', () => {
  it('قیمت را از کاتالوگ می‌خواند، نه از سبد', () => {
    const priced = priceLines([line('p01', 2)]);
    expect(priced).toHaveLength(1);
    expect(priced[0].unit).toBe(4890000);
    expect(priced[0].original).toBe(4890000);
    expect(priced[0].total).toBe(4890000 * 2);
  });
  it('برای محصول تخفیف‌دار، قیمت واحد تخفیف‌خورده است', () => {
    const priced = priceLines([line('p02', 1, 'taupe')]);
    expect(priced[0].unit).toBe(4790000);
    expect(priced[0].original).toBe(5650000);
  });
  it('ردیف با محصول ناموجود را رد می‌کند', () => {
    expect(priceLines([line('p999', 1)])).toHaveLength(0);
  });
  it('موجودی واریانت را برمی‌گرداند', () => {
    const priced = priceLines([line('p01', 1, 'bone', 'M')]);
    expect(priced[0].stock).toBe(5);
  });
});

describe('computeTotals', () => {
  it('بدون ارسال، shipping برابر null است', () => {
    const t = computeTotals(priceLines([line('p01', 1)]));
    expect(t.shipping).toBeNull();
    expect(t.subtotal).toBe(4890000);
    expect(t.productDiscount).toBe(0);
    expect(t.total).toBe(4890000);
    expect(t.count).toBe(1);
  });
  it('تخفیف محصول را جدا حساب می‌کند', () => {
    const t = computeTotals(priceLines([line('p02', 2, 'taupe')]));
    expect(t.subtotal).toBe(5650000 * 2);
    expect(t.productDiscount).toBe((5650000 - 4790000) * 2);
    expect(t.total).toBe(4790000 * 2);
  });
  it('ارسال پست زیر ۵ میلیون تومان هزینه دارد', () => {
    const t = computeTotals(priceLines([line('p19', 1, 'ivory')]), 'post');
    expect(t.shipping).toBe(120000);
    expect(t.total).toBe(980000 + 120000);
  });
  it('ارسال پست بالای ۵ میلیون تومان رایگان است', () => {
    const t = computeTotals(priceLines([line('p01', 2)]), 'post');
    expect(t.shipping).toBe(0);
    expect(t.total).toBe(4890000 * 2);
  });
  it('ارسال پیک تهران همیشه هزینه دارد، حتی بالای ۵ میلیون', () => {
    const t = computeTotals(priceLines([line('p01', 2)]), 'courier');
    expect(t.shipping).toBe(190000);
  });
  it('کوپن نمی‌تواند مبلغ را منفی کند', () => {
    const t = computeTotals(priceLines([line('p19', 1, 'ivory')]), 'post', 999999999);
    expect(t.couponDiscount).toBe(980000);
    expect(t.total).toBe(120000);
  });
  it('سبد خالی، همه‌چیز صفر است', () => {
    const t = computeTotals([], 'post');
    expect(t.count).toBe(0);
    expect(t.subtotal).toBe(0);
    expect(t.total).toBe(0);
  });
});
