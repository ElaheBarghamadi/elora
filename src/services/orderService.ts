import type { Order, OrderItem } from '@/types';
import { priceLines, computeTotals, type ShippingKey } from '@/features/cart/pricing';
import type { CartLine } from '@/types';
import { variantOf } from '@/data/catalog';
import { delay } from './client';
import { load, save } from '@/utils/storage';

const KEY = 'elora.mock.orders';
const COUPONS: Record<string, { label: string; apply: (net: number) => number; min: number }> = {
  ELORA10: { label: '۱۰٪ تخفیف سفارش', apply: (n) => Math.round(n * 0.1), min: 0 },
  WELCOME: { label: '۳۰۰ هزار تومان تخفیف خوش‌آمد', apply: () => 300_000, min: 3_000_000 },
};

export type CouponResult = { ok: true; code: string; label: string; discount: number } | { ok: false; message: string };

export const orderService = {
  /** محاسبهٔ تخفیف همیشه روی «سرور» (اینجا: سرویس Mock) انجام می‌شود، نه در UI. */
  async validateCoupon(code: string, lines: CartLine[]): Promise<CouponResult> {
    await delay(350);
    const c = COUPONS[code.trim().toUpperCase()];
    if (!c) return { ok: false, message: 'این کد تخفیف معتبر نیست.' };
    const net = computeTotals(priceLines(lines)).subtotal - computeTotals(priceLines(lines)).productDiscount;
    if (net < c.min) return { ok: false, message: 'مبلغ سفارش برای این کد کافی نیست.' };
    return { ok: true, code: code.trim().toUpperCase(), label: c.label, discount: c.apply(net) };
  },

  /** ثبت سفارش *شبیه‌سازی‌شده*: هیچ پرداخت واقعی انجام نمی‌شود. */
  async place(input: { userId: string | null; lines: CartLine[]; shipping: ShippingKey; coupon: string | null; addressText: string; cardLast4?: string }): Promise<Order> {
    await delay(1200);
    const priced = priceLines(input.lines);
    for (const p of priced) {
      if ((variantOf(p.product, p.line.color, p.line.size)?.stock ?? 0) < p.line.qty) throw new Error(`موجودی «${p.product.name}» برای این تعداد کافی نیست.`);
    }
    let couponDiscount = 0;
    if (input.coupon) { const r = await this.validateCoupon(input.coupon, input.lines); if (r.ok) couponDiscount = r.discount; }
    const t = computeTotals(priced, input.shipping, couponDiscount);
    const items: OrderItem[] = priced.map((p) => ({ productId: p.product.id, name: p.product.name, color: p.line.color, size: p.line.size, qty: p.line.qty, unitPrice: p.unit, image: p.product.images[0] }));
    const order: Order = {
      id: `o_${Date.now()}`, code: `EL-${Math.floor(100000 + Math.random() * 900000)}`, createdAt: new Date().toISOString(), status: 'processing',
      paymentNote: 'پرداخت آزمایشی (شبیه‌سازی‌شده) — هیچ مبلغی دریافت نشده است',
      paymentRef: `TRK-${Math.floor(10000000 + Math.random() * 90000000)}`,
      cardLast4: input.cardLast4,
      shippingMethod: input.shipping === 'courier' ? 'پیک تهران' : 'پست پیشتاز',
      items,
      subtotal: t.subtotal, discount: t.productDiscount + t.couponDiscount, shipping: t.shipping ?? 0, total: t.total, addressText: input.addressText,
    };
    const all = load<Record<string, Order[]>>(KEY, {});
    const owner = input.userId ?? 'guest';
    save(KEY, { ...all, [owner]: [order, ...(all[owner] ?? [])] });
    return order;
  },

  async list(userId: string): Promise<Order[]> {
    const mine = load<Record<string, Order[]>>(KEY, {})[userId] ?? [];
    if (userId !== 'u_demo') return mine;
    const seed: Order = {
      id: 'o_seed1', code: 'EL-482913', createdAt: '2026-10-04T09:30:00.000Z', status: 'delivered', paymentNote: 'نمونهٔ داده',
      items: [{ productId: 'p13', name: 'کت بلند پشمی آرمان', color: 'taupe', size: 'M', qty: 1, unitPrice: 9_800_000, image: '/images/products/arman-wool-coat-1.svg' }],
      subtotal: 9_800_000, discount: 0, shipping: 0, total: 9_800_000, addressText: 'تهران، خیابان ولیعصر، کوچهٔ نیلوفر، پلاک ۱۲',
    };
    return [...mine, seed];
  },
};
