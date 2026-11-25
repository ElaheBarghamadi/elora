import { describe, expect, it } from 'vitest';
import { orderService } from './orderService';
import type { CartLine } from '@/types';

const line = (productId: string, qty: number, color: CartLine['color'] = 'bone', size = 'M'): CartLine => ({
  key: `${productId}:${color}:${size}`,
  productId,
  color,
  size,
  qty,
});

describe('validateCoupon', () => {
  it('ELORA10 ده درصد تخفیف می‌دهد', async () => {
    const r = await orderService.validateCoupon('ELORA10', [line('p01', 1)]);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.code).toBe('ELORA10');
      expect(r.discount).toBe(489000);
    }
  });
  it('کد را case-insensitive قبول می‌کند', async () => {
    const r = await orderService.validateCoupon('elora10', [line('p01', 1)]);
    expect(r.ok).toBe(true);
  });
  it('WELCOME برای خرید زیر ۳ میلیون خطا می‌دهد', async () => {
    const r = await orderService.validateCoupon('WELCOME', [line('p19', 1, 'ivory')]); // ۹۸۰ هزار
    expect(r.ok).toBe(false);
  });
  it('WELCOME برای خرید بالای ۳ میلیون ۳۰۰ هزار تخفیف می‌دهد', async () => {
    const r = await orderService.validateCoupon('WELCOME', [line('p01', 1)]); // ۴٫۸۹ میلیون
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.discount).toBe(300000);
  });
  it('کد نامعتبر خطا می‌دهد', async () => {
    const r = await orderService.validateCoupon('NOPE', [line('p01', 1)]);
    expect(r.ok).toBe(false);
  });
  it('تخفیف روی مبلغ خالص (پس از تخفیف محصول) حساب می‌شود', async () => {
    // p02: قیمت ۵٫۶۵ میلیون، تخفیف‌خورده ۴٫۷۹ میلیون → ۱۰٪ از ۴٫۷۹ میلیون
    const r = await orderService.validateCoupon('ELORA10', [line('p02', 1, 'taupe')]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.discount).toBe(479000);
  });
});

describe('place', () => {
  it('سفارش را با کد و وضعیت processing ثبت می‌کند', async () => {
    const order = await orderService.place({
      userId: 'u_test', lines: [line('p01', 2)], shipping: 'post', coupon: null,
      addressText: 'تهران، خیابان ولیعصر',
    });
    expect(order.code).toMatch(/^EL-\d{6}$/);
    expect(order.status).toBe('processing');
    expect(order.subtotal).toBe(4890000 * 2);
    expect(order.shipping).toBe(0); // بالای ۵ میلیون → ارسال رایگان
    expect(order.total).toBe(4890000 * 2);
    expect(order.items).toHaveLength(1);
    expect(order.items[0]).toMatchObject({ productId: 'p01', qty: 2, unitPrice: 4890000 });
  });
  it('سفارش زیر ۵ میلیون هزینه‌ی ارسال دارد', async () => {
    const order = await orderService.place({
      userId: 'u_test', lines: [line('p19', 1, 'ivory', 'L')], shipping: 'post', coupon: null, addressText: 'x',
    });
    expect(order.shipping).toBe(120000);
    expect(order.total).toBe(980000 + 120000);
  });
  it('اگر موجودی کافی نباشد خطا می‌دهد', async () => {
    await expect(
      orderService.place({ userId: 'u_test', lines: [line('p01', 99)], shipping: 'post', coupon: null, addressText: 'x' }),
    ).rejects.toThrow(/موجودی/);
  });
  it('کوپن معتبر در سفارش اعمال می‌شود', async () => {
    const order = await orderService.place({
      userId: 'u_test', lines: [line('p01', 1)], shipping: 'post', coupon: 'ELORA10', addressText: 'x',
    });
    expect(order.discount).toBe(489000);
    // ۴٫۸۹ میلیون منهای ۱۰٪، به‌علاوه‌ی ۱۲۰ هزار ارسال (زیر آستانه‌ی ۵ میلیون)
    expect(order.total).toBe(4890000 - 489000 + 120000);
  });
  it('سفارش در لیست کاربر ذخیره می‌شود', async () => {
    await orderService.place({ userId: 'u_list', lines: [line('p01', 1)], shipping: 'post', coupon: null, addressText: 'x' });
    const orders = await orderService.list('u_list');
    expect(orders).toHaveLength(1);
  });
  it('کاربر دمو یک سفارش نمونه در لیست دارد', async () => {
    const orders = await orderService.list('u_demo');
    expect(orders.some((o) => o.id === 'o_seed1')).toBe(true);
  });
});
