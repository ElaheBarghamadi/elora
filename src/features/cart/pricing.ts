import { productById, unitPrice, variantOf } from '@/data/catalog';
import { FREE_SHIPPING_FROM, SHIPPING_METHODS } from '@/data/meta';
import type { CartLine, Product } from '@/types';

export interface PricedLine { line: CartLine; product: Product; unit: number; original: number; total: number; stock: number }
export interface Totals { count: number; subtotal: number; productDiscount: number; couponDiscount: number; shipping: number | null; total: number }
export type ShippingKey = (typeof SHIPPING_METHODS)[number]['key'];

/** قیمت همیشه از کاتالوگ خوانده می‌شود؛ هرگز از مقداری که در سبد ذخیره شده. */
export function priceLines(lines: CartLine[]): PricedLine[] {
  const out: PricedLine[] = [];
  for (const line of lines) {
    const product = productById.get(line.productId);
    if (!product) continue;
    const stock = variantOf(product, line.color, line.size)?.stock ?? 0;
    out.push({ line, product, unit: unitPrice(product), original: product.price, total: unitPrice(product) * line.qty, stock });
  }
  return out;
}

export function computeTotals(priced: PricedLine[], shippingKey: ShippingKey | null = null, couponDiscount = 0): Totals {
  const subtotal = priced.reduce((n, p) => n + p.original * p.line.qty, 0);
  const afterProduct = priced.reduce((n, p) => n + p.total, 0);
  const productDiscount = subtotal - afterProduct;
  const coupon = Math.min(couponDiscount, afterProduct);
  const net = afterProduct - coupon;
  const method = SHIPPING_METHODS.find((m) => m.key === shippingKey);
  // سبد خالی هزینه‌ی ارسال ندارد
  const shipping = method
    ? priced.length === 0
      ? 0
      : shippingKey === 'post' && net >= FREE_SHIPPING_FROM
        ? 0
        : method.price
    : null;
  return { count: priced.reduce((n, p) => n + p.line.qty, 0), subtotal, productDiscount, couponDiscount: coupon, shipping, total: net + (shipping ?? 0) };
}
